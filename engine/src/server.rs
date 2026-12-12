use crate::chart::{make, Birth};
use std::{
    io::Read,
    process::{Command, ExitCode},
    thread,
};
use tiny_http::{Header, Method, Response, Server, StatusCode};

fn handle(mut req: tiny_http::Request, auth: &crate::auth::GoogleAuth) {
    let reply = |status: u16, body: String| {
        Response::from_string(body)
            .with_status_code(StatusCode(status))
            .with_header(
                Header::from_bytes("Content-Type", "application/json; charset=utf-8").unwrap(),
            )
            .with_header(Header::from_bytes("Cache-Control", "no-store").unwrap())
    };
    let account = req.url().starts_with("/auth/");
    let chat = req.url() == "/assistant-context";
    if req.method() != &Method::Post || (!account && !chat && req.url() != "/chart") {
        let _ = req.respond(reply(404, "{}".into()));
        return;
    }
    let mut body = Vec::new();
    let limit = if chat { 32768 } else { 8192 };
    if req
        .as_reader()
        .take(limit + 1)
        .read_to_end(&mut body)
        .is_err()
        || body.len() > limit as usize
    {
        let _ = req.respond(reply(413, r#"{"error":"Dữ liệu quá dài."}"#.into()));
        return;
    }
    if account {
        let input = serde_json::from_slice(&body);
        let (status, payload) = match input
            .map_err(|_| (400, "Dữ liệu không hợp lệ."))
            .and_then(|v| auth.handle(req.url(), &v))
        {
            Ok(v) => (200, v),
            Err((code, msg)) => (code, serde_json::json!({"error":msg})),
        };
        let _ = req.respond(reply(status, payload.to_string()));
        return;
    }
    if chat {
        let (code, data) = match crate::assistant::prepare(&body) {
            Ok(v) => (200, v),
            Err(e) => (422, serde_json::json!({"error":e})),
        };
        let _ = req.respond(reply(code, data.to_string()));
        return;
    }
    let result = serde_json::from_slice::<Birth>(&body)
        .map_err(|_| "Dữ liệu gửi lên không hợp lệ.".to_string())
        .and_then(make);
    let (code, data) = match result {
        Ok(v) => (200, serde_json::to_string(&v).unwrap()),
        Err(e) => (422, serde_json::json!({"error":e}).to_string()),
    };
    let _ = req.respond(reply(code, data));
}
// One local command owns both services. An ephemeral loopback port avoids API port conflicts.
pub fn launch(mode: &str, extra: &[String]) -> ExitCode {
    let server = Server::http("127.0.0.1:0").expect("Cannot start local chart service");
    let origin = format!("http://{}", server.server_addr());
    let _ = dotenvy::from_filename(".env.local");
    let auth = std::sync::Arc::new(crate::auth::GoogleAuth::new());
    // Serialize expensive password hashes, without delaying charts or model requests.
    let (send, work) = std::sync::mpsc::sync_channel::<tiny_http::Request>(6);
    let passwords = auth.clone();
    thread::spawn(move || {
        for request in work {
            handle(request, &passwords)
        }
    });
    thread::spawn(move || {
        for request in server.incoming_requests() {
            if matches!(request.url(), "/auth/register" | "/auth/login") {
                if let Err(std::sync::mpsc::TrySendError::Full(req)) = send.try_send(request) {
                    let _ = req.respond(
                        Response::from_string(r#"{"error":"Dịch vụ đang bận. Vui lòng thử lại."}"#)
                            .with_status_code(StatusCode(429)),
                    );
                }
            } else if request.url() == "/auth/exchange" {
                let shared = auth.clone();
                thread::spawn(move || handle(request, &shared));
            } else {
                handle(request, &auth);
            }
        }
    });
    let model = crate::model_server::LocalModel::start();
    let mut web = Command::new("node");
    if let Some(m) = &model {
        web.env("TINHBAN_AI", &m.origin);
    }
    let result = web
        .args([
            "node_modules/next/dist/bin/next",
            mode,
            "--hostname",
            "127.0.0.1",
        ])
        .args(extra)
        .env("TINHBAN_ENGINE", origin)
        .status();
    match result {
        Ok(code) if code.success() => ExitCode::SUCCESS,
        _ => ExitCode::FAILURE,
    }
}

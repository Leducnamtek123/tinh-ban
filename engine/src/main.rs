mod accounts;
mod assistant;
mod auth;
mod calendar;
mod chart;
mod cycles;
mod model_server;
mod reading;
mod server;
mod themes;
mod topic_text;
use std::io::{self, Read};
fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if let Some(mode) = args
        .first()
        .filter(|s| matches!(s.as_str(), "dev" | "start"))
    {
        std::process::exit(
            if server::launch(mode, &args[1..]) == std::process::ExitCode::SUCCESS {
                0
            } else {
                1
            },
        );
    }
    let mut input = String::new();
    let result = io::stdin()
        .take(8193)
        .read_to_string(&mut input)
        .map_err(|_| "Không đọc được dữ liệu.".to_string())
        .and_then(|_| {
            serde_json::from_str(&input)
                .map_err(|_| "Thiếu trường hoặc sai kiểu dữ liệu.".to_string())
        })
        .and_then(chart::make);
    match result {
        Ok(c) => println!("{}", serde_json::to_string(&c).unwrap()),
        Err(e) => {
            println!("{}", serde_json::json!({"error":e}));
            std::process::exit(2)
        }
    }
}

use std::{
    net::TcpListener,
    path::Path,
    process::{Child, Command, Stdio},
};

pub struct LocalModel {
    child: Child,
    pub origin: String,
}
impl LocalModel {
    pub fn start() -> Option<Self> {
        let dir = Path::new(".runtime/assistant");
        let exe = dir.join("bin").join(if cfg!(windows) {
            "llama-server.exe"
        } else {
            "llama-server"
        });
        let model = dir.join("qwen3-4b.gguf");
        if !exe.is_file() || !model.is_file() {
            return None;
        }
        let port = TcpListener::bind(("127.0.0.1", 0))
            .ok()?
            .local_addr()
            .ok()?
            .port();
        let mut cmd = Command::new(exe);
        cmd.arg("-m").arg(model).args([
            "--host",
            "127.0.0.1",
            "--port",
            &port.to_string(),
            "-c",
            "8192",
            "-np",
            "1",
            "-ngl",
            "auto",
            "--alias",
            "tinh-ban",
            "--no-webui",
            "--log-disable",
            "--sleep-idle-seconds",
            "180",
        ]);
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            cmd.creation_flags(0x08000000);
        }
        let child = cmd
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .ok()?;
        Some(Self {
            child,
            origin: format!("http://127.0.0.1:{port}"),
        })
    }
}
impl Drop for LocalModel {
    fn drop(&mut self) {
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}

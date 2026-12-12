use argon2::{password_hash::SaltString, Argon2, PasswordHash, PasswordHasher, PasswordVerifier};
use rand::rngs::OsRng;
use rusqlite::{params, Connection, OptionalExtension};
use std::{fs, path::PathBuf, sync::OnceLock, time::Duration};

pub(crate) type Problem = (u16, &'static str);
type Account = (String, String, String);
const STORAGE: Problem = (503, "Chưa mở được kho tài khoản trên máy.");
const INVALID: Problem = (401, "Email hoặc mật khẩu chưa đúng.");

pub struct Accounts {
    path: PathBuf,
}

impl Accounts {
    pub fn new(path: PathBuf) -> Self {
        Self { path }
    }

    fn open(&self) -> Result<Connection, Problem> {
        if let Some(parent) = self.path.parent().filter(|p| !p.as_os_str().is_empty()) {
            fs::create_dir_all(parent).map_err(|_| STORAGE)?;
        }
        let db = Connection::open(&self.path).map_err(|_| STORAGE)?;
        db.busy_timeout(Duration::from_secs(3))
            .map_err(|_| STORAGE)?;
        db.execute_batch("CREATE TABLE IF NOT EXISTS accounts (
            id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL
        )").map_err(|_| STORAGE)?;
        Ok(db)
    }
    pub fn email(input: &str) -> Result<String, Problem> {
        let address = input.trim().to_ascii_lowercase();
        if address.len() > 254
            || !address.is_ascii()
            || !email_address::EmailAddress::is_valid(&address)
        {
            return Err((422, "Nhập một địa chỉ email hợp lệ."));
        }
        Ok(address)
    }
    pub fn authenticate(
        &self,
        create: bool,
        email: &str,
        password: &str,
        name: &str,
    ) -> Result<Account, Problem> {
        if password.is_empty() || password.len() > 512 {
            return Err((422, "Mật khẩu cần từ 1 đến 512 byte."));
        }
        let db = self.open()?;
        let identity = |id: i64, n: String| (format!("local:{id}"), email.to_owned(), n);
        if create {
            if password.chars().count() < 10 {
                return Err((422, "Dùng mật khẩu từ 10 ký tự."));
            }
            let name = name.trim();
            if name.chars().count() > 80 {
                return Err((422, "Tên hiển thị tối đa 80 ký tự."));
            }
            let display = if name.is_empty() {
                email.split('@').next().unwrap_or(email)
            } else {
                name
            };
            let hash = Argon2::default()
                .hash_password(password.as_bytes(), &SaltString::generate(&mut OsRng))
                .map_err(|_| STORAGE)?
                .to_string();
            let inserted=db.execute("INSERT INTO accounts(email,name,password_hash) VALUES(?1,?2,?3) ON CONFLICT(email) DO NOTHING",
                params![email,display,hash]).map_err(|_|STORAGE)?;
            if inserted != 1 {
                return Err((409, "Email này đã có tài khoản Tinh Bàn."));
            }
            return Ok(identity(db.last_insert_rowid(), display.to_owned()));
        }
        let row: Option<(i64, String, String)> = db
            .query_row(
                "SELECT id,name,password_hash FROM accounts WHERE email=?1",
                [email],
                |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)),
            )
            .optional()
            .map_err(|_| STORAGE)?;
        static DUMMY: OnceLock<String> = OnceLock::new();
        let hash = match &row {
            Some((_, _, s)) => s,
            None => DUMMY.get_or_init(|| {
                Argon2::default()
                    .hash_password(b"timing-only", &SaltString::generate(&mut OsRng))
                    .expect("Argon2 defaults")
                    .to_string()
            }),
        };
        let encoded = PasswordHash::new(hash).map_err(|_| STORAGE)?;
        Argon2::default()
            .verify_password(password.as_bytes(), &encoded)
            .map_err(|_| INVALID)?;
        row.map(|(id, n, _)| identity(id, n)).ok_or(INVALID)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use rand::RngCore;
    #[test]
    fn local_identity_survives_reopening_and_never_overwrites() {
        let path = std::env::temp_dir().join(format!("tinh-ban-test-{}.sqlite3", OsRng.next_u64()));
        let email = Accounts::email(" NGUYEN@example.test ").unwrap();
        let pw = format!("test-{}", OsRng.next_u64());
        let first = Accounts::new(path.clone());
        let registered = first
            .authenticate(true, &email, &pw, "Nguyễn Thị Huyền")
            .unwrap();
        assert_eq!(registered.2, "Nguyễn Thị Huyền");
        assert_eq!(
            first
                .authenticate(true, &email, &pw, "Other")
                .unwrap_err()
                .0,
            409
        );
        drop(first);
        let again = Accounts::new(path.clone());
        assert_eq!(
            again.authenticate(false, &email, &pw, "").unwrap(),
            registered
        );
        assert_eq!(
            again
                .authenticate(false, &email, "different-password", "")
                .unwrap_err()
                .0,
            401
        );
        assert!(Accounts::email("email khong hop le").is_err());
        fs::remove_file(path).unwrap();
    }
}

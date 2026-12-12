use jsonwebtoken::{decode, decode_header, jwk::JwkSet, Algorithm, DecodingKey, Validation};
use rand::{distributions::Alphanumeric, rngs::OsRng, Rng};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    collections::HashMap,
    sync::Mutex,
    time::{Duration, Instant},
};

const DAY: u64 = 86400;
type Reply = Result<Value, (u16, &'static str)>;
type Timed<T> = HashMap<String, (Instant, T)>;

#[derive(Debug, Deserialize)]
struct Claims {
    sub: String,
    nonce: String,
    email: String,
    email_verified: bool,
    name: Option<String>,
}
#[derive(Clone, Serialize)]
struct Identity {
    subject: String,
    email: String,
    name: String,
}

#[derive(Default)]
struct State {
    challenges: Timed<String>,
    failures: Timed<u8>,
    sessions: Timed<Identity>,
}

pub struct GoogleAuth {
    client: Option<String>,
    state: Mutex<State>,
    keys: Mutex<Option<(Instant, JwkSet)>>,
    accounts: crate::accounts::Accounts,
}

fn random_key() -> String {
    OsRng
        .sample_iter(&Alphanumeric)
        .take(48)
        .map(char::from)
        .collect()
}
fn value<'a>(body: &'a Value, name: &str) -> &'a str {
    body.get(name).and_then(Value::as_str).unwrap_or("")
}
impl GoogleAuth {
    pub fn new() -> Self {
        Self {
            client: std::env::var("GOOGLE_CLIENT_ID")
                .ok()
                .filter(|s| s.ends_with(".apps.googleusercontent.com")),
            state: Mutex::new(State::default()),
            keys: Mutex::new(None),
            accounts: crate::accounts::Accounts::new(
                std::env::var_os("TINHBAN_ACCOUNTS_DB")
                    .map(Into::into)
                    .unwrap_or_else(|| ".runtime/accounts.sqlite3".into()),
            ),
        }
    }
    fn verify(
        &self,
        jwt: &str,
        nonce: &str,
        client: &str,
    ) -> Result<Identity, (u16, &'static str)> {
        let invalid = (401, "Thông tin xác thực Google không hợp lệ.");
        let header = decode_header(jwt).map_err(|_| invalid)?;
        if header.alg != Algorithm::RS256 {
            return Err(invalid);
        }
        let kid = header.kid.ok_or(invalid)?;
        let unavailable = (503, "Chưa kết nối được dịch vụ xác thực Google.");
        let mut cached = self.keys.lock().unwrap();
        if cached
            .as_ref()
            .map_or(true, |(expires, _)| *expires <= Instant::now())
        {
            let response = ureq::get("https://www.googleapis.com/oauth2/v3/certs")
                .timeout(Duration::from_secs(5))
                .call()
                .map_err(|_| unavailable)?;
            let ttl = response
                .header("cache-control")
                .unwrap_or("")
                .split(',')
                .filter_map(|v| v.trim().strip_prefix("max-age=")?.parse::<u64>().ok())
                .next()
                .unwrap_or(300);
            let keys: JwkSet = response.into_json().map_err(|_| unavailable)?;
            *cached = Some((Instant::now() + Duration::from_secs(ttl.min(3600)), keys));
        }
        let jwk = cached.as_ref().unwrap().1.find(&kid).ok_or(invalid)?;
        let key = DecodingKey::from_jwk(jwk).map_err(|_| invalid)?;
        drop(cached);
        let mut check = Validation::new(Algorithm::RS256);
        check.set_audience(&[client]);
        check.set_issuer(&["accounts.google.com", "https://accounts.google.com"]);
        check.set_required_spec_claims(&["sub", "iss", "aud", "exp"]);
        let c = decode::<Claims>(jwt, &key, &check)
            .map_err(|_| invalid)?
            .claims;
        if c.nonce != nonce || !c.email_verified || c.email.is_empty() || c.sub.is_empty() {
            return Err(invalid);
        }
        Ok(Identity {
            subject: c.sub,
            name: c.name.unwrap_or_else(|| c.email.clone()),
            email: c.email,
        })
    }
    pub fn handle(&self, op: &str, body: &Value) -> Reply {
        let now = Instant::now();
        let mut state = self.state.lock().unwrap();
        state.challenges.retain(|_, (until, _)| *until > now);
        state.sessions.retain(|_, (until, _)| *until > now);
        let session = value(body, "session");
        match op {
            "/auth/session" => Ok(
                json!({"user":state.sessions.get(session).map(|(_,u)| u),"configured":self.client.is_some()}),
            ),
            "/auth/logout" => {
                state.sessions.remove(session);
                Ok(json!({"ok":true}))
            }
            "/auth/register" | "/auth/login" => {
                let email = crate::accounts::Accounts::email(value(body, "email"))?;
                state.failures.retain(|_, (until, _)| *until > now);
                if state.failures.get(&email).is_some_and(|(_, n)| *n >= 10)
                    || (state.failures.len() >= 2048 && !state.failures.contains_key(&email))
                {
                    return Err((429, "Đã thử nhiều lần. Vui lòng thử lại sau 10 phút."));
                }
                drop(state);
                let account = self.accounts.authenticate(
                    op == "/auth/register",
                    &email,
                    value(body, "password"),
                    value(body, "name"),
                );
                let mut state = self.state.lock().unwrap();
                match account {
                    Ok((subject, email, name)) => {
                        state.failures.remove(&email);
                        state.sessions.remove(session);
                        let user = Identity {
                            subject,
                            email,
                            name,
                        };
                        let key = random_key();
                        state.sessions.insert(
                            key.clone(),
                            (now + Duration::from_secs(7 * DAY), user.clone()),
                        );
                        Ok(json!({"session":key,"user":user}))
                    }
                    Err(e) => {
                        if e.0 == 401 {
                            let f = state
                                .failures
                                .entry(email)
                                .or_insert((now + Duration::from_secs(600), 0));
                            f.1 += 1;
                        }
                        Err(e)
                    }
                }
            }
            "/auth/begin" => {
                let id = self
                    .client
                    .as_deref()
                    .ok_or((503, "Đăng nhập Google đang chờ cấu hình."))?;
                if state.challenges.len() >= 512 {
                    return Err((429, "Vui lòng thử lại sau."));
                }
                let key = random_key();
                let nonce = random_key();
                state
                    .challenges
                    .insert(key.clone(), (now + Duration::from_secs(300), nonce.clone()));
                Ok(json!({"challenge":key,"nonce":nonce,"clientId":id}))
            }
            "/auth/exchange" => {
                let id = self
                    .client
                    .as_deref()
                    .ok_or((503, "Đăng nhập Google đang chờ cấu hình."))?;
                let (_, nonce) = state
                    .challenges
                    .remove(value(body, "challenge"))
                    .ok_or((401, "Phiên đăng nhập đã hết hạn."))?;
                drop(state);
                let user = self.verify(value(body, "credential"), &nonce, id)?;
                let key = random_key();
                let mut state = self.state.lock().unwrap();
                state.sessions.remove(session);
                state.sessions.insert(
                    key.clone(),
                    (now + Duration::from_secs(7 * DAY), user.clone()),
                );
                Ok(json!({"session":key,"user":user}))
            }
            _ => Err((404, "Không tìm thấy.")),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
    use jsonwebtoken::{encode, EncodingKey, Header};
    use rsa::{
        pkcs8::{EncodePrivateKey, LineEnding},
        traits::PublicKeyParts,
        RsaPrivateKey,
    };
    use std::time::{SystemTime, UNIX_EPOCH};

    #[test]
    fn signed_login_sessions_nonce_and_claims() {
        let key = RsaPrivateKey::new(&mut OsRng, 2048).unwrap();
        let signing =
            EncodingKey::from_rsa_pem(key.to_pkcs8_pem(LineEnding::LF).unwrap().as_bytes())
                .unwrap();
        let mut service = GoogleAuth::new();
        service.client = Some("test-client".into());
        let jwks = serde_json::from_value(json!({"keys":[{"kid":"fixture","kty":"RSA","alg":"RS256",
            "n":URL_SAFE_NO_PAD.encode(key.n().to_bytes_be()),"e":URL_SAFE_NO_PAD.encode(key.e().to_bytes_be())}]})).unwrap();
        *service.keys.lock().unwrap() = Some((Instant::now() + Duration::from_secs(200), jwks));
        let mut header = Header::new(Algorithm::RS256);
        header.kid = Some("fixture".into());
        let expires = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs()
            + 180;
        for scenario in [
            "audience",
            "issuer",
            "nonce",
            "expired",
            "unverified",
            "valid",
        ] {
            let begin = service.handle("/auth/begin", &json!({})).unwrap();
            let mut claims = json!({"aud":"test-client","sub":"test-user","exp":expires,"iss":"https://accounts.google.com",
                "nonce":begin["nonce"],"email":"demo@example.test","email_verified":true});
            match scenario {
                "audience" => claims["aud"] = json!("elsewhere"),
                "issuer" => claims["iss"] = json!("elsewhere"),
                "nonce" => claims["nonce"] = json!("other"),
                "expired" => claims["exp"] = json!(expires - 1000),
                "unverified" => claims["email_verified"] = json!(false),
                _ => {}
            }
            let body = json!({"challenge":begin["challenge"],"credential":encode(&header,&claims,&signing).unwrap()});
            let result = service.handle("/auth/exchange", &body);
            assert!(service.handle("/auth/exchange", &body).is_err());
            if scenario == "valid" {
                let session = json!({"session":result.unwrap()["session"]});
                assert_eq!(
                    service.handle("/auth/session", &session).unwrap()["user"]["subject"],
                    "test-user"
                );
                service.handle("/auth/logout", &session).unwrap();
                assert!(service.handle("/auth/session", &session).unwrap()["user"].is_null());
            } else {
                assert_eq!(result.unwrap_err().0, 401);
            }
        }
    }
}

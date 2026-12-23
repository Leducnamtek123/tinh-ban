use crate::chart::{make, Birth};
use crate::themes::Evidence;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Question {
    birth: Birth,
    palace: String,
    messages: Vec<Turn>,
}
#[derive(Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct Turn {
    role: String,
    content: String,
}

pub fn prepare(body: &[u8]) -> Result<Value, String> {
    let mut q: Question = serde_json::from_slice(body).map_err(|_| "Hội thoại không hợp lệ.")?;
    if q.messages.is_empty()
        || q.messages.len() > 9
        || q.messages.len() % 2 == 0
        || q.messages.iter().enumerate().any(|(i, m)| {
            m.role != if i % 2 == 0 { "user" } else { "assistant" }
                || m.content.trim().is_empty()
                || m.content.chars().count() > if i % 2 == 0 { 1200 } else { 2600 }
        })
    {
        return Err("Câu hỏi hoặc lịch sử hội thoại không hợp lệ.".into());
    }
    while q.messages.len() > 1
        && q.messages
            .iter()
            .map(|m| m.content.chars().count())
            .sum::<usize>()
            > 4200
    {
        q.messages.drain(..2);
    }
    let chart = make(q.birth)?;
    if !chart.houses.iter().any(|h| h.title == q.palace) {
        return Err("Không tìm thấy cung đang đọc.".into());
    }
    let mut facts = Vec::<String>::new();
    let mut sources = serde_json::Map::new();
    for (i, h) in chart.houses.iter().enumerate() {
        if matches!(h.title, "Tật Ách" | "Tử Tức") {
            continue;
        }
        let mut add = |prefix: &str, role: &'static str, stars: Vec<String>, summary: String| {
            let id = format!("{}{i}", prefix);
            facts.push(format!("[{id}] {} tại {}. {summary}", h.title, h.branch));
            sources.insert(
                id,
                serde_json::to_value(Evidence {
                    palace: h.title,
                    branch: h.branch,
                    role,
                    stars,
                })
                .unwrap(),
            );
        };
        let main = if h.major.is_empty() {
            format!(
                "Vô chính diệu. Đối cung là {}.",
                chart.houses[(i + 6) % 12].title
            )
        } else {
            format!("Chính tinh tọa thủ: {}.", h.major.join(", "))
        };
        add(
            "C",
            "Chính cung",
            h.major.iter().map(|s| s.to_string()).collect(),
            main,
        );
        if !h.minor.is_empty() {
            add(
                "P",
                "Phụ tinh",
                h.minor.iter().map(|s| s.to_string()).collect(),
                format!("Phụ tinh: {}.", h.minor.join(", ")),
            )
        }
        if !h.transformations.is_empty() {
            add(
                "H",
                "Tứ Hóa",
                h.transformations.clone(),
                format!("Tứ Hóa: {}.", h.transformations.join(", ")),
            )
        }
    }
    let mut notes = Vec::new();
    for theme in &chart.themes {
        let note = &theme.insights[0];
        notes.push(format!("{}: {}", theme.name, note.text));
    }
    let period = chart
        .houses
        .iter()
        .find(|h| h.active_period)
        .map(|h| format!("{} ({}–{} tuổi âm)", h.title, h.period_start, h.period_end))
        .unwrap_or_else(|| "ngoài phạm vi 12 đại vận".into());
    let yearly = chart
        .houses
        .iter()
        .find(|h| h.yearly)
        .map(|h| h.title)
        .unwrap_or("");
    let context=format!("Năm xem {}. Tuổi âm {}. Năm sinh {}, {}. Mệnh ở {}; Thân cư {}; {}. Đại vận hiện tại: {}. Tiểu hạn ở {}. Cung đang chọn trên giao diện: {}.\nDỮ KIỆN:\n{}\nLUẬN GỐC:\n{}",chart.view_year,chart.age,chart.year_name,chart.polarity,chart.destiny_branch,chart.body_house,chart.cuc,period,yearly,q.palace,facts.join("\n"),notes.join("\n"));
    Ok(json!({"context":context,"sources":sources,"messages":q.messages}))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn request(messages: Value) -> Value {
        json!({
            "birth": {
                "name":"Riêng tư", "gender":"nam", "calendar":"solar",
                "day":15, "month":5, "year":1990, "hour":0, "leap":false, "viewYear":2026
            },
            "palace":"Mệnh", "messages":messages
        })
    }

    #[test]
    fn history_limits_keep_whole_pairs_and_only_chart_evidence() {
        let turns: Vec<Value> = (0..9)
            .map(|i| {
                json!({
                    "role": if i % 2 == 0 { "user" } else { "assistant" },
                    "content": format!("{}{}", i, "🌸".repeat(465)),
                })
            })
            .collect();
        let mut body = request(json!(turns));
        let build = |body: &Value| prepare(&serde_json::to_vec(body).unwrap());
        let result = build(&body).unwrap();
        assert_eq!(result["messages"], body["messages"]);
        let context = result["context"].as_str().unwrap();
        assert!(!context.contains("Riêng tư"));
        for id in result["sources"].as_object().unwrap().keys() {
            assert!(context.contains(&format!("[{id}]")));
        }
        body["messages"][0]["content"] = json!("a".repeat(473));
        let trimmed = build(&body).unwrap();
        assert_eq!(trimmed["messages"], json!(&turns[2..]));
        body["messages"]
            .as_array_mut()
            .unwrap()
            .extend_from_slice(&turns[1..3]);
        assert!(build(&body).is_err());
        for bad in [
            json!([]),
            json!([{"role":"assistant", "content":"sai"}]),
            json!([{"role":"user", "content":" "}]),
            json!([{"role":"user", "content":"🌸".repeat(1201)}]),
        ] {
            assert!(build(&request(bad)).is_err());
        }
    }
}

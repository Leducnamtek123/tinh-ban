use crate::{
    chart::House,
    reading::symbol,
    topic_text::{auxiliary, major_reading, mark_reading},
};
use serde::Serialize;

#[derive(Serialize)]
pub struct Evidence {
    pub palace: &'static str,
    pub branch: &'static str,
    pub role: &'static str,
    pub stars: Vec<String>,
}
#[derive(Serialize)]
pub struct Insight {
    pub heading: &'static str,
    pub text: String,
    pub evidence: Vec<Evidence>,
}
#[derive(Serialize)]
pub struct Theme {
    pub id: &'static str,
    pub name: &'static str,
    pub palace: &'static str,
    pub insights: Vec<Insight>,
}
struct Lens {
    id: &'static str,
    name: &'static str,
    primary: &'static str,
    partner: &'static str,
    third: &'static str,
    first_heading: &'static str,
    partner_heading: &'static str,
    partner_context: &'static str,
    third_heading: &'static str,
    third_context: &'static str,
}
const LENSES: [Lens; 3] = [
    Lens {
        id: "cong-viec",
        name: "Công việc",
        primary: "Quan Lộc",
        partner: "Mệnh",
        third: "Tài Bạch",
        first_heading: "Cách đảm nhận công việc",
        partner_heading: "Khí chất khi làm việc",
        partner_context: "Cung Mệnh bổ sung góc nhìn về cách bạn tiếp cận trách nhiệm.",
        third_heading: "Công việc và nguồn lực",
        third_context:
            "Cung Tài Bạch giúp đối chiếu cách bạn dùng nguồn lực để theo đuổi công việc.",
    },
    Lens {
        id: "tai-loc",
        name: "Tài lộc",
        primary: "Tài Bạch",
        partner: "Quan Lộc",
        third: "Mệnh",
        first_heading: "Cách nhìn về tiền bạc",
        partner_heading: "Nguồn lực từ công việc",
        partner_context:
            "Đọc thêm cung Quan Lộc để hiểu cách làm việc đứng sau câu chuyện thu nhập.",
        third_heading: "Thói quen quyết định",
        third_context: "Cung Mệnh gợi cách bạn cân nhắc trước một lựa chọn liên quan đến tiền bạc.",
    },
    Lens {
        id: "tinh-duyen",
        name: "Tình duyên",
        primary: "Phu Thê",
        partner: "Phúc Đức",
        third: "Thiên Di",
        first_heading: "Cách gắn bó trong tình cảm",
        partner_heading: "Nền tảng của sự đồng hành",
        partner_context:
            "Cung Phúc Đức bổ sung góc nhìn về những giá trị tinh thần bạn mang vào mối quan hệ.",
        third_heading: "Kết nối ngoài môi trường quen thuộc",
        third_context:
            "Cung Thiên Di gợi cách bạn tiếp xúc với người khác khi bước ra môi trường mới.",
    },
];
fn source(h: &House, role: &'static str, stars: Vec<String>) -> Evidence {
    Evidence {
        palace: h.title,
        branch: h.branch,
        role,
        stars,
    }
}
fn house_index(houses: &[House], name: &str) -> usize {
    houses
        .iter()
        .position(|h| h.title == name)
        .expect("12 palaces are generated before interpretations")
}
fn star_names(s: &[&str]) -> Vec<String> {
    s.iter().map(|v| v.to_string()).collect()
}

// Keep the borrowed stars attached to the opposing palace, never to the empty one.
fn read_palace(
    houses: &[House],
    index: usize,
    heading: &'static str,
    role: &'static str,
    context: &str,
    theme: Option<usize>,
) -> Insight {
    let base = &houses[index];
    let mut evidence = Vec::new();
    let mut phrases = Vec::new();
    if !context.is_empty() {
        phrases.push(context.to_string())
    }
    let observed = if base.major.is_empty() {
        evidence.push(source(base, role, vec![]));
        let opposite = &houses[(index + 6) % 12];
        phrases.push(format!(
            "{} vô chính diệu, nên đọc chính tinh ở cung {} xung chiếu.",
            base.title, opposite.title
        ));
        opposite
    } else {
        base
    };
    let observed_role = if base.major.is_empty() {
        "Xung chiếu"
    } else {
        role
    };
    evidence.push(source(observed, observed_role, star_names(&observed.major)));
    for star in &observed.major {
        phrases.push(match theme {
            Some(t) => format!("{} {}.", star, major_reading(star, t)),
            None => format!("{} thiên về {}.", star, symbol(star)),
        })
    }
    Insight {
        heading,
        text: phrases.join(" "),
        evidence,
    }
}
fn nuance(h: &House) -> Option<Insight> {
    if let Some(transform) = h.transformations.first() {
        if let Some((star, mark)) = transform.split_once(" · ") {
            return Some(Insight{heading:"Điểm nhấn Tứ Hóa",text:format!("Tại {} có {} đi cùng {} theo thiên can năm sinh. Trong cách đọc này, {} nhấn vào {}.",h.title,star,mark,mark,mark_reading(mark)),evidence:vec![source(h,"Tứ Hóa năm sinh",vec![transform.clone()])]});
        }
    }
    h.minor.iter().find_map(|star| {
        auxiliary(star).map(|meaning| Insight {
            heading: "Sắc thái từ phụ tinh",
            text: format!(
                "{} ở cung {} gợi thêm {}. Chi tiết này bổ sung cho phần đọc chính tinh của cung.",
                star, h.title, meaning
            ),
            evidence: vec![source(h, "Phụ tinh", vec![star.to_string()])],
        })
    })
}
pub fn interpret(houses: &[House]) -> Vec<Theme> {
    LENSES
        .iter()
        .enumerate()
        .map(|(i, l)| {
            let a = house_index(houses, l.primary);
            let b = house_index(houses, l.partner);
            let first = read_palace(houses, a, l.first_heading, "Chính cung", "", Some(i));
            let second = read_palace(
                houses,
                b,
                l.partner_heading,
                "Tam hợp",
                l.partner_context,
                None,
            );
            let third = nuance(&houses[a]).unwrap_or_else(|| {
                read_palace(
                    houses,
                    house_index(houses, l.third),
                    l.third_heading,
                    "Tam hợp",
                    l.third_context,
                    None,
                )
            });
            Theme {
                id: l.id,
                name: l.name,
                palace: l.primary,
                insights: vec![first, second, third],
            }
        })
        .collect()
}
#[cfg(test)]
mod tests {
    use crate::chart::{make, Birth};
    #[test]
    fn evidence_is_traceable_across_all_palace_positions() {
        let mut void_seen = false;
        let mut charts = std::collections::HashSet::new();
        for year in 1990..2000 {
            for hour in 0..12 {
                let b = Birth {
                    name: String::new(),
                    gender: "nu".into(),
                    calendar: "solar".into(),
                    day: 15,
                    month: 5,
                    year,
                    hour,
                    leap: false,
                    view_year: 2026,
                };
                let c = make(b).unwrap();
                assert_eq!(c.themes.len(), 3);
                charts.insert(c.themes[0].insights[0].text.clone());
                for t in &c.themes {
                    assert_eq!(t.insights.len(), 3);
                    assert_eq!(t.insights[0].evidence[0].palace, t.palace);
                    for note in &t.insights {
                        assert!(!note.evidence.is_empty());
                        for e in &note.evidence {
                            let h = c.houses.iter().find(|h| h.title == e.palace).unwrap();
                            assert_eq!(e.branch, h.branch);
                            if e.stars.is_empty() {
                                assert!(h.major.is_empty());
                                assert!(note.text.contains("vô chính diệu"));
                                void_seen = true
                            }
                            for star in &e.stars {
                                assert!(
                                    h.major.contains(&star.as_str())
                                        || h.minor.contains(&star.as_str())
                                        || h.transformations.contains(star)
                                );
                            }
                            if e.role == "Xung chiếu" {
                                let pi = c
                                    .houses
                                    .iter()
                                    .position(|h| h.title == note.evidence[0].palace)
                                    .unwrap();
                                assert_eq!(c.houses[(pi + 6) % 12].title, e.palace)
                            }
                        }
                    }
                }
            }
        }
        assert!(void_seen);
        assert!(charts.len() > 12)
    }
}

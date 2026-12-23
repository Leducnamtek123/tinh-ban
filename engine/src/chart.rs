use crate::calendar::{convert, julian, Date, Lunar};
use crate::cycles::{LIFE_CYCLE, MARKS, TRANSFORMATIONS, YEAR_CYCLE};
use crate::reading::{symbol, PALACES, TOPICS};
use serde::{Deserialize, Serialize};

const CAN: [&str; 10] = [
    "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý",
];
const CHI: [&str; 12] = [
    "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi",
];
const CUC: [&str; 5] = [
    "Thủy nhị cục",
    "Mộc tam cục",
    "Kim tứ cục",
    "Thổ ngũ cục",
    "Hỏa lục cục",
];
#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Birth {
    pub name: String,
    pub gender: String,
    pub calendar: String,
    pub day: i32,
    pub month: i32,
    pub year: i32,
    pub hour: i32,
    pub leap: bool,
    pub view_year: i32,
}
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct House {
    pub branch: &'static str,
    pub stem_branch: String,
    pub title: &'static str,
    pub topic: &'static str,
    pub major: Vec<&'static str>,
    pub minor: Vec<&'static str>,
    pub transformations: Vec<String>,
    pub phase: &'static str,
    pub body: bool,
    pub period_start: i32,
    pub period_end: i32,
    pub active_period: bool,
    pub yearly: bool,
    pub reading: String,
}
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Chart {
    pub themes: Vec<crate::themes::Theme>,
    pub name: String,
    pub solar: Date,
    pub lunar: Lunar,
    pub year_name: String,
    pub month_name: String,
    pub day_name: String,
    pub hour_name: String,
    pub hour_branch: &'static str,
    pub polarity: String,
    pub cuc: &'static str,
    pub destiny_branch: &'static str,
    pub body_house: &'static str,
    pub view_year: i32,
    pub age: i32,
    pub houses: Vec<House>,
}
fn ring(v: i32) -> usize {
    v.rem_euclid(12) as usize
}
fn pair(s: i32, b: i32) -> String {
    format!("{} {}", CAN[s.rem_euclid(10) as usize], CHI[ring(b)])
}
pub fn make(b: Birth) -> Result<Chart, String> {
    make_at::<7>(b)
}
pub fn make_at<const UTC: u8>(b: Birth) -> Result<Chart, String> {
    if !["nam", "nu"].contains(&b.gender.as_str())
        || !["solar", "lunar"].contains(&b.calendar.as_str())
        || !(0..12).contains(&b.hour)
        || b.name.chars().count() > 80
        || !(1900..=2199).contains(&b.view_year)
    {
        return Err("Thông tin nhập chưa hợp lệ.".into());
    }
    if b.calendar == "solar" && b.leap {
        return Err("Chỉ chọn tháng nhuận khi nhập âm lịch.".into());
    }
    let (solar, lunar) = convert::<UTC>(
        Date {
            day: b.day,
            month: b.month,
            year: b.year,
        },
        b.calendar == "lunar",
        b.leap,
    )?;
    if b.view_year < lunar.year {
        return Err("Năm xem phải từ năm sinh âm lịch trở đi.".into());
    }
    let can = (lunar.year + 6).rem_euclid(10);
    let chi = (lunar.year + 8).rem_euclid(12);
    let menh = ring(2 + lunar.month - 1 - b.hour) as i32;
    let than = ring(2 + lunar.month - 1 + b.hour) as i32;
    // Ngũ hổ độn: stem of the Dần palace, then count clockwise.
    let stem_at = |i: i32| (2 * (can % 5) + 2 + (i - 2).rem_euclid(12)) % 10;
    let element = (stem_at(menh) / 2 + 1 + (menh % 6) / 2 - 1) % 5;
    let cuc = [4, 2, 6, 5, 3][element as usize];
    let pad = (cuc - lunar.day % cuc) % cuc;
    let zi = 2 + (lunar.day + pad) / cuc - 1 + if pad % 2 == 0 { pad } else { -pad };
    let fu = 4 - zi;
    let direction = if (can % 2 == 0) == (b.gender == "nam") {
        1
    } else {
        -1
    };
    let age = b.view_year - lunar.year + 1;
    let start = [10, 7, 4, 1][(chi % 4) as usize];
    let yearly = ring(start + (age - 1) * if b.gender == "nam" { 1 } else { -1 });
    let mut houses: Vec<House> = (0..12)
        .map(|i| {
            let idx = ring(i - menh);
            let begin = cuc + ring((i - menh) * direction) as i32 * 10;
            House {
                branch: CHI[i as usize],
                stem_branch: pair(stem_at(i), i),
                title: PALACES[idx],
                topic: TOPICS[idx],
                major: vec![],
                minor: vec![YEAR_CYCLE[ring(i - chi)]],
                transformations: vec![],
                phase: LIFE_CYCLE[ring((i - [8, 11, 5, 8, 2][(cuc - 2) as usize]) * direction)],
                body: i == than,
                period_start: begin,
                period_end: begin + 9,
                active_period: (begin..=begin + 9).contains(&age),
                yearly: i as usize == yearly,
                reading: String::new(),
            }
        })
        .collect();
    for (pos, star) in [
        (zi, "Tử Vi"),
        (zi - 1, "Thiên Cơ"),
        (zi - 3, "Thái Dương"),
        (zi - 4, "Vũ Khúc"),
        (zi - 5, "Thiên Đồng"),
        (zi - 8, "Liêm Trinh"),
        (fu, "Thiên Phủ"),
        (fu + 1, "Thái Âm"),
        (fu + 2, "Tham Lang"),
        (fu + 3, "Cự Môn"),
        (fu + 4, "Thiên Tướng"),
        (fu + 5, "Thiên Lương"),
        (fu + 6, "Thất Sát"),
        (fu + 10, "Phá Quân"),
    ] {
        houses[ring(pos)].major.push(star)
    }
    let loc = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0][can as usize];
    for (pos, star) in [
        (loc, "Lộc Tồn"),
        (loc + 1, "Kình Dương"),
        (loc - 1, "Đà La"),
        (4 + lunar.month - 1, "Tả Phù"),
        (10 - lunar.month + 1, "Hữu Bật"),
        (10 - b.hour, "Văn Xương"),
        (4 + b.hour, "Văn Khúc"),
        (11 - b.hour, "Địa Không"),
        (11 + b.hour, "Địa Kiếp"),
        ([2, 11, 8, 5][(chi % 4) as usize], "Thiên Mã"),
        (3 - chi, "Hồng Loan"),
        (9 - chi, "Thiên Hỷ"),
    ] {
        houses[ring(pos)].minor.push(star)
    }
    for i in 0..12 {
        for (index, star) in TRANSFORMATIONS[can as usize].iter().enumerate() {
            if houses[i].major.contains(star) || houses[i].minor.contains(star) {
                houses[i]
                    .transformations
                    .push(format!("{} · {}", star, MARKS[index]));
            }
        }
        if matches!(houses[i].title, "Tật Ách" | "Tử Tức") {
            houses[i].reading = "Cung này chỉ hiển thị vị trí sao.".into();
            continue;
        }
        let names = houses[i]
            .major
            .iter()
            .map(|s| format!("{} gắn với {}", s, symbol(s)))
            .collect::<Vec<_>>();
        houses[i].reading = if names.is_empty() {
            format!("Cung {} vô chính diệu. Theo lối đọc truyền thống, hãy đối chiếu cung {} ở phía đối diện rồi xét các phụ tinh trong cung.",houses[i].title,houses[(i+6)%12].title)
        } else {
            format!(
                "Khi đọc về {}, có thể bắt đầu từ các biểu tượng sau. {}.",
                houses[i].topic.to_lowercase(),
                names.join(". ")
            )
        };
    }
    let j = julian(solar);
    let day_stem = (j + 9) % 10;
    Ok(Chart {
        themes: crate::themes::interpret(&houses),
        name: b.name.trim().to_string(),
        solar,
        lunar,
        year_name: pair(can, chi),
        month_name: pair(2 * can + lunar.month + 1, lunar.month + 1),
        day_name: pair(day_stem, j + 1),
        hour_name: pair(2 * day_stem + b.hour, b.hour),
        hour_branch: CHI[b.hour as usize],
        polarity: format!(
            "{} {}",
            if can % 2 == 0 { "Dương" } else { "Âm" },
            if b.gender == "nam" { "nam" } else { "nữ" }
        ),
        cuc: CUC[(cuc - 2) as usize],
        destiny_branch: CHI[menh as usize],
        body_house: PALACES[ring(than - menh)],
        view_year: b.view_year,
        age,
        houses,
    })
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn reference_1990() {
        let c = make(Birth {
            name: String::new(),
            gender: "nam".into(),
            calendar: "solar".into(),
            day: 15,
            month: 5,
            year: 1990,
            hour: 4,
            leap: false,
            view_year: 2026,
        })
        .unwrap();
        assert_eq!(
            (c.cuc, c.destiny_branch, c.body_house),
            ("Hỏa lục cục", "Sửu", "Tài Bạch")
        );
        assert_eq!(c.month_name, "Tân Tỵ");
        assert_eq!(c.houses[2].major, ["Tử Vi", "Thiên Phủ"]);
        assert_eq!(c.houses[2].phase, "Tràng Sinh");
        assert!(c.houses[6].minor.contains(&"Thái Tuế"));
        assert_eq!(
            c.houses
                .iter()
                .map(|h| h.transformations.len())
                .sum::<usize>(),
            4
        );
        assert_eq!(c.houses.iter().map(|h| h.major.len()).sum::<usize>(), 14);
        assert_eq!(c.houses.iter().filter(|h| h.active_period).count(), 1);
    }

    #[test]
    fn midnight_and_intercalary_month_keep_the_entered_day_and_month() {
        for gender in ["nam", "nu"] {
            let input = |leap| Birth {
                name: String::new(),
                gender: gender.into(),
                calendar: "lunar".into(),
                day: 1,
                month: 6,
                year: 2025,
                hour: 0,
                leap,
                view_year: 2026,
            };
            let regular = make(input(false)).unwrap();
            let leap = make(input(true)).unwrap();
            assert_eq!(leap.hour_branch, "Tý");
            assert_eq!(
                (leap.solar.day, leap.solar.month, leap.solar.year),
                (25, 7, 2025)
            );
            assert_eq!(regular.destiny_branch, leap.destiny_branch);
            assert_eq!(regular.body_house, leap.body_house);
            assert_eq!(regular.month_name, leap.month_name);
            assert_ne!(regular.solar, leap.solar);
            assert_eq!(leap.houses.iter().filter(|h| h.yearly).count(), 1);
            assert_eq!(leap.houses.iter().filter(|h| h.body).count(), 1);
        }
    }
}

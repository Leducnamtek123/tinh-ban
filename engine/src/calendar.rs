use serde::Serialize;

const SYNODIC: f64 = 29.530588853;
const EPOCH: f64 = 2415021.076998695;
fn sin(deg: f64) -> f64 {
    deg.to_radians().sin()
}

#[derive(Clone, Copy, Serialize, Debug, PartialEq)]
pub struct Date {
    pub day: i32,
    pub month: i32,
    pub year: i32,
}
#[derive(Clone, Copy, Serialize, Debug, PartialEq)]
pub struct Lunar {
    pub day: i32,
    pub month: i32,
    pub year: i32,
    pub leap: bool,
}

pub fn julian(d: Date) -> i32 {
    let a = (14 - d.month) / 12;
    let y = d.year + 4800 - a;
    let m = d.month + 12 * a - 3;
    d.day + (153 * m + 2) / 5 + 365 * y + y / 4 - y / 100 + y / 400 - 32045
}
fn civil(j: i32) -> Date {
    let a = j + 32044;
    let b = (4 * a + 3) / 146097;
    let c = a - 146097 * b / 4;
    let d = (4 * c + 3) / 1461;
    let e = c - 1461 * d / 4;
    let m = (5 * e + 2) / 153;
    Date {
        day: e - (153 * m + 2) / 5 + 1,
        month: m + 3 - 12 * (m / 10),
        year: 100 * b + d - 4800 + m / 10,
    }
}
// Meeus mean lunation with periodic corrections, converted to civil midnight at the selected meridian.
fn moon<const UTC: u8>(k: i32) -> i32 {
    let k = k as f64;
    let t = k / 1236.85;
    let t2 = t * t;
    let t3 = t2 * t;
    let mean = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3
        + 0.00033 * sin(166.56 + 132.87 * t - 0.009173 * t2);
    let m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
    let n = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
    let f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
    let corr = (0.1734 - 0.000393 * t) * sin(m) + 0.0021 * sin(2.0 * m) - 0.4068 * sin(n)
        + 0.0161 * sin(2.0 * n)
        - 0.0004 * sin(3.0 * n)
        + 0.0104 * sin(2.0 * f)
        - 0.0051 * sin(m + n)
        - 0.0074 * sin(m - n)
        + 0.0004 * sin(2.0 * f + m)
        - 0.0004 * sin(2.0 * f - m)
        - 0.0006 * sin(2.0 * f + n)
        + 0.001 * sin(2.0 * f - n)
        + 0.0005 * sin(2.0 * n + m);
    let dt = if t < -11.0 {
        0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t2 * t2
    } else {
        -0.000278 + 0.000265 * t + 0.000262 * t2
    };
    (mean + corr - dt + 0.5 + (UTC as f64 / 24.0)).floor() as i32
}
fn sector<const UTC: u8>(day: i32) -> i32 {
    let t = (day as f64 - 2451545.5 - (UTC as f64 / 24.0)) / 36525.0;
    let t2 = t * t;
    let m = 357.52910 + 35999.05030 * t - 0.0001559 * t2 - 0.00000048 * t * t2;
    let mean = 280.46645 + 36000.76983 * t + 0.0003032 * t2;
    let l = mean
        + (1.914600 - 0.004817 * t - 0.000014 * t2) * sin(m)
        + (0.019993 - 0.000101 * t) * sin(2.0 * m)
        + 0.000290 * sin(3.0 * m);
    (l.rem_euclid(360.0) / 30.0).floor() as i32
}
fn winter_month<const UTC: u8>(year: i32) -> i32 {
    let end = julian(Date {
        day: 31,
        month: 12,
        year,
    });
    let mut k = ((end as f64 - EPOCH) / SYNODIC).floor() as i32;
    while moon::<UTC>(k + 1) <= end {
        k += 1
    }
    while moon::<UTC>(k) > end {
        k -= 1
    }
    if sector::<UTC>(moon::<UTC>(k)) >= 9 {
        k - 1
    } else {
        k
    }
}
struct Month {
    year: i32,
    month: i32,
    leap: bool,
    start: i32,
    end: i32,
}
fn winter_cycle<const UTC: u8>(year: i32) -> Vec<Month> {
    let first = winter_month::<UTC>(year);
    let last = winter_month::<UTC>(year + 1);
    let mut number = 11;
    let mut label_year = year;
    let mut inserted = false;
    (first..last)
        .map(|k| {
            let start = moon::<UTC>(k);
            let end = moon::<UTC>(k + 1);
            let leap = last - first == 13
                && k > first
                && !inserted
                && sector::<UTC>(start) == sector::<UTC>(end);
            if leap {
                inserted = true
            } else if k != first {
                number = number % 12 + 1;
                if number == 1 {
                    label_year += 1
                }
            }
            Month {
                year: label_year,
                month: number,
                leap,
                start,
                end,
            }
        })
        .collect()
}
pub fn convert<const UTC: u8>(
    d: Date,
    is_lunar: bool,
    leap: bool,
) -> Result<(Date, Lunar), String> {
    if !(1900..=2099).contains(&d.year)
        || !(1..=12).contains(&d.month)
        || !(1..=31).contains(&d.day)
    {
        return Err("Ngày sinh phải hợp lệ và thuộc giai đoạn 1900–2099.".into());
    }
    let j = julian(d);
    if !is_lunar && civil(j) != d {
        return Err("Ngày dương lịch này không tồn tại. Vui lòng kiểm tra lại.".into());
    }
    let months = winter_cycle::<UTC>(d.year - 1)
        .into_iter()
        .chain(winter_cycle::<UTC>(d.year));
    for m in months {
        if is_lunar && (m.year, m.month, m.leap) == (d.year, d.month, leap) {
            if d.day > m.end - m.start {
                return Err(format!(
                    "Tháng âm lịch đã chọn chỉ có {} ngày.",
                    m.end - m.start
                ));
            }
            return Ok((
                civil(m.start + d.day - 1),
                Lunar {
                    day: d.day,
                    month: d.month,
                    year: d.year,
                    leap,
                },
            ));
        } else if !is_lunar && (m.start..m.end).contains(&j) {
            return Ok((
                d,
                Lunar {
                    day: j - m.start + 1,
                    month: m.month,
                    year: m.year,
                    leap: m.leap,
                },
            ));
        }
    }
    Err("Tháng nhuận đã chọn không tồn tại trong năm âm lịch này.".into())
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn known_dates() {
        for (d, m, y, ld, lm, ly, l) in [
            (15, 5, 1990, 21, 4, 1990, false),
            (10, 2, 2024, 1, 1, 2024, false),
            (29, 1, 2025, 1, 1, 2025, false),
            (22, 3, 2023, 1, 2, 2023, true),
            (25, 7, 2025, 1, 6, 2025, true),
            (17, 2, 2026, 1, 1, 2026, false),
        ] {
            let input = Date {
                day: d,
                month: m,
                year: y,
            };
            let (_, a) = convert::<7>(input, false, false).unwrap();
            assert_eq!((a.day, a.month, a.year, a.leap), (ld, lm, ly, l));
            assert_eq!(
                convert::<7>(
                    Date {
                        day: ld,
                        month: lm,
                        year: ly
                    },
                    true,
                    l
                )
                .unwrap()
                .0,
                input
            );
        }
    }
    #[test]
    fn reject_invalid() {
        assert!(convert::<7>(
            Date {
                day: 31,
                month: 4,
                year: 2024
            },
            false,
            false
        )
        .is_err());
        assert!(convert::<7>(
            Date {
                day: 1,
                month: 1,
                year: 2024
            },
            true,
            true
        )
        .is_err())
    }
    #[test]
    fn all_winter_cycles_have_contiguous_months() {
        for year in 1899..=2099 {
            let months = winter_cycle::<7>(year);
            assert!([12, 13].contains(&months.len()));
            assert_eq!(months.iter().filter(|m| m.leap).count(), months.len() - 12);
            for m in months {
                assert!([29, 30].contains(&(m.end - m.start)));
                for j in [m.start, m.end - 1] {
                    let solar = civil(j);
                    if !(1900..=2099).contains(&solar.year) || !(1900..=2099).contains(&m.year) {
                        continue;
                    }
                    let (_, lunar) = convert::<7>(solar, false, false).unwrap();
                    assert_eq!(
                        (lunar.year, lunar.month, lunar.day, lunar.leap),
                        (m.year, m.month, j - m.start + 1, m.leap)
                    );
                    assert_eq!(
                        convert::<7>(
                            Date {
                                day: lunar.day,
                                month: lunar.month,
                                year: lunar.year
                            },
                            true,
                            lunar.leap
                        )
                        .unwrap()
                        .0,
                        solar
                    );
                }
            }
        }
    }
}

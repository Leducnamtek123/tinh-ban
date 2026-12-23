use std::cell::RefCell;

#[path = "../../engine/src/calendar.rs"]
mod calendar;
#[path = "../../engine/src/chart.rs"]
mod chart;
#[path = "../../engine/src/cycles.rs"]
mod cycles;
#[path = "../../engine/src/reading.rs"]
mod reading;
#[path = "../../engine/src/themes.rs"]
mod themes;
#[path = "../../engine/src/topic_text.rs"]
mod topic_text;

// Each instance owns a fixed request buffer. The response remains readable
// until the next synchronous calculation on this instance.
thread_local! {
    static INPUT: RefCell<[u8; 8192]> = const { RefCell::new([0; 8192]) };
    static OUTPUT: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}

#[no_mangle]
pub extern "C" fn input() -> *mut u8 {
    INPUT.with(|buf| buf.borrow_mut().as_mut_ptr())
}

#[no_mangle]
pub extern "C" fn output() -> *const u8 {
    OUTPUT.with(|buf| buf.borrow().as_ptr())
}

#[no_mangle]
pub extern "C" fn compute(size: usize, zone: u8) -> usize {
    let result = INPUT.with(|buf| {
        let data = buf.borrow();
        let bytes = data.get(..size).ok_or("Dữ liệu quá dài.")?;
        let birth = serde_json::from_slice(bytes).map_err(|_| "Thông tin sinh chưa hợp lệ.")?;
        match zone {
            7 => chart::make(birth),
            8 => chart::make_at::<8>(birth),
            _ => Err("Lịch chưa hỗ trợ.".into()),
        }
    });
    let json = match result {
        Ok(chart) => serde_json::json!({
            "chart": chart,
            "transformations": cycles::TRANSFORMATIONS,
        }),
        Err(error) => serde_json::json!({"error":error}),
    };
    OUTPUT.with(|buf| {
        let mut data = buf.borrow_mut();
        data.clear();
        serde_json::to_writer(&mut *data, &json).unwrap();
        data.len()
    })
}

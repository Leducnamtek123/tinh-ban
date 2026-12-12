// Editorial readings for the three questions. A phrase is attached only when
// the corresponding major star actually appears in the source palace.
pub fn major_reading(star: &str, theme: usize) -> &'static str {
    let readings = match star {
        "Tử Vi" => ["nhấn vào việc đứng ra điều phối. Khi nhiều người cùng tham gia, phân vai rõ thường quan trọng hơn tự làm hết","đặt trọng tâm ở quyền quyết định đối với nguồn lực chung và trách nhiệm đi kèm","gợi cách thể hiện sự quan tâm bằng việc đứng ra lo liệu. Hãy để người kia cùng có tiếng nói trong quyết định chung"],
        "Thiên Cơ" => ["gợi thế mạnh quan sát, lập kế hoạch và đổi cách làm khi điều kiện thay đổi","gợi cách cân đối nguồn lực bằng việc tính trước nhiều phương án, rồi điều chỉnh theo tình hình","gắn với cách tìm hiểu nhau qua trò chuyện và suy ngẫm. Một câu hỏi thẳng thường sáng tỏ hơn nhiều suy đoán"],
        "Thái Dương" => ["nhấn vào việc chia sẻ hiểu biết và nhận vai trò dẫn dắt khi tập thể cần định hướng","gợi tính minh bạch trong thu chi và xu hướng dùng nguồn lực để hỗ trợ người khác","gợi cách bày tỏ tình cảm khá trực tiếp, nhất là qua việc giúp đỡ và động viên"],
        "Vũ Khúc" => ["đề cao kỷ luật, tiêu chuẩn cụ thể và khả năng theo việc đến cùng","nhấn vào việc theo dõi con số và dành nguồn lực cho mục tiêu đã định","gợi cách thể hiện sự gắn bó bằng hành động thiết thực. Nói thành lời giúp người kia nhận ra sự quan tâm ấy"],
        "Thiên Đồng" => ["gợi khả năng hòa nhập với nhóm và giữ nhịp làm việc khi hoàn cảnh thay đổi","gợi cách sử dụng tiền linh hoạt theo nhu cầu đời sống. Điểm đáng đối chiếu là cách cân bằng sự thoải mái hôm nay với khoản dành cho mai sau","đề cao cảm giác dễ chịu khi ở bên nhau và khả năng làm hòa sau khác biệt"],
        "Liêm Trinh" => ["nhấn vào nguyên tắc nghề nghiệp, thỏa thuận trách nhiệm và cách xử lý ranh giới trong công việc","đặt câu hỏi về giới hạn giữa tiền riêng, tiền chung và trách nhiệm mỗi bên","gợi nhu cầu xác định ranh giới và cam kết rõ ràng trước khi tiến xa"],
        "Thiên Phủ" => ["nghiêng về việc giữ nguồn lực, sắp xếp người và duy trì sự ổn định cho nhóm","gắn với việc tích lũy, trông coi tài sản và giữ phần dự phòng","gợi cảm giác an tâm đến từ sự hiện diện đều đặn và những lời hứa được giữ"],
        "Thái Âm" => ["gợi cách làm việc thiên về quan sát kỹ, chuẩn bị ở hậu trường và chăm chút chi tiết","nhấn vào những khoản tích lũy âm thầm và cách chăm lo sự ổn định trong đời sống","đặt trọng tâm ở sự tinh tế, lắng nghe và nhu cầu có không gian riêng"],
        "Tham Lang" => ["gợi động lực học qua trải nghiệm, mở rộng quan hệ và thử vai trò mới","gợi sự tò mò với nhiều cách tạo thu nhập; cũng đặt ra câu hỏi khi nào nên tập trung vào một hướng","gợi sức hút từ trải nghiệm chung và sự mới mẻ; nhịp gắn bó lâu dài cần được hai bên cùng vun đắp"],
        "Cự Môn" => ["gắn với việc đặt câu hỏi, thương lượng và làm rõ điểm bất đồng. Trong nhóm, cách trình bày lý lẽ là phần đáng chú ý","đặt trọng tâm ở thương lượng, điều kiện trao đổi và những khoản dễ hiểu khác nhau giữa hai bên","nhấn vào lời nói và cách giải thích ý định. Kiểm tra lại điều mình nghe được giúp cuộc trao đổi bớt hiểu lầm"],
        "Thiên Tướng" => ["gợi vai trò phối hợp, đại diện cho nhóm và giữ cân bằng giữa các bên","đề cao tính công bằng khi chia sẻ chi phí hoặc quản lý nguồn lực cho tập thể","gợi mong muốn hai bên hỗ trợ có qua có lại và bàn bạc trước khi quyết định"],
        "Thiên Lương" => ["gắn với việc hướng dẫn, bảo vệ tiêu chuẩn và hỗ trợ người ít kinh nghiệm","nhấn vào sự bền vững và trách nhiệm bảo toàn những gì đang có","gợi cách chăm sóc bằng sự kiên nhẫn và nâng đỡ; cần phân biệt hỗ trợ với quyết định thay"],
        "Thất Sát" => ["gợi cách hành động quyết đoán khi gặp việc khó, nhất là lúc quyền hạn và mục tiêu đã rõ","gợi thái độ dứt khoát khi phân bổ nguồn lực và nhu cầu biết trước giới hạn mình chấp nhận","gợi nhu cầu tự chủ và thẳng thắn. Hai bên có thể cần thống nhất khoảng riêng ngay từ đầu"],
        "Phá Quân" => ["gắn với việc tháo gỡ cách làm cũ và xây lại quy trình khi cách cũ đã hết hiệu quả","nhấn vào sự thay đổi cách sử dụng nguồn lực, nhất là khi các ưu tiên trong đời sống dịch chuyển","gợi nhu cầu làm mới cách đồng hành khi hoàn cảnh thay đổi; một thỏa thuận cũ có thể cần được bàn lại"],
        _ => return "cần được đọc cùng các sao hội chiếu",
    };
    readings[theme]
}
pub fn mark_reading(mark: &str) -> &'static str {
    match mark {
        "Hóa Lộc" => "sự thu hút hoặc điều đem lại cảm giác được đáp ứng",
        "Hóa Quyền" => "sự chủ động và nhu cầu nắm quyền quyết định",
        "Hóa Khoa" => "việc học hỏi, làm rõ vấn đề và tạo sự tín nhiệm",
        _ => "chỗ dễ vướng mắc hoặc phải quay lại làm rõ",
    }
}
pub fn auxiliary(star: &str) -> Option<&'static str> {
    match star {
        "Tả Phù" | "Hữu Bật" => {
            Some("sự hỗ trợ đến từ việc cùng người khác chia phần trách nhiệm")
        }
        "Văn Xương" | "Văn Khúc" => {
            Some("khả năng diễn đạt và làm rõ mong muốn qua lời nói hoặc chữ viết")
        }
        "Lộc Tồn" => Some("ý thức gìn giữ và vun đắp những gì đã có"),
        "Thiên Mã" => Some("những thay đổi về môi trường và nhịp hoạt động"),
        "Hồng Loan" | "Thiên Hỷ" => Some("những dịp kết nối và sự cởi mở khi gặp gỡ"),
        "Kình Dương" | "Đà La" => {
            Some("sự va chạm giữa ý muốn tiến lên và những lực cản cần xử lý")
        }
        "Địa Không" | "Địa Kiếp" => {
            Some("khoảng cách giữa dự tính ban đầu và điều xảy ra trong thực tế")
        }
        _ => None,
    }
}

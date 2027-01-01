# Khảo sát nghiệp vụ 6 website Tử Vi

Tinh Bàn 360 · Báo cáo sản phẩm và kỹ thuật · 01/01/2027 · UTC+7

> Ưu tiên giải thích cách lập lá số. Với cùng giờ sinh 23:30, Tinh Bàn cho một chính tinh tại Mệnh, ba trang đối chiếu cho hai. Người dùng cần biết ngày nào được dùng để an sao trước khi đọc lời luận.

## Ba quyết định cho App 1

| Ưu tiên | Quyết định đề xuất | Người dùng nhận được gì |
| --- | --- | --- |
| P0 | Hiển thị ngày giờ gốc, ngày dùng để an sao và quy tắc đổi ngày. | Biết vì sao hai lá số khác nhau và kiểm tra lại giờ Tý trước khi lưu. |
| P1 | Cho chọn tháng âm ngay trên lá số. Mở căn cứ từ từng sao, cung và lời luận. | Chạm tháng để tìm cung liên quan. Đọc được lý do ngay tại chỗ, giảm cuộn trang. |
| P2 | Thử hai giờ sinh hoặc hai bộ quy tắc trên cùng một hồ sơ. | Xem phần thay đổi, giữ bản gốc và tự quyết định có lưu phiên bản mới hay không. |

## Nguồn nên tham khảo theo nhu cầu

- **Nhập và đọc lá số** · Tuvi.vn kết nối năm, tháng và cung. Xemtuong nối kết quả với nguồn luận và bảng Tứ Hóa. [Tuvi.vn](https://tuvi.vn/tuvivietnam) · [Xemtuong](https://tuvi.xemtuong.net/an_sao_tu_vi/index.php)
- **Đối chiếu cách tính** · China95 hiển thị Tử Vi cùng Tứ Trụ. OpenFate giải thích các điều kiện làm thay đổi kết quả. [China95](https://www.china95.net/paipan/ziwei/) · [OpenFate](https://openfate.ai/zh-hans/ziwei-chart)
- **Nhập nhanh trên điện thoại** · KVOV rút gọn biểu mẫu. iBazi tách hai khoảng giờ Tý và có khu vực lịch sử. [KVOV](https://m-zw.kvov.com/zwpp.php) · [iBazi](https://ibazi.cn/gratis/rshndzwmp)

## Phạm vi kiểm chứng

Đã lập 9 lá số đối chiếu trên 3 trang bằng Chrome, kiểm tra 3 nguồn còn lại qua giao diện hoặc tài liệu công khai và chạy bộ tính Tinh Bàn tại máy. Các trang sau phân tích khác biệt thực đo, luồng sử dụng, điểm cần quyết định và tiêu chí nghiệm thu.

Dữ liệu giả lấy từ mẫu của dự án. Khảo sát ở chế độ khách. Các nhận xét về tính năng trả phí, lịch sử tài khoản và AI chỉ dựa trên phần giới thiệu công khai.

---

# Cùng dữ liệu, vì sao khác lá số?

Mẫu nam, dương lịch 15/05/1990. Xemtuong chọn giờ địa phương, Tuvi.vn dùng GMT+7 và tháng xem 3 âm lịch. Hai trang Việt dùng năm xem 2026. China95 dùng Thiên bàn mặc định, không có ô năm xem ở luồng này. Mỗi nơi nhập cùng giờ trên đồng hồ.

## Kết quả tại cung Mệnh

| Giờ nhập | Tinh Bàn 360 | Xemtuong | Tuvi.vn | China95 |
| --- | --- | --- | --- | --- |
| 00:30 | 21/04 âm · Thiên Lương | 21/04 âm · Thiên Lương | 21/04 âm · Thiên Lương | 21/04 âm · Thiên Lương |
| 08:30 | 21/04 âm · Thiên Cơ | 21/04 âm · Thiên Cơ | 21/04 âm · Thiên Cơ | 21/04 âm · Thiên Cơ |
| 23:30 | 21/04 âm · Thiên Lương | 22/04 âm · Vũ Khúc, Phá Quân | 22/04 âm · Vũ Khúc, Phá Quân | 22/04 âm · Vũ Khúc, Phá Quân |

> Ca đối chứng · Đổi riêng mẫu Tinh Bàn sang 00:30 ngày 16/05 cho ngày âm 22/04, giờ Mậu Tý, Mệnh có Vũ Khúc và Phá Quân. Đổi riêng lịch UTC+7 sang UTC+8 cho kết quả giống nhau ở cả bốn ca tại máy.

Ở ca 23:30, Xemtuong hiển thị ngày dương 16/05, Tuvi.vn và China95 vẫn ghi ngày dương 15/05. Cả ba ghi ngày âm 22/04. Cần lưu riêng ngày ghi trên giấy tờ và ngày tính. Mẫu này cho thấy tác động của mốc đổi ngày, chưa đủ để suy ra toàn bộ thuật toán của mỗi trang.

## Ba khác biệt khác tại 08:30

| Trường | Tinh Bàn | Hai trang Việt | China95 |
| --- | --- | --- | --- |
| Chủ Mệnh | Phá Quân | Phá Quân | Cự Môn |
| Thiên Cơ tại Sửu | Đắc | Đắc | Hãm |
| Cung ghi tháng Giêng | Mùi | Tỵ | Chưa thấy nhãn tương ứng |

Cả bốn cùng cho Mệnh tại Sửu, Thân cư Tài Bạch và Hỏa lục cục. Chủ Mệnh là nhãn riêng, khác với chính tinh tọa Mệnh. Tinh Bàn tra Chủ Mệnh theo chi năm sinh và an tháng Giêng theo Đẩu Quân. Cần đối chiếu tài liệu quy tắc trước khi thay bảng hoặc công thức.

Nguồn để lập lại · [Xemtuong](https://tuvi.xemtuong.net/an_sao_tu_vi/index.php) · [Tuvi.vn](https://tuvi.vn/tuvivietnam) · [China95](https://www.china95.net/paipan/ziwei/). Kết quả ở bảng là ghi nhận khi nhập mẫu, liên kết dẫn về biểu mẫu công khai.

---

# Ba luồng đã lập được lá số

## Xemtuong · Tra cứu nhiều cách luận

Từ trang tổng hợp, chọn mục lá số và bình giải. Biểu mẫu nhận tên, lịch âm hoặc dương, ngày giờ tới phút, giới tính và năm hạn. Người nhập có thể chọn giờ địa phương, tùy chọn cho miền Nam Việt Nam hoặc giờ Bắc Kinh. [Trang chủ](https://tuvi.xemtuong.net/home.php) · [Biểu mẫu](https://tuvi.xemtuong.net/an_sao_tu_vi/index.php)

Sau khi lập, từng cung ghi nơi nhận các hóa. Menu an Tứ Hóa có lựa chọn phổ biến và bốn biến thể khác, có thể ẩn Tứ Hóa. Giao diện còn có bản in, ảnh và lối sang Tứ Trụ. Phần bình giải dài, có nguồn và hướng dẫn xử lý các ý kiến trái chiều.

**Áp dụng** · Mỗi nhận định nên mở được căn cứ gồm cung, sao, quy tắc và nguồn. Nếu hai trường phái khác ý, gắn nhãn từng bên và để người đọc mở rộng. Bỏ phần chấm điểm theo yêu cầu LBS.

## Tuvi.vn · Điều khiển ngay trên kết quả

Nhập âm hoặc dương lịch, giờ phút, giới tính, năm và tháng âm muốn xem. Danh sách múi giờ của form khảo sát chỉ có GMT+7. Kết quả có nhãn đại vận, lưu niên, tháng ở chân cung và phần tổng quan kèm nguồn. [Biểu mẫu Tuvi.vn](https://tuvi.vn/tuvivietnam)

Người dùng có nút ẩn thông tin sinh, lưu, in, toàn màn hình và chia sẻ. Khu tùy chỉnh có màu hoặc đen trắng, xem cung chiếu, luận theo cung, sao lưu đại vận, Tứ Hóa và điều khiển lại năm, tháng. Các nút lưu và chia sẻ được ghi nhận ở giao diện, chưa xác minh nơi lưu hay nội dung chia sẻ.

**Áp dụng** · Đặt tháng cạnh năm xem, nhóm công cụ phụ vào menu. Khi chọn cung, hiển thị kết quả và nguồn ở khung bên trên desktop hoặc bảng mở rộng trên điện thoại. Giữ vị trí khi đóng.

## China95 · Bàn chuyên môn dạng văn bản

Nhập ngày dương, giờ phút và giới tính. Có liên kết đổi lịch và bốn lựa chọn gồm Thiên bàn, Nhân bàn, Địa bàn, bàn hạn lưu. Đã chạy Thiên bàn, kết quả mở ở thẻ mới. [Biểu mẫu China95](https://www.china95.net/paipan/ziwei/)

Bàn dạng ký tự đặt 12 cung quanh phần giữa có Tứ Hóa, Mệnh, Thân, Cục, bốn trụ và vận. Chiều rộng tài liệu đo được 1.920 px ở cửa sổ 1.440 px trong lần mở trang nhập.

**Áp dụng** · Thêm mục đối chiếu Tứ Trụ thu gọn ngay dưới thiên bàn. Cần đặc tả riêng cho từng loại bàn trước khi mở thêm lựa chọn. Giữ lưới co giãn để điện thoại đọc được cả bàn.

---

# Ba nguồn về thời gian và trải nghiệm

## KVOV · Nhập nhanh, tra cứu theo nhóm

Bản di động có ba trường chính gồm ngày dương, khoảng giờ và giới tính. Giao diện dẫn tới phân tích, lập bàn, khẩu quyết và tra cứu theo sao, cách cục, Tứ Hóa, cung, phi tinh. [Trang chính](https://m-zw.kvov.com/) · [Lập bàn](https://m-zw.kvov.com/zwpp.php)

Trang hướng dẫn chuyển ngày âm sang dương, lưu ý giờ mặt trời thực và mô tả mốc năm theo Lập Xuân. Đã mở biểu mẫu trên Chrome di động giả lập. Chưa kiểm chứng bộ tính có tự hiệu chỉnh giờ, cách dùng mốc năm hoặc đầu ra của phép hợp bàn.

**Áp dụng** · Để các trường cần thiết phía trước. Đưa lịch, nơi sinh và quy tắc vào phần mở rộng có tóm tắt. LBS cần nêu mốc năm cho từng bộ môn, nhất là khi xem đồng thời Tử Vi và Bát Tự.

## OpenFate · Từ dữ liệu tới lời giải thích

Đã mở bước chọn ngày giờ. Bộ chọn gắn mỗi giờ với địa chi, có lối riêng cho người chưa chắc giờ. Trang mô tả luồng lập bàn miễn đăng ký, xem điều kiện tính, sau đó mới mở báo cáo AI và hỏi tiếp. [Công cụ và phần phương pháp](https://openfate.ai/zh-hans/ziwei-chart)

Theo tài liệu công khai, công cụ xét giờ địa phương, kinh độ, lịch sử múi giờ, giờ mặt trời thực, đổi ngày 23h hoặc 0h, đổi năm theo Tết và ba cách xử lý tháng nhuận. Trang mô tả hệ Trung Châu, bảng Tứ Hóa và 34 nhãn cách cục hoặc cấu trúc có điều kiện. Chưa kiểm chứng đầu ra 34 nhãn hay báo cáo AI.

**Áp dụng** · Ghi rõ phiên bản bộ tính, quy tắc, giá trị ban đầu và giá trị sau hiệu chỉnh. Khi giờ sinh còn nghi vấn, cho xem hai phương án và chỉ ra mục nào thay đổi. AI giải thích các trường đã tính, không tự chọn giờ sinh.

## iBazi · Tý sớm, Tý muộn và lịch sử

Trang chủ trả HTTP 403 trong Chrome. Đọc được hai trang công khai qua Firecrawl. Form nhận tên, giới tính, ngày âm hoặc dương, có trạng thái tháng nhuận. Giờ Tý được tách thành 00:00–00:59 và 23:00–23:59. Việc tách nhãn chưa chứng minh trang dùng ngày nào để an sao. [Biểu mẫu iBazi](https://ibazi.cn/gratis/rshndzwmp)

Danh mục di động có đăng nhập, đăng ký, lịch sử kết quả, mục theo năm, tháng và đại vận. Chưa thử đăng nhập hoặc lập số. [Danh mục di động](https://m.ibazi.cn/ziwei)

**Áp dụng** · Giữ luồng khách xem thử, đăng nhập khi lưu. Lịch sử cần có ngày lập, năm xem, quy tắc và khả năng mở lại đúng phiên bản.

---

# Đề xuất triển khai và nghiệm thu

Đối chiếu cây làm việc Tinh Bàn tại commit nền `b6c709b`, gồm thay đổi tài khoản đang ở local. Các đề xuất dưới đây cần được chốt trước khi thay đổi cách tính.

## P0 · Giờ Tý và căn cứ tính

Hiện form lưu được giờ phút nhưng gọi `doubleHour` để truyền chỉ số canh vào bộ tính. 00:30 và 23:30 đều về Tý, cùng ngày nhập. Lịch UTC+7 hoặc UTC+8 dùng cho chuyển lịch. Chọn nơi sinh chưa tạo quy tắc giờ mặt trời thực cho Tử Vi.

**Đề xuất** · Trước tiên thêm dòng “Ngày dùng để an sao” và giải thích giờ Tý. Giữ cách hiện hành cho hồ sơ cũ. Nếu bổ sung mốc 23h, lưu lựa chọn theo lá số và tính lại từ dữ liệu gốc. Khi chỉ biết canh Tý, hỏi thêm đầu ngày hay cuối ngày. Giữ trạng thái chưa rõ nếu người dùng chưa xác định.

**Nghiệm thu** · Kiểm tra 22:59, 23:00, 23:59, 00:00, 00:59, 01:00, qua cuối tháng, cuối năm và tháng nhuận. Với mẫu trang 2, mốc 0h cho ngày âm 21 và mốc 23h cho ngày âm 22 ở ca 23:30. Lưu, nhập lại tệp và in phải giữ ngày gốc cùng quy tắc đã chọn.

## P1 · Tháng xem và nguồn luận

Hiện có năm xem, nhãn tháng ở chân cung, luận theo phái, từ điển và Mệnh thư. Thêm chọn tháng 1–12 dựa trên kết quả an tháng hiện có. Hiển thị bảng Tứ Hóa, độ sáng, cách xác định Chủ Mệnh và tháng khởi trong mục căn cứ. Tách tùy chọn bảng sao khỏi tên phái khi đã có nguồn xác thực.

**Nghiệm thu** · Với mẫu 08:30 năm 2026, tháng Giêng theo công thức hiện tại trỏ tới Mùi. Chọn tháng chỉ đổi phần đánh dấu và lời giải thích tương ứng. Chạm căn cứ rồi quay lại giữ nguyên cung, năm, tháng. Kiểm tra ở 360, 390, 412 và 1440 px.

## P2 · Đối chiếu cùng một người

Tận dụng bộ tính tại máy và màn so sánh. Đặt hai phương án cạnh nhau, đánh dấu thay đổi về ngày âm, Mệnh, Thân, chính tinh và Tứ Hóa. Chỉ ghi bản mới sau thao tác lưu có đồng ý. Không xếp hạng phương án. Trung Châu tiếp tục ghi “chưa tính” tới khi có bộ quy tắc đã duyệt.

## Mốc mã nguồn để kiểm tra lại

- Nhập và tính · `components/lbs/birth.tsx:148`, `lib/lbs/systems.ts:67`, `lib/lbs/compute.ts:44`, `engine/src/chart.rs:105`.
- Luận và an tháng · `lib/lbs/interpretation.ts:134`, `lib/lbs/stars.ts:23`, `lib/lbs/dictionary/la-so-them.ts:216`, `lib/lbs/tuvi.ts:17`.
- Mẫu và kiểm thử · `lib/types.ts:14`, `engine/src/chart.rs:235`. Chạy bộ WASM tại máy với năm xem 2026, giờ chính xác đổi qua hàm của ứng dụng.

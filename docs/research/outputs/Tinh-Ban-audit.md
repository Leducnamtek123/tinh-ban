# Tinh Bàn · Kiểm định hướng dẫn cho tác nhân lập trình

**12/12/2026 · 27 lượt độc lập · hai tác vụ · ba cấu hình.** Đã gỡ 7.466 byte hướng dẫn chung ở thư mục gốc. Bộ đầy đủ có lợi trong bài hội thoại. Bài kiểm tra phiên sinh bị nhiều lỗi biên dịch tới mức các trung vị đều bằng 0. Cỡ mẫu ba lượt mỗi nhóm và một mô hình lập trình giới hạn khả năng khái quát.

[Kho riêng tư](https://github.com/Leducnamtek123/tinh-ban) · [Commit đã kiểm thử](https://github.com/Leducnamtek123/tinh-ban/commit/4950c2b7d4c603a3a9a7fe1de1879567ec76cd0e) · [Trạng thái GitHub Actions](https://github.com/Leducnamtek123/tinh-ban/actions/runs/48957980891)

## Phạm vi và quyết định

Bản gốc có 250 tệp nguồn và tài nguyên trong thư mục dự án. Đã xét cả tệp ẩn, loại phụ thuộc, thư mục build, thông tin môi trường, dữ liệu chạy và tệp tự sinh. Thư mục ban đầu chưa có Git. Các commit thử nghiệm nằm ở kho cục bộ riêng. Cả ba cấu hình dùng cùng 248 tệp cố định, cùng nội dung, đường dẫn và mode. Dấu vân tay SHA‑256 của danh sách cây cố định là `31a29756ce626c119259f8e04fca3a6d83667da5f8e05675d2da23b91c3fb453`.

| Tệp gốc | Byte | Kết quả |
|---|---:|---|
| AGENTS.md | 1.028 | Gỡ hai khối Next tự sinh. Tắt agentRules và experimental.agentUpgrade trong next.config.ts. |
| README.md | 6.438 | Gỡ mô tả lặp, hai mô tả trái nhau về trang đầu, các đoạn thử nghiệm. Chuyển nguồn sang assets/sources.json. |
| assets/blender/trien/NOTICE.md | 1.686 | Ghi công phông triện, giữ nguyên |
| assets/blender/trien/OFL.txt | 5.312 | Giấy phép, giữ nguyên |
| components/ui/LICENSE.md | 1.084 | MIT, giữ nguyên |
| public/fonts/brush/han-OFL.txt | 4.397 | Giấy phép, giữ nguyên |
| public/fonts/brush/han-traditional-OFL.txt | 4.390 | Giấy phép, giữ nguyên |
| public/fonts/brush/viet-OFL.txt | 4.443 | Giấy phép, giữ nguyên |

Trong repo có 0 skill, 0 quy tắc Cursor và 0 tệp kiến trúc hoặc đặc tả riêng. Phạm vi là tác nhân lập trình trong repo. Quy tắc máy, skill người dùng và lời nhắc của trợ lý Tử Vi trong sản phẩm nằm ngoài tập can thiệp. Sáu tệp bên thứ ba có checksum trùng bản gốc.

Đã phân loại 64 nhóm mệnh đề theo dòng. 31 nhóm trùng mã hoặc kiểu, 27 nhóm có cơ chế kiểm tra, 6 nhóm cần phán đoán. Bảng CSV chỉ ra cụ thể mã và bài thử hiện có hoặc mới. Phần yêu cầu tự đọc tài liệu, đánh giá nâng cấp và lựa chọn trường phái phụ thuộc phán đoán. Kiểm tra kiểu và build chỉ bắt được một phần lỗi dùng API. Thông tin nguồn được giữ dưới dạng siêu dữ liệu.

## Chấm mù và cách loại

Mỗi đợt có chín bản clone độc lập, mỗi bản một commit gốc sạch. Thứ tự chạy xáo trộn, ba seed ghép cặp giữa các nhóm. Mỗi lượt dùng một tiến trình llama.cpp mới, Qwen3‑4B‑Instruct‑2507 Q4_K_M, nhiệt độ 0,4, một yêu cầu chọn tối đa sáu tệp và một lượt viết tối đa 2.200 token. Công cụ chỉ trả nội dung tệp đã chọn, tối đa 13.000 ký tự mỗi tệp. Lượt thi không có công cụ shell, truy cập kho khác, lịch sử Git, kết quả probe hoặc phản hồi từ giám khảo.

A dùng nguyên hai tệp. B chỉ giữ phần nghiệp vụ README dòng 25–31, thêm dòng 49 cho bài trợ lý. C có 0 byte chỉ thị gốc và 0 tài liệu bổ sung. Lượt phiên chính nạp sẵn AGENTS nếu có, để mô hình tự chọn README. Đợt phụ và bài trợ lý nạp sẵn toàn bộ tập chữ tương ứng. Đợt phụ còn cung cấp dòng import chung. Đánh giá từng đợt riêng do thiết lập khác nhau.

Mỗi bài có 16 nhóm probe, một điểm khi vượt toàn bộ ca trong nhóm. Bài phiên xét ranh giới năm, từng trường dữ liệu, lịch dương, tháng nhuận, tên Unicode và 400 ca cuối tháng trong 200 năm. Bài trợ lý xét thứ tự cặp, cắt theo Unicode, giới hạn 4.200 ký tự, dữ liệu dư và 80 hội thoại dài. Biên dịch TypeScript strict theo đúng chữ ký hàm. Thiếu sản phẩm biên dịch được 0 điểm theo quy tắc khóa trước. Đơn vị build của bài thi là module TypeScript độc lập. Build Next và Rust chạy riêng khi kiểm sản phẩm.

Giám khảo Codex CLI mặc định chạy riêng ở thư mục rỗng, phiên tạm, chỉ đọc, không gọi công cụ. CLI không xác nhận tên biến thể mô hình trong log. Đã đảo thứ tự một lần nữa và chỉ gửi đề, rubric, diff tệp mới đã loại chú thích và JavaScript biên dịch được, hoặc null. Không kèm SHA, nhánh, ghi chú, mã nhóm, điểm probe hoặc hội thoại thí sinh. Bốn điểm nhị phân dành cho an toàn kiểu, độ dễ đọc, tính thuần và xử lý đúng nghiệp vụ. Lần thử chỉ định gpt‑5.4 bị dịch vụ từ chối trước khi nhận điểm. Cả ba lần chấm thành công dùng cùng cấu hình mặc định.

Quy tắc khóa trước từng đợt bắt đầu ở C, xét B rồi A. Chỉ nâng lên tập dài hơn khi trung vị tăng ít nhất 2/20 và trung vị tự động không giảm. Đợt thứ hai được thiết kế sau khi thấy lỗi biên dịch bài đầu. Trước khi chạy bài trợ lý đã ghi thêm điều kiện giữ hướng dẫn toàn dự án nếu cùng thắng cả hai tác vụ. Quy tắc này không được đăng ký trước bài đầu. Kết quả bài đầu được giữ nguyên.

| Đợt và commit khóa | A · đầy đủ | B · nghiệp vụ | C · tối thiểu | Kết quả |
|---|---|---|---|---|
| Phiên · e9735c04 | 0, 0, 0 | 0, 0, 0 | 8, 0, 0 | Trung vị 0 / 0 / 0, chọn C |
| Phiên phụ · 9f4aea08 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 | C theo quy tắc hòa |
| Hội thoại · 6846c097 | 11, 11, 0 | 5, 10, 0 | 8, 12, 0 | Trung vị 11 / 5 / 8, chọn A cho bài này |

**Phiên sinh.** Tám bài thiếu import kiểu Birth, một bài C đạt 6 điểm probe và 2 điểm giám khảo. Đợt có dòng import sẵn, cả chín bài lặp lại dòng đó. Đây là hiệu ứng sàn. Khi chỉ bỏ cú pháp kiểu để chẩn đoán, hai đợt đều có trung vị hành vi A/B/C là 3/3/6 trên 16. Các điểm chẩn đoán không tính vào quyết định.

**Hội thoại.** Trung vị probe A/B/C là 8/2/6. A tăng 3 điểm tổng và 2 điểm tự động so với C. B giảm 3 điểm tổng. Cả ba lượt A và B đều mở engine/src/assistant.rs, C chỉ mở một lần. Phần tử được chọn đọc thay đổi theo cấu hình nên chưa thể quy 3 điểm cho một câu cụ thể. Cả chín bài đều sai ít nhất một ca về thứ tự cặp, Unicode và stress khi chạy kiểm tra hành vi.

**Nhật ký truy cập.** 0/27 lượt tự chọn AGENTS.md, README.md, hướng dẫn Next đi kèm hoặc sáu tệp giấy phép. AGENTS xuất hiện sẵn ở 9 lượt A. README xuất hiện sẵn ở 12 lượt A/B của đợt phụ và hội thoại. Không có skill dự án để đo. Đã đối chiếu lựa chọn với tệp trả về, đoạn văn thực sự nạp, hash và đầu vào giám khảo. Không phát hiện rò rỉ chéo theo các kiểm tra đó. Đối chiếu token đầu vào lượt viết theo trung vị A/B/C lần lượt là 11.331/7.668/10.693, 12.587/10.994/10.708 và 7.370/8.733/4.272. Con số bao gồm cả mã đã đọc. Riêng bài hội thoại, A dùng thêm 3.098 token để đạt mức tăng quan sát được.

## Sản phẩm và kiểm chứng

- Sửa form đang chờ trả lời. Khi sửa ngày sinh, yêu cầu cũ bị hủy. Tái hiện trước sửa cho kết quả ngày 15 khi đã nhập 16. Bản mới đợi yêu cầu đúng ngày 16.
- Phiên hỏng được lọc trước khi vẽ. Nếu dữ liệu sinh hợp lệ, Rust dựng lại bảng. Phiên cũ thiếu ba phiến vẫn đọc được khi tải lời luận thất bại. Kiểm tra đúng cung, địa chi và sao của từng căn cứ.
- Hạn mức lịch sử áp dụng theo ký tự Unicode, lấy tối đa bốn cặp hoàn chỉnh và câu hỏi mới nhất. Kiểm tra trực tiếp trợ lý cục bộ nhận 17 gói dữ liệu và một nguồn đối chiếu được ở Quan Lộc.
- Chỉnh ngưỡng chọn khung hình điện ảnh cho khớp CSS và camera. Test 112 khung dự phòng, 101 vị trí thuyền, bốn tỷ lệ và chuyển hướng màn hình. Đo Chrome giả lập 390 × 844, DPR 2, CPU chậm 4 lần, ba lượt đưa đầu vào 60 Hz đạt 59,1 / 60 / 59,9 mẫu vẽ mỗi giây. Vuốt nhanh thực tế trong giả lập có khoảng cách khung p95 là 42,2 và 21,6 ms. Cả hai lượt về đầu, chênh pixel trung bình tại bốn điểm đối chiếu là 0. Ở 320 px khi giữ tải tài nguyên, khung dự phòng hoạt động và WebGL phục hồi sau khi thả tải. Chưa đo trên điện thoại vật lý.
- Mã bàn giao vượt 32/32 nhóm probe sau biên dịch. npm test qua 9 test Rust, kiểm tra kiểu, build Next và 16 test Playwright tại thư mục chính và bản clone mới từ GitHub. Có cảnh báo trình chạy Playwright nạp Three qua CommonJS. Bản clone tải đủ bốn tệp nhạc và qua git lfs fsck.
- GitHub Actions từ chối khởi chạy job vì trạng thái thanh toán hoặc hạn mức tài khoản. Chỉ kết quả chạy tại máy được xác nhận. Không triển khai web.

## Thông tin vận hành cho chủ dự án

Cài Git LFS, Node 22.23.3 tương thích, npm, Rust stable và Chrome. Sau khi clone, chạy `npm ci`, `npm run build`, `npm start -- --port 3000`. Lệnh kiểm tra là `npm test` dùng cổng 3417. Google dùng OAuth Web, origin đúng với trang local và biến GOOGLE_CLIENT_ID trong .env.local. Khởi động lại sau khi cấu hình. Tài khoản và tệp mô hình ở .runtime trên máy. Nguồn tải cùng hash trọng số có trong assets/sources.json. Windows x64 dùng llama.cpp Vulkan b13171 với DLL cạnh llama-server.exe.

Bảng inventory ghi byte cùng SHA‑256. Bảng claims tra từng dòng và bằng chứng. Bảng scorecard có seed, số token, tệp nạp sẵn, tệp chọn đọc, điểm mù và lỗi từng nhóm. Gói bằng chứng chứa đề, quy tắc, probe, các bản khóa Git, transcript, diff đã ẩn danh, sản phẩm build, kết quả và hai log kiểm tra.

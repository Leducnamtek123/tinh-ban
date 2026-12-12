# Khảo sát website tử vi · 11/12/2026

[Báo cáo phân tích 10 website (PDF)](outputs/Audit-top-10-tu-vi.pdf) · [Ảnh mẫu 3D](outputs/Mau-3D.jpg) · [Gói 3D và thông tin nguồn](outputs/Assets-3D-tu-vi.zip)

## Dữ liệu khảo sát

[Danh sách kết quả tìm kiếm](work/search.json) và [mã thu thập](work/inspect_sites.py) lưu nguồn khảo sát. Trong [thư mục bằng chứng](work/evidence/), mỗi website dùng cùng một tên gốc cho JSON và hai ảnh desktop, mobile. Có 21 bộ như vậy. 12 bộ có thêm bản ghi tương tác dạng JSON (.flow) và ảnh kết quả. Hai ảnh PNG là bản xuất từ Âm Lịch và Thiên Cơ. [Ảnh đối chiếu](work/review/) lưu các bước kiểm tra bổ sung.

## Tạo lại báo cáo

Dùng bản sao thư mục này trên Windows có font Segoe UI và Times New Roman. Cài Pillow và ReportLab rồi chạy `python work/package_audit.py` từ thư mục này. Script ghi lại PDF, ảnh mẫu và ZIP trong `outputs/` từ [nội dung đánh giá](work/audit_content.py), ảnh bằng chứng và [dữ liệu mô hình](work/models/).

Hai script `inspect_sites.py` và `flows.py` dùng Playwright với Google Chrome. Chạy lại sẽ truy cập các website và ghi đè dữ liệu khảo sát. Script thứ hai dùng hồ sơ mẫu và nhận mã website làm đối số.

## Kiểm định mã nguồn · 12/12/2026

[Báo cáo](outputs/Tinh-Ban-audit.md) · [Danh mục](outputs/Tinh-Ban-inventory.csv) · [Nhận định](outputs/Tinh-Ban-claims.csv) · [Bảng điểm](outputs/Tinh-Ban-scorecard.csv) · [Bằng chứng kiểm định](outputs/Tinh-Ban-evidence.zip)

# Front-end Vizo — TSK-04–07

## Cấu trúc và trách nhiệm

| Vị trí | Trách nhiệm |
| --- | --- |
| `public/index.php` | Front controller PHP: chuyển `/api/` tới controller, nạp layout cho website |
| `app/Views/layouts/app.php` | Document HTML5 dùng chung: metadata, tài nguyên local, trạng thái khởi động, dialog cài đặt, footer ban đầu |
| `public/assets/app.js` | Entry ES Module, router `#/`, trạng thái phiên và điều phối màn hình |
| `public/assets/ui/shell.js` | Hàm trình bày Header/Footer, escape dữ liệu và focus vùng main; không gọi API hoặc giữ trạng thái nghiệp vụ |
| `public/assets/ui/entry.js`, `public/assets/entry.css` | Trình bày đăng nhập/đăng ký/phòng chờ và các trạng thái; session/API/đồng hồ vẫn ở app.js |
| `public/assets/ui/reporting.js` | Histogram năm khoảng từ lượt thực tế của đúng lần giao; tổng lịch sử dùng thống kê SQL |
| `public/assets/ui/exam.js`, `ui/rich-content.js` | Trình bày bài thi/xem lại và render nội dung an toàn; không sở hữu nghiệp vụ |
| `public/assets/exam.css` | Rule phòng thi tách riêng, nạp trong luồng thi/xem lại |
| `public/assets/app.css` | Token và thành phần Vizo; các rule cuối giữ thứ tự cascade của hệ thống đã duyệt |
| `public/assets/preferences.js` | Khôi phục theme/chữ lớn/giảm chuyển động trước khi hiển thị, cập nhật màu thanh trình duyệt từ token CSS |
| `public/assets/autosave.js` | Bộ lưu đáp án hiện có; giao thức và giới hạn vẫn theo API 0.2.0 |
| `public/assets/vendor/`, `fonts/`, `images/` | Thư viện, font và ảnh local đã ghi nguồn/giấy phép |

Khung trình bày nằm trong Views; Models/Controllers hiện tại tiếp tục sở hữu nghiệp vụ và quyền. Việc dùng router hash và render màn hình bằng Vanilla JS là lựa chọn đã duyệt. TSK-04 không chuyển từng route thành một PHP view riêng.

## Nạp tài nguyên

CSS: Bootstrap 5.3.8 → DataTables 2.3.7 → font local → app.css → entry.css. JS preferences chạy sớm; SweetAlert2 11.26.3, Chart.js 4.5.1, jQuery 3.7.1, DataTables và autosave dùng defer. jQuery phải đứng trước DataTables. Entry `app.js` có `type="module"`, import `ui/shell.js`, `ui/entry.js` và `ui/reporting.js`, rồi khởi động khi DOMContentLoaded để các vendor defer đã thực thi. Môi trường phục vụ file phải trả đúng MIME JavaScript; mở qua PHP/HTTP, không mở entry bằng file://.

Tài nguyên entry nhận revision từ nội dung file front-end và package-lock, độc lập `contract_version` của API. Import shell có revision riêng; khi sửa module con cần tăng revision import cùng commit. Web server khi triển khai cần cho phép revalidate các module con; không áp dụng cache immutable dài hạn cho đường dẫn module chưa có hash trong tên. Node chỉ phục vụ công cụ phát triển và kiểm tra; trình duyệt tải ES Modules trực tiếp.

## Quy ước mở rộng

- JavaScript dùng camelCase; tên file/thành phần CSS dùng kebab-case và lớp hiện có. JSON giữ nguyên tên trường trong `contracts/openapi.json`, không tự đổi DTO theo tên cột SQL.
- Chỉ `mount()` thay nội dung `#app`; nó tái sử dụng Header → một `main#main` → Footer và dọn Chart/DataTable của màn hình cũ. Màn hình phải có một h1 rõ nghĩa. Khi đổi màn hình, focus trở về main; lần mở ban đầu giữ thứ tự tab tự nhiên.
- `data-action` là giao diện sự kiện dùng chung; `ui/shell.js` chỉ xuất HTML đã escape dữ liệu tài khoản. Nội dung người dùng không được ghép vào HTML như markup tin cậy.
- Skip link giữ href dự phòng `#main`; handler ngăn hashchange và focus main. Đường dẫn trang dùng `#/...`; API/assets dùng APP_BASE_PATH.
- Màu giao diện dùng biến CSS đã duyệt; lần truy cập đầu sáng, lựa chọn được lưu tại trình duyệt. Header/Footer có trên trạng thái tải, lỗi, các trang và bản HTML trước khi module chạy.
- `.app-shell` chiếm ít nhất chiều cao viewport và dùng flex để footer đi theo nội dung. Giữ các breakpoint hiện có 1050/800/480px; kiểm tra thêm 360/390/768/1280px, chữ lớn, tên dài và focus bàn phím. Vùng cuộn bảng/nav là có chủ ý, không tạo cuộn ngang toàn trang.

## Phạm vi TSK-05–07

TSK-05 đã được duyệt và triển khai công thức/ảnh nội bộ trong string API hiện có; xem [quy ước nội dung và nghiệm thu](TSK-05-REVIEW.md). Không có upload ảnh. Các module bài thi, bundle `exam-content.mjs`, `exam.css` và CSS KaTeX nạp bất đồng bộ trước yêu cầu tạo lượt mới hoặc khi mở một lượt đã có; không nạp chỉ vì vào phòng chờ. Tài nguyên này dùng revision trong meta `vizo-ui-revision`. Nếu tải lỗi trước khi bắt đầu, chưa gửi yêu cầu tạo lượt và chưa trừ credit. Import có ticket guard để không render lại route đã rời.

TSK-06 tiếp tục dùng OpenAPI 0.2.0. TSK-07 đã áp dụng một lượt/học sinh/lần giao trong dịch vụ start; giao lại cùng đề ở một lần giao mới cho phép lượt mới. Entry CSS dùng token, font và ảnh nhận diện có sẵn; bố cục và trạng thái riêng của các màn hình không thay thế hệ thống trong `DESIGN.md` và `.impeccable/design.json`. Chi tiết luồng, trạng thái, bằng chứng và giới hạn nghiệm thu ở [TSK-06–07](TSK-06-07-REVIEW.md).

## Kiểm tra

Kiểm cú pháp PHP, entry/module JS, CI và kiểm tra trình duyệt được ghi tại `docs/REVIEW.md`. ES Modules không đổi hợp đồng API. Bằng chứng trình duyệt cục bộ không thay thế xác nhận Apache/XAMPP Windows hoặc thiết bị iOS/Android thật.

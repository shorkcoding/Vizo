# Kiến trúc phía trình duyệt

## Cấu trúc và trách nhiệm

| Vị trí | Trách nhiệm |
| --- | --- |
| `public/index.php` | Front controller PHP: phân nhánh tới PageController hoặc ApiController, header bảo vệ và xử lý lỗi |
| `app/Controllers/PageController.php` | Document/CSP của website; nạp View layout, không truy vấn nghiệp vụ |
| `app/Models/User.php`, `app/Core/Auth.php` | User giữ SQL tài khoản; Auth điều phối đăng nhập/đăng ký, kiểm mật khẩu, cookie/session/CSRF và guard |
| `app/Views/layouts/app.php` | Document HTML5 dùng chung: metadata, tài nguyên local, trạng thái khởi động, dialog cài đặt, footer ban đầu |
| `public/assets/app.js` | Entry ES Module, router `#/`, trạng thái phiên và điều phối màn hình |
| `public/assets/ui/components.js`, `ui/workspace.js` | Thành phần trình bày và các view home/sảnh/lớp/đề/kết quả/biểu mẫu; không fetch hay chấm điểm |
| `public/assets/ui/shell.js` | Hàm trình bày Header/Footer, escape dữ liệu và focus vùng main; không gọi API hoặc giữ trạng thái nghiệp vụ |
| `public/assets/ui/entry.js`, `public/assets/entry.css` | Trình bày đăng nhập/đăng ký/phòng chờ và các trạng thái; session/API/đồng hồ vẫn ở app.js |
| `public/assets/ui/reporting.js` | Histogram năm khoảng từ lượt thực tế của đúng lần giao; tổng lịch sử dùng thống kê SQL |
| `public/assets/ui/exam.js`, `ui/rich-content.js` | Trình bày bài thi/xem lại và render nội dung an toàn; không sở hữu nghiệp vụ |
| `public/assets/exam.css` | Rule phòng thi tách riêng, nạp trong luồng thi/xem lại |
| `public/assets/app.css` | Token và thành phần Vizo; các rule cuối giữ thứ tự cascade của hệ thống chung |
| `public/assets/preferences.js` | Khôi phục theme/chữ lớn/giảm chuyển động trước khi hiển thị, cập nhật màu thanh trình duyệt từ token CSS |
| `public/assets/autosave.js` | Bộ lưu đáp án hiện có; giao thức và giới hạn vẫn theo API 0.2.0 |
| `public/assets/vendor/`, `fonts/`, `images/` | Thư viện, font và ảnh local đã ghi nguồn/giấy phép |

Khung trình bày nằm trong Views; Models/Controllers sở hữu nghiệp vụ và quyền. Website dùng router hash và render màn hình bằng Vanilla JS; mỗi route không tương ứng với một PHP view riêng.

## Nạp tài nguyên

CSS ban đầu: Bootstrap → font local → app.css → entry.css. Preferences chạy sớm; SweetAlert2 và autosave dùng defer. Entry `app.js` là ES Module, import shell/entry/workspace/components/reporting và khởi động khi DOMContentLoaded.

Chart.js chỉ nạp trước khi render tổng quan giáo viên. Bảng kết quả/lịch sử nạp CSS DataTables, rồi jQuery và DataTables theo thứ tự; CSS vendor được chèn trước font/CSS Vizo để giữ cascade sáng/tối. Promise nạp dùng chung, có dọn tài nguyên lỗi để thử lại; ticket route ngăn render trang đã rời. Các trang tài khoản không tải các công cụ báo cáo. Phục vụ ES Modules qua PHP/HTTP với MIME đúng; không mở entry bằng file://.

Tài nguyên entry nhận revision từ nội dung file front-end và package-lock, độc lập `contract_version` của API. Các import trực tiếp trong app.js có revision riêng; import phụ thuộc bên trong workspace/components vẫn dùng đường dẫn không có hash. Khi sửa module cần cập nhật revision import phù hợp cùng commit, và web server phải cho phép revalidate các module con; không áp dụng cache immutable dài hạn cho đường dẫn module chưa có hash trong tên. Node chỉ phục vụ công cụ phát triển và kiểm tra; trình duyệt tải ES Modules trực tiếp.

## Quy ước mở rộng

- JavaScript dùng camelCase; tên file/thành phần CSS dùng kebab-case và lớp hiện có. JSON giữ nguyên tên trường trong `contracts/openapi.json`, không tự đổi DTO theo tên cột SQL.
- Chỉ `mount()` thay nội dung `#app`; nó tái sử dụng Header → một `main#main` → Footer và dọn Chart/DataTable của màn hình cũ. Màn hình phải có một h1 rõ nghĩa. Khi đổi màn hình, focus trở về main; lần mở ban đầu giữ thứ tự tab tự nhiên.
- `data-action` là giao diện sự kiện dùng chung; `ui/shell.js` chỉ xuất HTML đã escape dữ liệu tài khoản. Nội dung người dùng không được ghép vào HTML như markup tin cậy.
- `ui/workspace.js` nhận dữ liệu qua tham số và escape chuỗi tài khoản/lớp/đề khi dựng HTML. Các helper của `ui/components.js` nhận một số đoạn HTML đã dựng; caller phải escape dữ liệu người dùng trước khi truyền vào heading/description/action markup. Không gọi fetch hoặc đọc trạng thái phiên toàn cục trong các view này.
- Skip link giữ href dự phòng `#main`; handler ngăn hashchange và focus main. Đường dẫn trang dùng `#/...`; API/assets dùng APP_BASE_PATH.
- Màu giao diện dùng biến CSS chung; lần truy cập đầu sáng, lựa chọn được lưu tại trình duyệt. Header/Footer có trên trạng thái tải, lỗi, các trang và bản HTML trước khi module chạy.
- `.app-shell` chiếm ít nhất chiều cao viewport và dùng flex để footer đi theo nội dung. Giữ các breakpoint hiện có 1050/800/480px; kiểm tra thêm 360/390/768/1280px, chữ lớn, tên dài và focus bàn phím. Vùng cuộn bảng/nav là có chủ ý, không tạo cuộn ngang toàn trang.
- Các rule đồng bộ cuối app.css dùng `muted` cho placeholder, `danger` cho `aria-invalid`, `raised`/`muted` cho field bị vô hiệu hóa; không thêm token. Nút liên kết và nút header trên mobile có chiều cao tối thiểu 44px. Trạng thái đang gửi do app.js đặt `disabled`/`aria-busy`, không suy từ màu nút.

## Nội dung bài thi

Câu hỏi và phương án có thể hiển thị công thức, Markdown và ảnh nội bộ trong các trường string API hiện có. Chưa có upload ảnh. Các module bài thi, bundle `exam-content.mjs`, `exam.css` và CSS KaTeX nạp trước yêu cầu tạo lượt mới hoặc khi mở lượt đã có; không nạp chỉ vì vào phòng chờ. Nếu tải lỗi trước khi bắt đầu, chưa gửi yêu cầu tạo lượt và chưa trừ credit. Import có ticket guard để không render route đã rời.

Một lượt/học sinh/lần giao được thực thi trong dịch vụ máy chủ; giao lại cùng đề ở một lần giao mới cho phép lượt mới. View chỉ trình bày trạng thái máy chủ cung cấp. Các trường hợp nội dung cần kiểm tra gồm công thức lỗi/dài, ảnh thiếu, nội dung dài và xem lại theo quyền.

## Quan hệ với hệ thống

SQL tài khoản thuộc `Models/User`; cookie/session/CSRF thuộc `Core/Auth`. View workspace nhận dữ liệu qua tham số, không đóng trên trạng thái phiên toàn cục. API, thời hạn và chấm điểm là trách nhiệm của PHP.

[Kiểm thử](REVIEW.md) mô tả các nhóm xác minh. Bằng chứng Chromium không thay thế nghiệm thu Windows/IIS, Apache/XAMPP hoặc thiết bị thật; web.config cần được kiểm tra trên host triển khai. Hồ sơ các vòng phát triển trước nằm trong [lưu trữ kỹ thuật](development/README.md).

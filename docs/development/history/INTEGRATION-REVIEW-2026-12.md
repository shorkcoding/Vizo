> Bản ghi kỹ thuật được lưu để tra cứu lịch sử triển khai và kiểm thử. Nội dung phản ánh thời điểm ghi nhận, không phải mô tả hay cam kết tính năng hiện tại của sản phẩm. Xem [Vizo](../../../PRODUCT.md) và [tài liệu kỹ thuật hiện hành](../../README.md).

# Rà soát đồng bộ và tích hợp Vizo

Ngày 11/12/2026. Người dùng yêu cầu thống nhất bố cục/giao diện theo nhận diện đã duyệt, giữ kiến trúc MVC, kiểm tra kỹ và đưa toàn bộ PR #6 vào nhánh chính. Đây là vòng hoàn thiện sản phẩm hiện có, không thay một bộ nhận diện mới.

## Những thay đổi có thể kiểm duyệt

| Phần | Kết quả |
| --- | --- |
| Điều hướng và tiêu đề | Trang con giữ mục điều hướng cha; tên tab đăng nhập/đăng ký nói đúng công việc. Header khách không còn vùng điều hướng trống, có liên kết sang thao tác tài khoản còn lại. |
| Biểu mẫu | Tạo lớp, tạo đề và giao bài dùng cùng cách báo lỗi gắn với trường nhập, focus và trạng thái gửi. Placeholder dùng token sáng/tối, chữ và nút có kích thước dùng được trên màn hình nhỏ. |
| Tính nhất quán dữ liệu | Sảnh học sinh dẫn tới đúng lượt đang làm, bài đã nộp/bị khóa hoặc kiểm tra lượt quá hạn; không gợi ý tạo thêm lượt của lần giao đã dùng. |
| Tạo đề thật | Payload chỉ gồm `title`, `duration_minutes`, `questions`; loại các field DOM lặp ngoài hợp đồng. Kiểm tra giao diện đã tạo, xuất bản và giao được đề hai câu; học sinh nộp một câu đúng và nhận 5/10 từ máy chủ. |
| Trạng thái và lời hướng dẫn | Giữ vỏ trang khi tải/lỗi, có thử lại và đường về phù hợp. Không hứa thông tin đã lưu khi máy chủ chưa xác nhận, không thêm chức năng hay số liệu minh họa vào dữ liệu vận hành. |
| Tài nguyên | Chart.js chỉ nạp cho tổng quan giáo viên; jQuery/DataTables/CSS chỉ nạp cho bảng kết quả/lịch sử. CSS DataTables được đặt trước font và CSS Vizo để giữ theme. Đăng nhập và bài thi không phụ thuộc thư viện báo cáo. |
| MVC | Tách `PageController`, model `User`, view thuần `ui/workspace.js` và thành phần dùng chung `ui/components.js`; `app.js` điều phối phiên, yêu cầu và vòng đời màn hình. |
| IIS | Có `public/web.config` cho front controller, default document và tắt duyệt thư mục. Cần URL Rewrite 2.x và PHP FastCGI; đã kiểm XML, chưa chạy nghiệm thu IIS/Windows trong môi trường này. |

Giữ font Inter/Playfair, xanh lá, xanh Đông Sơn, theme sáng/tối, footer/copyright, hash router `#/`, OpenAPI 0.2.0 và toàn bộ dữ liệu/migration của các vòng trước. Không tự sửa điểm lịch sử hoặc cấu trúc DB cho việc đồng bộ giao diện.

## Ranh giới MVC

| Tầng | Vị trí | Trách nhiệm |
| --- | --- | --- |
| Front controller | `public/index.php` | Định tuyến website/API, header an toàn và xử lý lỗi cấp ngoài. |
| Controller | `app/Controllers/PageController.php`, `ApiController.php` | Trả document website hoặc điều phối request API, quyền và validation theo contract. |
| Model | `app/Models/User.php`, `Assessment.php`, `ExamVersions.php`, `Reporting.php` | Truy vấn tài khoản, lớp/đề/lượt, phiên bản, deadline/chấm điểm và số liệu. |
| Hạ tầng | `app/Core/` | Kết nối PDO, HTTP, contract, cookie/session/CSRF và các guard. `Auth` gọi model tài khoản thay vì giữ SQL riêng. |
| View | `app/Views/layouts/app.php`, `public/assets/ui/` | Document và HTML trình bày từ dữ liệu truyền vào; escape chuỗi người dùng tại điểm dựng HTML, nội dung đề qua renderer an toàn. Không truy vấn DB hay chấm điểm trong view. |
| Điều phối trình duyệt | `public/assets/app.js` | Hash route, fetch, trạng thái phiên/đồng hồ và dọn Chart/DataTable khi chuyển trang; gọi view để trình bày. |

Đây là PHP MVC với view trình duyệt động đã được chọn trước đó. JavaScript không thay quyền, chấm điểm hoặc thời hạn của PHP. Auth tiếp tục điều phối kiểm mật khẩu và chính sách phiên; việc tách User chỉ chuyển lưu trữ tài khoản vào model. Migration/seed Python là công cụ dữ liệu độc lập, không phải controller nhận request web.

## Bằng chứng kiểm tra

| Bằng chứng cục bộ | Kết quả và phạm vi |
| --- | --- |
| `.preview/unit-unify.log` | 31 unit tests đạt: renderer, an toàn nội dung, autosave, biên giờ, histogram, view escaping và trạng thái lượt/điều hướng. |
| `.preview/integration-unify.log`, `docs/test-results.json` | 13 migration checks, 45 API checks và 71 HTTP response khớp OpenAPI 0.2.0. Runtime đã ghi là PHP 8.4 / MariaDB 11.8; đây không phải bằng chứng CI MySQL 8.0 / MariaDB 10.4. |
| `.impeccable/review/unify/ui-results.json`, `docs/ui-test-results.json` | 27 UI checks Chromium 131 headless đạt: biểu mẫu thật, tạo lớp/đề/giao bài, chọn đáp án/lưu/nộp/chấm, lịch sử/kết quả, lazy loading, lỗi mạng và khôi phục. Hành trình tạo/giao/nộp dùng máy chủ và DB thử riêng, không dùng API giả để báo thành công. |
| `.impeccable/review/unify/` | Ảnh chụp và view HTML là bằng chứng thị giác theo trạng thái đã ghi; đối chiếu source/tài liệu trong `documentation.md`, verdict độc lập trong `finish-review.md`. |

- Các trang tài khoản/phòng chờ/dashboard kiểm ở 360/390/768/1280px. Các trang lớp/đề/tạo/giao/kết quả, home và sảnh kiểm thêm đầy đủ ở 390/1280px; mỗi trang có một main/h1, header/footer và chỉ dấu điều hướng phù hợp. Có lấy mẫu theme tối, chữ lớn và giảm chuyển động.
- Các log và JSON trên ghi kết quả thực thi cục bộ; CI của commit tích hợp cần xem trạng thái GitHub thực tế. Không dùng CI của commit trước để đại diện commit mới.
- Review độc lập cuối có disposition **ship**, không còn lỗi cần sửa trong phạm vi source và 25 ảnh bắt buộc. Vòng đầu yêu cầu chụp lại ảnh kết quả còn dialog/backdrop; ảnh kết quả và hai ảnh login ở phiên khách đã được chụp lại, rồi thực hiện full review mới. Người rà soát đọc nguồn MVC/views/config/tests và các kết quả thực thi có sẵn; không tự chạy lại runtime, test, IIS hoặc thiết bị thật. Đối chiếu tài liệu giữ nguyên hệ token/nhận diện và ghi đúng giới hạn. CI của commit cuối được xác nhận riêng trên GitHub trước merge.

## Điều kiện tích hợp

Đưa mã lên nhánh PR, xác nhận CI của đúng commit trên MySQL 8.0 và MariaDB 10.4, giải quyết lỗi cần sửa từ review, rồi chuyển PR khỏi Draft và merge với SHA đầu nhánh đã kiểm tra. Không bỏ qua kiểm tra, ép merge xung đột hoặc tự triển khai vào máy chủ đang vận hành.

Các mục chưa triển khai trong ROADMAP.md tiếp tục giữ đúng trạng thái. Chưa nghiệm thu Windows/IIS; `web.config` mới được kiểm XML tĩnh. Merge mã không đồng nghĩa đã triển khai production, kiểm tải lớn, thiết bị Safari/iOS/Android thật, khôi phục backup, xử lý xung đột nhiều tab hay đối chiếu/đồng bộ Figma.

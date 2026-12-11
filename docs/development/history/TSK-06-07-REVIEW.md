> Bản ghi kỹ thuật được lưu để tra cứu lịch sử triển khai và kiểm thử. Nội dung phản ánh thời điểm ghi nhận, không phải mô tả hay cam kết tính năng hiện tại của sản phẩm. Xem [Vizo](../../../PRODUCT.md) và [tài liệu kỹ thuật hiện hành](../../README.md).

# TSK-05–07 — luồng vào thi và sảnh giáo viên

Vòng triển khai ngày 10/12/2026 trên Draft PR #6. Người dùng yêu cầu ưu tiên Đăng nhập, Đăng ký, Phòng chờ và hoàn thiện TSK-05–07. Giữ router `#/`, PHP MVC/PDO, Bootstrap, Vanilla JS, Chart.js, DataTables và OpenAPI 0.2.0.

## Phạm vi đã triển khai

| Task | Kết quả |
| --- | --- |
| TSK-05 — Phòng thi | Giữ bố cục hai cột, renderer công thức/ảnh, lưu bài và nộp bài đã có. Thêm nút đến câu chưa trả lời; số câu còn thiếu cập nhật khi chọn đáp án. Chuyển câu đưa focus về tiêu đề câu hỏi. |
| TSK-06 — Đăng nhập | Bố cục xanh Đông Sơn / biểu mẫu, autocomplete, nhãn gắn với input, hiện/ẩn mật khẩu, Caps Lock, lỗi tại trường và lỗi máy chủ, trạng thái gửi. Quay lại đúng phòng/lượt khi đăng nhập từ liên kết được bảo vệ. |
| TSK-06 — Đăng ký | Chọn Học sinh/Giáo viên bằng radio, hướng dẫn theo vai trò, xác nhận mật khẩu tại trình duyệt, giới hạn mật khẩu tương thích giới hạn byte của Bcrypt. Chỉ gửi các field API hiện có; không gửi mật khẩu xác nhận. Đăng ký thành công mở sảnh phù hợp. |
| TSK-06 — Phòng chờ | Tên đề/lớp/phiên bản/mã phòng, thời lượng, số câu, lịch GMT+7, một lượt mỗi lần giao, cách lưu và deadline. Khu vực xác nhận hiển thị đúng tài khoản. Phân biệt chưa mở, đang mở, đã đóng, tiếp tục, đã dùng lượt, bị khóa. |
| TSK-07 — Dashboard | Giữ bảng bài giao và lớp học. Thêm tiến trình có nhãn, sao chép mã phòng, lọc phổ điểm theo đúng lần giao, bảng số liệu đọc được bằng bàn phím. Mobile có danh sách bài giao thay bảng rộng. |
| Quy tắc lượt thi | Một lượt/học sinh/lần giao; lặp yêu cầu start trả lượt đã có. Lượt hết hạn được chấm trong transaction và trả kết quả; lượt đã nộp/bị khóa không sinh lượt mới hay trừ credit. Giao lại cùng đề tạo cơ hội làm mới trong lần giao mới. |

## Quyết định trải nghiệm

- Giữ Inter, Playfair, token sáng/tối và ảnh Đông Sơn có sẵn. Không thêm font, ảnh, nhà cung cấp đăng nhập hoặc thư viện mới.
- Màn hình đăng nhập/đăng ký giữ vùng nhận diện bên trái và biểu mẫu 430px bên phải. Màn hình nhỏ xếp dọc với phần giới thiệu ngắn. Không dùng modal cho nhập tài khoản.
- Phòng chờ chỉ nạp nội dung/công thức của bài thi khi người dùng thực sự bắt đầu hoặc mở lượt. Nếu tài nguyên bài thi tải lỗi, chưa tạo lượt và chưa trừ credit.
- Phòng chờ kiểm tra máy chủ khi chạm mốc mở/đóng/hạn lượt và định kỳ khoảng 30 giây khi trang đang hiển thị. Không tự bắt đầu bài, không tự tính kết quả bằng đồng hồ thiết bị. Nút kiểm tra thủ công cho phép cập nhật ngay. Khi trạng thái thay đổi, giữ xác nhận đã đọc nếu còn phù hợp.
- Lượt đang làm có liên kết tiếp tục ngay; không bắt xác nhận lại hay tạo một lượt mới. Lượt đã dùng chỉ dẫn tới bài làm. Nếu phòng sắp đóng, nêu rõ thời gian tối đa còn lại ngắn hơn thời lượng đề.
- Thông báo lỗi máy chủ có vùng đọc tự động và focus để tìm được lỗi. Chặn gửi biểu mẫu/bắt đầu lặp trong lúc chờ. Nhập lại mật khẩu chỉ xử lý ở trình duyệt, không ghi log/lưu storage.
- Mục quên mật khẩu nêu đúng khả năng hiện tại: liên hệ giáo viên/quản trị viên; chưa có gửi email khôi phục. Không đưa vào giao diện nút OAuth hoặc tùy chọn ghi nhớ đăng nhập không hoạt động.

## Dữ liệu và tính nhất quán

`ui/entry.js` chỉ trình bày; `app.js` vẫn điều phối API, phiên, thời gian và trạng thái. `ui/reporting.js` tính năm khoảng từ các lượt thực tế của lần giao được chọn: 0–<2, 2–<4, 4–<6, 6–<8, 8–10. Chỉ lượt submitted có điểm vào histogram. Lượt chưa có điểm được báo riêng; lịch sử không rõ lớp chỉ thuộc tổng lịch sử, không bị đoán lần giao.

Mặc định dashboard dùng thống kê SQL máy chủ. Bộ lọc lần giao dùng danh sách lượt thật đã trả trong overview; không gọi đó là phân trang server hoặc giải pháp dữ liệu lớn. Khi chọn một lần giao, cả biểu đồ, số lượt và bảng số liệu thay đổi cùng nhau. Hoàn thành lớp vẫn là số thành viên hiện tại đã nộp ít nhất một lần, không phải số lượt chia số học sinh.

`Assessment::start` khóa tài khoản và lần giao trước khi tìm lượt cũ; cả trường hợp chưa có hàng đều được tuần tự hóa. Chỉ đường tạo lượt mới đi đến bước kiểm credit và trừ một credit. Không thêm migration, không xóa/ghép lịch sử nhiều lượt có trước, không tự thêm unique key có thể phá dữ liệu cũ. Đây là quy tắc trong dịch vụ start hiện có, không phải ràng buộc UNIQUE ngăn người có quyền ghi SQL trực tiếp.

## Checklist nghiệm thu

1. Mở `#/login/student` và `#/register/teacher`; gửi trống, email sai, sai mật khẩu và mật khẩu xác nhận không khớp. Kiểm tra lỗi/focus, hiện/ẩn và chuyển vai trò. Tài khoản seed dùng mật khẩu `password`; mật khẩu đăng ký mới cần tối thiểu 12 ký tự và tối đa 72 byte.
2. Mở link `#/wait/{id}` khi chưa đăng nhập. Đăng nhập học sinh có quyền lớp: trở lại đúng phòng. Sai quyền lớp vẫn do API từ chối.
3. Kiểm tra phòng chưa mở, đang mở, đã đóng, gần đóng. Chờ qua mốc mở: nút chỉ mở sau phản hồi máy chủ. Rời tab rồi quay lại hoặc bấm kiểm tra để cập nhật.
4. Bấm bắt đầu khi chưa xác nhận: focus về checkbox. Xác nhận và bắt đầu: đồng hồ bắt đầu theo deadline máy chủ. Tải lỗi giao diện bài thi không được trừ credit.
5. Chọn đáp án, chờ máy chủ xác nhận lưu; bấm đến câu chưa trả lời. Quay lại phòng: thấy Tiếp tục. Nộp bài rồi quay lại: chỉ Xem bài làm. Gửi start lần nữa không đổi ID/credit.
6. Giáo viên giao lại cùng đề: có mã phòng mới và học sinh có lượt mới. Dashboard lọc từng mã phòng phải không lẫn bài từ lần giao khác hoặc lịch sử chưa rõ lớp.
7. Mở bảng số liệu dưới biểu đồ, so tổng các khoảng với lượt có điểm. Kiểm tra bảng kết quả DataTables và các nhãn tiếng Việt.
8. Kiểm tra 360/390/768/1280px; theme sáng/tối, chữ lớn, giảm chuyển động và bàn phím. Toàn trang không cuộn ngang; vùng cuộn bảng/công thức vẫn có chủ đích.

## Bằng chứng và giới hạn

- `docs/test-results.json`: 45 kiểm tra API và 71 phản hồi thực tế khớp OpenAPI 0.2.0, PHP 8.4 / MariaDB 11.8. 13 kiểm tra migration đạt. 26 unit tests đạt: autosave, rich content, biên giờ phòng và histogram, gồm điểm biên 0/2/4/6/8/10 và dữ liệu lịch sử ngoài thang điểm.
- `docs/ui-test-results.json`: Chromium 131 headless đạt 15 kiểm tra luồng giao diện, gồm đăng ký thật, lỗi xác thực thật, xác nhận trước thi, phòng tự cập nhật khi mở, lưu đáp án, tiếp tục/xem kết quả, chart/bảng số liệu và deep link. Kiểm tra báo cáo Login/Register/Waiting/Dashboard không tràn ngang ở 360/390/768/1280px; kiểm thêm dark + chữ lớn + giảm chuyển động. Đây là viewport giả lập trên desktop, chưa phải thiết bị thật.
- Rà soát độc lập tại `.impeccable/review/finish-review-tsk06-07.md` có disposition `ship`. Vòng đầu so nguồn và 17 ảnh Chromium, phát hiện một lỗi cần sửa: độ tương phản placeholder trong biểu mẫu tối. CSS cuối dùng `var(--muted)` với `opacity:1`; vòng chốt mở lại `register-dark-large.png` và `login-dark-large.png` 390px, xác nhận lỗi đó đã xử lý. Vòng chốt chỉ rà hai ảnh bị ảnh hưởng và CSS liên quan, không phải một lần rà mới toàn bộ màn hình. 15 kiểm tra UI được đọc từ kết quả đã chạy, không được người rà soát chạy lại độc lập.
- Đối chiếu tài liệu tại `.impeccable/review/documentation-tsk06-07.md` kiểm nguồn và sáu ảnh đã có, giữ nguyên `DESIGN.md` và `.impeccable/design.json`. Phần này không bổ sung một vòng kiểm thử trình duyệt hay xác nhận tương đương Figma.
- Chưa xác nhận XAMPP Windows, Safari/iOS/Android thật, tải lớn, khôi phục backup hoặc đồng bộ Figma. Các giới hạn M3/M4/M5 trong ROADMAP.md tiếp tục áp dụng. Không có upload ảnh, gửi email khôi phục mật khẩu, xử lý xung đột nhiều tab hoặc phân trang kết quả ở máy chủ trong vòng này.

> Bản ghi kỹ thuật được lưu để tra cứu lịch sử triển khai và kiểm thử. Nội dung phản ánh thời điểm ghi nhận, không phải mô tả hay cam kết tính năng hiện tại của sản phẩm. Xem [Vizo](../../../PRODUCT.md) và [tài liệu kỹ thuật hiện hành](../../README.md).

# TSK-05 — Phòng thi hai cột, công thức và ảnh nội bộ

Bản triển khai trong Draft PR #6 theo phê duyệt ngày 09/12/2026. Dùng router `#/`, PHP MVC/PDO và OpenAPI **0.2.0** hiện tại. Không thêm endpoint, migration, field JSON hoặc thay đổi cách máy chủ chấm điểm. Tài liệu này là checklist để chủ sản phẩm nghiệm thu TSK-05; không xác nhận toàn bộ dự án đã sẵn sàng production.

## 1. Những phần có thể kiểm duyệt

| Mục | Hành vi và mục đích | Cách kiểm tra |
| --- | --- | --- |
| Khung phòng thi | Desktop: nội dung bên trái, tiến trình 300px bên phải. Mobile: thời gian/đếm câu/trạng thái lưu đứng trước nội dung; bảng câu hỏi ở dưới | Mở `#/attempt/{id}` ở 360/390/768/1280px; bật chữ lớn và theme tối |
| Nội dung đề | Một renderer dùng chung cho câu hỏi, bốn phương án và xem lại. Giữ ID câu/phương án và snapshot phiên bản | Chọn đáp án, đổi câu, tải lại; kiểm tra lựa chọn vẫn đúng |
| Công thức | Inline `\(…\)`, block `\[…\]`, MathML và HTML từ KaTeX local. Công thức dài có vùng cuộn bàn phím; lỗi hiện nguồn đã escape | Thử phân số, căn, công thức dài và lệnh sai; phần còn lại của đề phải đọc được |
| Ảnh | PNG/JPEG/WebP nội bộ có mô tả; co theo nội dung, phóng to bằng SweetAlert2 | Phóng ảnh trong phương án: không được chọn radio. Đóng bằng Escape; focus trở về nút mở |
| Ảnh lỗi | Hiện mô tả và hướng dẫn thử tải lại; nút zoom chưa dùng được khi ảnh chưa tải/lỗi | Dùng tên file không tồn tại; câu hỏi và điều hướng phải còn hoạt động |
| Bảng câu hỏi | Nhãn “đã trả lời/chưa trả lời”, câu hiện tại có viền riêng, đếm câu và thanh tiến trình cập nhật | Chọn phương án bằng chuột/bàn phím, chuyển câu qua số và trước/sau |
| Lưu đáp án | Phân biệt đã lưu máy chủ, đang lưu, chờ đồng bộ, mất mạng/lưu tạm và lỗi. Không lặp thông báo trên mỗi nhịp đồng hồ | Thử mất mạng rồi nối lại trước hạn, kiểm tra trạng thái máy chủ |
| Nộp bài | Hộp xác nhận ghi số câu đã/chưa trả lời; xác nhận sẽ khóa chỉnh sửa và giữ yêu cầu nộp. Chặn nộp lặp | Hủy xác nhận vẫn làm tiếp; xác nhận thì chờ máy chủ. Lỗi có nút thử lại, không báo thành công giả |
| Thời gian | Theo `server_now/deadline_at`, không dừng khi rời trang. Thông báo ngưỡng 5 phút/1 phút tối đa một lần mỗi ngưỡng trong phiên trang | Hết giờ khóa nhập và chờ máy chủ kết thúc; không tự tính điểm tại trình duyệt |
| Xem lại | Chỉ render lời giải/khóa đáp án khi `status=submitted` và `review_available=true` | Xem lượt đang làm, bị khóa và lịch sử chưa đủ dữ liệu: không được hiện khóa đáp án |
| Toàn website | Header, footer/copyright, nền sáng/tối/chữ lớn và giảm chuyển động dùng chung | Chuyển giữa phòng chờ, thi, kết quả và sảnh |

## 2. Quy ước nội dung cho giáo viên/nhóm dữ liệu

Các trường `content` và nội dung phương án vẫn là string API hiện tại. Ví dụ:

```text
Cho tam giác vuông ABC. Tính \(AC\).

![Tam giác ABC vuông tại B, AB bằng 3, BC bằng 4](/assets/images/exams/triangle-3-4-5.png)

\[AC^2 = AB^2 + BC^2\]
```

- Ảnh bắt buộc có mô tả giúp hiểu nội dung. Tên thư mục/file dùng chữ ASCII, số, `_`, `-`; chỉ nhận namespace `/assets/images/exams/`. App cài dưới thư mục con tự thêm `APP_BASE_PATH`.
- Không nhận URL ảnh ngoài website, data URL, SVG, query/fragment, encoding `%`, đường dẫn lùi `..` hoặc HTML tùy ý. Nội dung link chỉ hiển thị chữ, không mở trang ngoài trong khi thi.
- Hỗ trợ xuống dòng, danh sách cơ bản, chữ đậm và code. Nội dung thuần chữ cũ giữ dấu tiếng Việt, xuống dòng và ký hiệu như `user_name`, `<`, `>`.
- Chữ tiếng Việt nên đặt ngoài công thức; các lệnh/ký tự KaTeX không hỗ trợ sẽ hiện nguồn, không suy diễn công thức khác.
- Với đề được nhập bằng JSON, dấu backslash phải escape theo JSON, ví dụ `"\\(x^2\\)"`. Nhập vào textarea dùng một backslash như ví dụ trên.
- Nội dung cũ dài hơn 20.000 ký tự vẫn hiện đủ dạng chữ; không âm thầm cắt đề. Backend vẫn áp dụng giới hạn chuỗi hiện có khi tạo đề. Công thức trên 4.000 ký tự hoặc vượt giới hạn xử lý hiện nguồn thay vì làm treo toàn câu.
- Ảnh mẫu tam giác là minh họa do dự án tạo, không phải ngân hàng đề đã được thẩm định. Các đề QA/ảnh chụp được đánh dấu dữ liệu giả lập.

**Bước này chưa có upload ảnh.** Nhóm quản lý tài nguyên đặt file trong repository; giáo viên dùng đường dẫn được cung cấp. Upload cần một hợp đồng riêng về quyền, kiểm tra file và lưu trữ trước khi thực hiện.

### Tái tạo demo trên bản chạy của bạn

1. Khởi động repository theo README, đăng nhập giáo viên và tạo một lớp minh họa. Đăng nhập học sinh ở phiên riêng rồi tham gia bằng mã lớp.
2. Giáo viên mở **Đề thi → Tạo đề thi**. Dán ví dụ trên vào nội dung, nhập bốn phương án như `\(AC=5\)`, `\(AC=7\)`, `\(AC=\sqrt{7}\)`, `\(AC=12\)` và chọn A là đáp án đúng. Lưu/xuất bản rồi giao cho lớp với thời gian đang mở.
3. Học sinh mở bài được giao → Phòng chờ → đọc điều kiện → bắt đầu. Phóng ảnh, chọn, đổi câu, tải lại và nộp. Tạo lượt mới vẫn dùng credit theo nghiệp vụ hiện tại.
4. Nếu kiểm thử qua API, file [tsk05-rich-exam.json](../../examples/tsk05-rich-exam.json) là body hợp lệ của `POST /api/exams` cho phiên giáo viên có CSRF hiện tại. Đây không phải chức năng import JSON của giao diện; không chép khóa đáp án vào phần dữ liệu gửi cho học sinh.

Demo này chỉ thêm lớp/đề/lần giao mới; không yêu cầu reset database hoặc sửa snapshot đã xuất bản. Trình soạn đề hiện dùng textarea/input đã có; thanh công cụ chèn công thức/ảnh và preview khi soạn có thể đề xuất riêng sau khi duyệt phạm vi.

## 3. Cấu trúc và luồng dữ liệu

| File/nhóm | Trách nhiệm |
| --- | --- |
| `app/Views/layouts/app.php` | HTML5 chung, revision tài nguyên |
| `public/assets/app.js` | Router, API/session, thời gian máy chủ, trạng thái nộp và nối các thành phần |
| `public/assets/ui/exam.js` | Hàm trình bày phòng thi/xem lại; không fetch hoặc tự chấm |
| `public/assets/ui/rich-content.js` | Kiểm tra đường dẫn, render nội dung, math fallback và trạng thái ảnh |
| `public/assets/exam.css` | Rule phòng thi tách từ app.css, giữ thứ tự responsive và token cũ |
| `public/assets/autosave.js` | Hàng đợi/lưu tạm đáp án hiện có; giao thức được giữ |
| `app/Controllers`, `app/Models`, SQL | Nguồn quyền, snapshot, thời hạn, lưu và chấm; TSK-05 không đổi nghiệp vụ |
| `scripts/vendor.mjs`, `package-lock.json` | Đóng gói dependency local có khóa phiên bản; không cần CDN lúc chạy |
| `tests/rich-content.test.mjs` | Kiểm thử nội dung nguy hiểm, lỗi, tương thích, quyền xem lại, cảnh báo và font local |

Luồng: API trả snapshot → UI render → học sinh chọn ID phương án → autosave gửi ID về API → máy chủ xác nhận lưu → xác nhận nộp → API kết thúc/chấm → UI hiển thị kết quả được máy chủ cho phép. Phần xem lại sử dụng cùng renderer nên định dạng không thay đổi giữa trước và sau nộp.

KaTeX 0.19.1, markdown-it 15.0.3 được bundle bằng esbuild 0.28.2; chỉ phục vụ nội bộ. CSS, JS toán và font WOFF2 được commit. Bundle/CSS nạp khi vào phòng chờ hoặc bài làm, hoàn tất trước khi tạo lượt mới để tránh trừ credit khi tài nguyên chưa tải được. Node/esbuild phục vụ quá trình build/kiểm thử; máy chạy PHP không cần chạy npm để đọc các file đã commit.

## 4. Kiểm thử và bằng chứng

- `npm test`: 20 ca (15 nội dung/giao diện thuần + 5 lưu đáp án).
- Integration cục bộ: 42 kiểm tra API; 65 phản hồi khớp OpenAPI; 13 kiểm tra migration, chỉ reset DB dành riêng cho kiểm thử.
- Trình duyệt Chrome cục bộ: chọn bằng Space; lưu/tải lại giữ đúng ID đáp án; zoom ảnh trong phương án không chọn radio, Escape/đóng trả focus; malformed math/ảnh 404 có fallback; công thức dài cuộn riêng; 360/390/768/1280px không tràn ngang; theme tối, chữ 18px và giảm chuyển động; hủy nộp vẫn sửa được, nộp 2/6 câu hiển thị đúng số chưa trả lời và chỉ chuyển kết quả sau phản hồi máy chủ (điểm minh họa 1,67/10).
- Ảnh chụp: [desktop](../../review/tsk05-exam-desktop.jpg), [mobile 360px](../../review/tsk05-exam-mobile.jpg), [tối/chữ lớn](../../review/tsk05-exam-dark-large.jpg), [kết quả](../../review/tsk05-result.jpg). Mobile được kiểm tra bằng iframe có chiều rộng CSS xác định trong Chrome, không phải thiết bị thật. Ảnh kết quả có phần nền QA hẹp bên phải, ngoài sản phẩm.
- Mất mạng/khôi phục và hết hạn được kiểm chứng bởi unit/integration hiện có; chưa mô phỏng mất mạng trực tiếp trong vòng browser này. Chưa kiểm thử tải cao hay xung đột nhiều tab/thiết bị.
- Rà soát hoàn thiện độc lập: **disposition: ship**, không có material fix trong phần TSK-05 được lấy mẫu; dựa trên bốn ảnh chụp và source, không chạy detector tự động. Chưa kiểm chứng toàn bộ route/backend trong vòng rà soát thị giác này.
- Đối chiếu hệ thống thiết kế: giữ nguyên DESIGN.md và sidecar; token, typography, chiều rộng sidebar và thứ tự mobile khớp hệ thống đã duyệt. Tài liệu component mới nằm trong FRONTEND.md và hướng dẫn này.
- CI của commit cuối: xem Checks trong Draft PR #6. Kết quả cục bộ ở trên được chạy trên nhánh dựa `c5a8077` cùng thay đổi TSK-05; `docs/test-results.json` là báo cáo lịch sử riêng, không dùng timestamp cũ để đại diện vòng này.

## 5. Phần cần quyết định ở vòng tiếp theo

1. Duyệt trải nghiệm TSK-05 từ ảnh chụp và chạy repository. Các chỉnh sửa về bố cục/nội dung có thể phản hồi theo số mục trong bảng trên.
2. TSK-06 tiếp tục OpenAPI 0.2.0, cần kế hoạch chi tiết cho biểu mẫu và trạng thái phòng chờ trước vòng code mới.
3. TSK-07 giữ yêu cầu đã chốt: **mỗi học sinh tối đa một lượt cho mỗi lần giao**. Giao lại cùng đề tạo lần giao mới. Quy tắc này cần đồng bộ backend/constraint/report theo kế hoạch riêng; TSK-05 chưa áp dụng giới hạn đó.
4. TSK-13 còn xử lý xung đột nhiều tab/thiết bị và đồng bộ theo revision. Không coi lưu tạm hiện tại là đã hoàn tất toàn bộ TSK-13.
5. Apache/XAMPP Windows, thiết bị thật, tải lớn, upload, email/khôi phục mật khẩu và đồng bộ bản Figma cuối chưa được xác nhận trong vòng này. PR giữ Draft, chưa merge/deploy production.

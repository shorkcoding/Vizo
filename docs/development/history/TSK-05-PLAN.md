> Bản ghi kỹ thuật được lưu để tra cứu lịch sử triển khai và kiểm thử. Nội dung phản ánh thời điểm ghi nhận, không phải mô tả hay cam kết tính năng hiện tại của sản phẩm. Xem [Vizo](../../../PRODUCT.md) và [tài liệu kỹ thuật hiện hành](../../README.md).

# TSK-05 — phương án đã duyệt, triển khai trong Draft PR #6

Tiếp tục Draft PR #6, router `#/` và nhận diện Vizo. Mục tiêu là phòng thi hai cột dễ thao tác, hỗ trợ chữ/công thức/hình ảnh trong câu hỏi và phương án, vẫn dùng đúng dữ liệu lượt thi và thời hạn máy chủ.

## File dự kiến

| File | Thay đổi được đề xuất |
| --- | --- |
| `public/assets/ui/exam.js` — mới | Trình bày câu hỏi/phương án, navigator, tiến trình, nút nộp và vùng trạng thái |
| `public/assets/ui/rich-content.js` — mới | Một renderer dùng chung cho câu hỏi, phương án và xem lại; công thức và ảnh có kiểm tra nguồn |
| `public/assets/exam.css` — mới | Tách các rule phòng thi hiện có, giữ cascade, bổ sung công thức/ảnh/zoom và responsive |
| `public/assets/app.js` | Kết nối renderer với dữ liệu hiện tại; giữ session/API/time/autosave làm nguồn trạng thái |
| `app/Views/layouts/app.php`, `scripts/vendor.mjs`, `package.json`, `package-lock.json` | Đăng ký/copy tài nguyên local và khóa phiên bản thư viện sau phê duyệt |
| `docs/FRONTEND.md`, `docs/ASSET_PROVENANCE.md`, tài liệu giấy phép | Quy ước nội dung, nguồn ảnh/font toán học và cách mở rộng |
| `tests/rich-content.test.mjs` — mới | Các ca an toàn đầu vào, công thức lỗi, URL ảnh bị cấm và nội dung cũ; không chỉ kiểm cấu trúc HTML giống code |

## Trải nghiệm đề xuất

1. Desktop giữ câu hỏi bên trái và bảng câu hỏi bên phải; mobile ưu tiên thời gian, tiến trình, trạng thái lưu rồi đến câu hỏi. Các trạng thái hiện tại/đã trả lời/chưa trả lời có nhãn rõ.
2. Giữ một đáp án đúng trong bốn phương án A–D theo schema hiện tại. Câu hỏi và phương án được hỗ trợ công thức inline/block, ảnh nội bộ, xuống dòng và danh sách cơ bản.
3. KaTeX và markdown-it phục vụ local; nạp tài nguyên khi vào luồng bài thi/xem lại. Chốt phiên bản cụ thể và giấy phép trong commit triển khai, không dùng URL CDN phiên bản thả nổi.
4. Renderer tắt HTML thô; KaTeX dùng `trust:false`, giới hạn kích thước/mở rộng macro và không dùng macro chia sẻ giữa các câu. Công thức dài có vùng cuộn riêng; lỗi công thức hiển thị nguồn và thông báo phù hợp, không làm mất phần còn lại của bài.
5. Ảnh co theo vùng nội dung, có alt và xử lý ảnh lỗi. Nút phóng to dùng SweetAlert2, đóng được bằng bàn phím và không vô tình chọn đáp án khi ảnh nằm trong phương án.
6. Bấm nộp hiển thị số câu đã trả lời/chưa trả lời và xác nhận rõ. Chặn thao tác nộp lặp khi đang gửi; chỉ báo thành công khi máy chủ xác nhận. Cảnh báo thời gian có giới hạn số lần thông báo.
7. Đồng hồ vẫn dựa `server_now/deadline_at`. Giữ quy tắc tiếp tục làm khi mất mạng, báo đúng lưu tạm/chưa đồng bộ, chỉ nhận đáp án đến máy chủ trước hạn. Không tự coi TSK-13/xử lý nhiều tab đã hoàn thành.

## Hợp đồng nội dung và giới hạn cần duyệt

Đề xuất giữ OpenAPI 0.2.0 bằng cách dùng cú pháp công thức/ảnh có tài liệu ngay trong các trường string `content/options` hiện có. Ví dụ công thức `\(x^2 + 1\)` và ảnh Markdown `![Mô tả hình](/assets/images/exams/example.png)`. Chuỗi chữ cũ tiếp tục hiển thị được; không thêm field ngoài schema hoặc nhúng HTML tùy ý.

Ảnh ở bước này dùng URL tài nguyên nội bộ đã được quản lý, có kiểm tra đường dẫn, loại ảnh và alt. Nguồn ảnh cần được giáo viên/nhóm dự án cung cấp. **Tải ảnh trực tiếp từ máy giáo viên chưa có endpoint trong OpenAPI 0.2.0**; nếu cần upload ngay, phải duyệt một phần phối hợp Dev 2 về API, lưu trữ, quyền và kiểm tra file trước khi triển khai phần đó. Không gắn nhãn API cũ cho một hợp đồng đã thay đổi.

## Nghiệm thu

- Câu thuần chữ, công thức inline/block, công thức lỗi/dài, ảnh tải được/lỗi, dấu tiếng Việt và nội dung dài đều có cách hiển thị rõ.
- Không thực thi HTML/script từ nội dung; URL ảnh ngoài phạm vi cho phép bị từ chối. Renderer không làm lộ khóa đáp án trước khi nộp.
- Chọn phương án, đổi câu, tải lại, lưu tạm và nộp giữ đúng ID/lượt thi/phiên bản; phóng ảnh không thay đổi lựa chọn.
- Kiểm tra desktop/mobile, sáng/tối, chữ lớn, bàn phím và các dialog; đối chiếu API/CI hiện có.

Tham khảo đã đọc: [KaTeX options](https://katex.org/docs/options), [markdown-it safety](https://github.com/markdown-it/markdown-it/blob/master/docs/safety.md). Người dùng đã duyệt ảnh nội bộ theo API hiện tại ngày 09/12/2026. Chi tiết triển khai và nghiệm thu: [TSK-05-REVIEW.md](TSK-05-REVIEW.md).

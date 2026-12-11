# Kiểm thử Vizo

Kiểm thử cần xác nhận người tổ chức giao đúng bài cho đúng lớp, người học làm và nộp được trong thời hạn, kết quả được lưu chính xác và quyền truy cập được tôn trọng.

## Các nhóm kiểm tra

- Kiểm tra đăng ký, đăng nhập, phiên và quyền truy cập dữ liệu.
- Kiểm tra tạo lớp, soạn đề, giao bài và một lượt làm cho mỗi người học trong một lần giao.
- Kiểm tra việc lưu câu trả lời, thời hạn nộp bài, cách chấm điểm và nội dung xem lại.
- Kiểm tra kết quả của từng lần giao, thống kê điểm và dữ liệu lịch sử.
- Kiểm tra nâng cấp cơ sở dữ liệu không làm mất dữ liệu đang có.
- Kiểm tra lỗi mạng, thông báo khôi phục và cách sử dụng trên các kích thước màn hình.

## Chạy kiểm tra tự động

Các lệnh chạy từ thư mục gốc repository. Xem [hướng dẫn cài đặt](INSTALLATION.md) để chuẩn bị môi trường.

```bash
npm ci
npm test
python -m pip install -r tests/requirements.txt
python database/migrate.py --check-snapshot
python tests/validate_contract.py
```

Kiểm thử tích hợp cần database thử riêng và các biến môi trường theo [hướng dẫn vận hành](INSTALLATION.md). Lệnh dưới đây đặt lại dữ liệu thử; không dùng cấu hình database vận hành:

```bash
node scripts/test-integration.mjs --reset-test-database
```

## Đọc kết quả

[Định nghĩa CI](../.github/workflows/verify.yml) mô tả các kiểm tra khi thay đổi mã. Trạng thái của lần chạy trên GitHub là nguồn xác nhận kết quả CI; chỉ có tệp cấu hình không đồng nghĩa kiểm tra đã đạt.

`test-results.json` và `ui-test-results.json` lưu kết quả đã chạy cùng thời điểm ghi nhận. Các con số này là bằng chứng cho phạm vi tương ứng, không phải chứng nhận mọi môi trường hoặc mọi tình huống sử dụng.

Trước khi tổ chức kiểm tra thực tế, cần nghiệm thu trên máy chủ, trình duyệt và quy mô sử dụng dự kiến. Các báo cáo cũ được giữ trong [hồ sơ phát triển](development/README.md) để tra cứu, không dùng thay kết quả kiểm tra của bản đang triển khai.

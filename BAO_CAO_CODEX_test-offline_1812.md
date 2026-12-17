# Báo cáo kiểm thử và chế độ offline

## Việc đã làm

- Tách quy tắc học và thi từ `src/app.html` sang `src/rules.js`. Trình duyệt và bộ kiểm thử dùng chung mã. Bản build vẫn nhúng mã, 600 câu hỏi, ảnh và mẹo vào `index.html`, nên vẫn mở trực tiếp được bằng tệp.
- Thêm 10 ca `node:test` cho lịch Leitner 1, 3, 7, 14 ngày, đưa câu sai về hộp 1, quota ổn định trong ngày và chia đến ngày thi khi tới mốc học xong, chuỗi đúng của từng câu trong 60 câu điểm liệt, cơ cấu đề 30 câu và điều kiện trượt. Bộ chấm được kiểm ở 26 và 27 câu đúng, cũng như trường hợp sai hoặc bỏ trống câu điểm liệt dù đúng 29 câu.
- Thêm manifest, biểu tượng PNG và service worker với đường dẫn tương đối để dùng được ở thư mục con trên GitHub Pages. Lần mở online đầu tiên, service worker lưu trang, manifest và biểu tượng. Khi tải lại app, trình duyệt ưu tiên trang mới từ mạng và dùng bản lưu nếu mất kết nối. Giao diện và dữ liệu trong `data/` giữ nguyên. Không thêm dependency.

## Bug tìm thấy

- **Chuỗi câu điểm liệt có thể phản ánh tiến độ cũ.** App chỉ cập nhật chuỗi đúng ở chế độ Điểm liệt. Ví dụ, sau khi đạt 3 lần đúng ở chế độ đó, trả lời sai cùng câu trong Ôn tối nay, Học theo chương hoặc Thi thử sẽ đưa câu về hộp 1, nhưng app vẫn tính câu đó vào số đã qua trong mục Điểm liệt. Giữ nguyên hành vi hiện tại vì việc đổi cách tính sẽ ảnh hưởng đến tiến độ người dùng.
- **Đồng hồ thi thử dừng nếu hủy xác nhận thoát.** Nút Quay lại gọi `clearTimer()` trước khi hỏi xác nhận. Chọn hủy giữ nguyên màn hình thi nhưng thời gian không chạy tiếp. Giữ nguyên hành vi hiện tại.

## Kết quả kiểm tra

- `node scripts/build.js` thành công.
- `node --test` trên Node.js v26.15.0 đạt 10/10.
- `node scripts/verify.js` trả mã 0. Khớp 600/600 đáp án, đủ ảnh, có 60 câu điểm liệt, 16 mẹo với 48 lượt tham chiếu câu và 0 sai.
- Chrome headless mô phỏng màn hình điện thoại 412 × 900. Mở online ở đường dẫn thư mục con trên localhost, xác nhận manifest hợp lệ và service worker kiểm soát trang, rồi tắt máy chủ. Mở lại được cả URL gốc của app và `index.html`, có đủ 600 câu, mở được đề thi thử 30 câu và tải được ảnh trong đề. Tiến độ trả lời trước khi tắt máy chủ vẫn còn. Mở tệp `index.html` bằng `file://` cũng thành công.
- `git diff --check main` đạt. `git diff --name-only main -- data` không trả về tệp nào.

## Điều chưa kiểm

- Cài app lên màn hình chính và mở ở chế độ máy bay trên Android hoặc iOS thật.
- Triển khai trên GitHub Pages, cập nhật qua nhiều phiên bản service worker và hành vi khi hệ điều hành dọn bộ nhớ cache.

## Nhánh và commit

Hai phần được commit riêng bằng tiếng Việt trên nhánh `codex/test-offline`, tạo từ `main` tại `b25ba49`. Sandbox chỉ cho đọc `.git` của checkout gốc và yêu cầu cấp quyền không khởi tạo được, nên nhánh và báo cáo nằm trong bản clone cục bộ. Không push, không merge vào `main`.

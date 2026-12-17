# Đậu lý thuyết lái xe B — mỗi tối 10 câu 🚗

Ôn 600 câu lý thuyết lái xe hạng B, mỗi tối một ít, học xong trước ngày thi.

Bạn nhập ngày muốn học xong. App tự chia: tối nay học bao nhiêu câu mới, ôn lại câu nào. Bạn chỉ cần mở app và làm.

👉 **Mở app:** https://hoangtran-17.github.io/dau-ly-thuyet-lai-xe-b/

![Trang chính](screenshots/shot4_quota.png)

## App giúp bạn nhớ bằng 3 cách

1. **Chia nhỏ theo ngày thi.** Còn 60 ngày tới mốc thì mỗi tối 10 câu mới. Học trễ vài hôm thì app tự tăng số câu, không cần bạn tính lại.
2. **Ôn đúng lúc sắp quên (hộp Leitner).** Câu làm đúng được hẹn ôn lại sau 1, 3, 7, rồi 14 ngày. Câu làm sai quay về hộp 1 và gặp lại ngay tối đó.
3. **60 câu điểm liệt phải đúng 3 lần liền.** Sai 1 câu điểm liệt là trượt cả bài thi. Vì vậy mỗi câu điểm liệt chỉ được tính là thuộc khi bạn trả lời đúng 3 lần liên tiếp.

## Cho vui hơn

- Chuỗi ngày học liên tục (tính khi học ≥10 câu/ngày).
- Huy hiệu khi xong 1 chương, xong 60 câu điểm liệt, đậu thi thử.
- Biểu đồ 7 ngày gần nhất.
- 16 mẹo nhớ nhanh. Mỗi mẹo đã được kiểm bằng script trên đáp án đúng.

## Thi thử giống thi thật

- 30 câu, 20 phút, theo cơ cấu đề hạng B: quy tắc 8, điểm liệt 1, văn hoá 1, kỹ thuật 1, cấu tạo 1, biển báo 9, sa hình 9.
- Trượt nếu đúng dưới 27 câu hoặc sai câu điểm liệt.
- Câu sai trong bài thi thử tự chuyển vào hộp 1 để ôn lại.

![Câu hỏi](screenshots/shot2_cau_hoi.png) ![Thi thử](screenshots/shot3_thi_thu.png)

## Dùng chung với app khác thế nào

App này không thay thế app có giải thích chi tiết từng câu. Cách dùng đề xuất:

| Việc | Dùng |
|---|---|
| Biết tối nay học gì, ôn gì | App này |
| Đọc giải thích vì sao đáp án đúng | App thầy dạy lái giới thiệu |
| Thi thử trước ngày thi | Cả hai |

## Cách mở

- **Trên điện thoại hoặc máy tính:** mở link ở đầu trang bằng Chrome hoặc Edge.
- **Dùng offline trên điện thoại:** mở app qua HTTPS khi có mạng để trình duyệt lưu câu hỏi và ảnh. Có thể thêm app vào màn hình chính từ menu trình duyệt rồi mở lại khi mất mạng.
- **Không có mạng:** tải file `index.html`, mở bằng Chrome hoặc Edge. File chứa sẵn câu hỏi và ảnh.
- Lần đầu mở, app đặt mốc học xong = hôm nay + 60 ngày, ngày thi = hôm nay + 74 ngày. Sửa 2 ngày này ngay trên trang chính.
- Tiến độ lưu trong trình duyệt. Đổi máy: trang chính → "Xuất / nhập tiến độ".

## Chưa có

- Giải thích chi tiết cho từng câu.
- Mẹo riêng cho 185 câu biển báo.
- Các hạng khác ngoài B.
- App Android cài từ cửa hàng (dự định làm sau).

## Nguồn dữ liệu

- Bộ 600 câu hỏi lý thuyết do Cục CSGT ban hành theo Công văn 2262/CSGT-P5 ngày 07/5/2025, áp dụng từ 01/6/2025.
- Số câu, thời gian, điểm đạt: Thông tư 12/2025/TT-BCA.

## Cho người muốn sửa app

- Code nằm ở `src/app.html`, dữ liệu ở `data/`. `index.html` là file build, không sửa tay.
- Build: `node scripts/build.js`.
- Kiểm tra: `node scripts/verify.js` so 600/600 đáp án, đủ ảnh, 16 mẹo và 60 câu điểm liệt.
- Chạy thử mọi màn hình bằng Chrome headless: `node scripts/shots.js`, `node scripts/quota.js`.

## Giấy phép

- Code: MIT, xem [LICENSE](LICENSE).
- Nội dung câu hỏi và hình ảnh: thuộc Cục Cảnh sát giao thông, không thuộc giấy phép MIT.

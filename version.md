# Lịch sử phiên bản – English App

## v1.0 (2026-12-28)

Bản đầu tiên, gồm toàn bộ Must-have trong `product-plan.md` mục 6.

- PWA thuần HTML/CSS/JS, không cần build. Chạy offline bằng service worker (`sw.js`, `VERSION = v1.0.0`).
- IndexedDB `english-app` với các store `words`, `cards`, `reviews`, `contents`, `log`, `recordings`, `meta`. Nội dung từ và tiến độ SRS lưu riêng.
- SRS kiểu SM-2: Again / Hard / Good / Easy. Again đưa thẻ quay lại trong cùng phiên. "Đã nhớ" = khoảng ôn ≥ 21 ngày.
- Import `vocab-list`: kiểm tra, xem trước (mới / trùng / lỗi), Skip hoặc Update từng từ hoặc tất cả. Update giữ tiến độ, câu ngữ cảnh, nguồn và cách viết headword.
- Backup `app-backup`: tuỳ chọn kèm ghi âm (base64). Restore thay thế toàn bộ trong một transaction, có xem trước và xác nhận.
- 30 chủ đề Speaking, master prompt dùng chung. Ghi âm 1 phút với câu hỏi cố định, nhắc sau 30 ngày.
- `starter-vocab.json`: 40 từ B2–C1 mẫu (word, collocation, phrasal verb, idiom, expression).
- `tools/run_test.py`: kiểm thử bằng Edge headless.

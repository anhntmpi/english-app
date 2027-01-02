# Lịch sử phiên bản – English Learning Hub

## v1.2.0 (2027-01-02)

- Định vị lại Speak thành Speaking Preparation; App 2 không còn tạo daily speaking session log hoặc topic practice status trùng App 1.
- Input-to-Speaking Bridge: khi Mark as Done, lưu main idea / author viewpoint, tối đa 6 discussion questions và 1 challenge question; tạo preparation prompt từ nội dung, câu hỏi và expressions đã lưu.
- Active Vocabulary Tracking: người học tự xác nhận đã sử dụng expression và lưu câu thực tế; lưu số lượt, ngày gần nhất và tối đa 20 câu ví dụ.
- Progress chuyển sang theo dõi expressions Activated, lượt tự sử dụng, Discussion Briefs và baseline recordings.
- Mặc định 5 từ mới/ngày cho cài đặt mới; khuyến nghị 3–5 từ/ngày. Cài đặt hiện có được giữ nguyên.
- Giữ nguyên Monthly Baseline Recording, Playback & Compare, IndexedDB và backup/restore.


## v1.1.2 (2026-12-29)

- Sửa nút quay lại (‹) ở chi tiết từ: mở từ trong một bài (Input) thì quay lại đúng bài đó thay vì về Words. Áp dụng cả khi Sửa, Lưu, Xoá từ.

## v1.1.1 (2026-12-29)

- Sửa lỗi cập nhật: service worker tải file mới bỏ qua HTTP cache của host. App tự tải lại một lần khi có bản mới, không cần đóng mở nhiều lần.

## v1.1.0 (2026-12-29)

- Input: nút "Lấy từ từ transcript (ChatGPT)". Dán transcript, copy prompt, dán JSON trả về, xem trước ở màn Import. Từ mới gắn nguồn và có câu ngữ cảnh. Ô transcript giới hạn 12.000 ký tự (~2000 từ).
- Import vocab-list nhận thêm trường `context`.
- File mới `js/vocab-prompt.js`.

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

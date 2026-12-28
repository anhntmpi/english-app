# English App v1.0 (Read C1 · Speak B2)

Ứng dụng học tiếng Anh cá nhân, chạy dạng PWA trên iPhone, dữ liệu lưu trên máy (IndexedDB).
Kế hoạch sản phẩm: [product-plan.md](product-plan.md).

## Có gì trong v1.0

Toàn bộ tính năng Must-have ở mục 6 của `product-plan.md`:

| Tab | Tính năng |
|---|---|
| **Today** | Checklist 3 bước (Review → Input → Speak), chuỗi ngày học, thời gian hôm nay, banner nhắc ghi âm 30 ngày và backup 7 ngày |
| **Words** | Review / My Words / All Words, tìm kiếm; Flashcard Active Recall + SRS (SM-2, 4 nút); 10 từ mới mỗi ngày; thêm / sửa / xoá từ (nhiều nghĩa, nhiều ví dụ); Lưu nhanh; Import JSON có xem trước, Skip / Update từ trùng |
| **Input** | Thư viện bài đọc, video, podcast (To do / Done); mở nội dung; lưu từ kèm nguồn; Mark as Done với số phút và ghi chú ý chính |
| **Speak** | 30 chủ đề B1–B2; Copy Prompt; mở ChatGPT; ghi nhận buổi nói kèm feedback; ghi âm 1 phút với câu hỏi cố định, nghe lại và so sánh 2 bản |
| **Progress** | Số liệu từ vựng, Reading, Speaking, thời gian; lịch sử hoạt động; Export / Restore backup; Export My Words; số từ mới mỗi ngày |

Quy ước số liệu:
- **Đã học:** từ đã được ôn ít nhất 1 lần.
- **Đã nhớ:** khoảng ôn từ 21 ngày trở lên.
- **Cần ôn:** ngày ôn ≤ hôm nay.
- Chỉ từ trong **My Words** được đưa vào học. All Words là kho tham khảo. Từ lưu nhanh chưa có nghĩa thì phải bổ sung nghĩa trước khi học.

## Chạy trên máy tính

ES modules không chạy được khi mở file trực tiếp (`file://`), nên cần một web server tĩnh:

```
cd english-app
python -m http.server 8000
```

Mở http://localhost:8000.

## Dùng trên iPhone

PWA và service worker cần **HTTPS**. Cách đơn giản nhất là đưa thư mục `english-app` lên một host tĩnh miễn phí, ví dụ GitHub Pages, Netlify Drop hoặc Cloudflare Pages. Sau đó:

1. Mở link bằng **Safari**.
2. Bấm nút Chia sẻ → **Thêm vào MH chính**.
3. Mở app từ Màn hình chính. App chạy offline sau lần mở đầu tiên.

Lần đầu: Words → Import → **Tải bộ từ mẫu** (171 từ B2–C1: word, collocation, phrasal verb, idiom, expression). App đọc `starter-vocab.json` trên server nên không cần lưu file vào iPhone.

## Dữ liệu và backup

- Dữ liệu chỉ nằm trong trình duyệt của máy đó. **Xoá dữ liệu Safari hoặc xoá app khỏi Màn hình chính sẽ mất dữ liệu.**
- Progress → Dữ liệu & Backup → **Export Backup**, rồi lưu file vào Tệp / iCloud Drive. App nhắc khi quá 7 ngày chưa export.
- Có 2 loại file JSON, app không cho dùng nhầm:
  - `"fileType": "vocab-list"`: danh sách từ, chỉ có nội dung, không có tiến độ. Import ở Words.
  - `"fileType": "app-backup"`: toàn bộ app. Restore ở Progress. Restore **thay thế toàn bộ** dữ liệu hiện tại, có xem trước và hỏi xác nhận.
- Ghi âm chỉ nằm trong backup khi chọn "Kèm ghi âm".

Định dạng file từ vựng: xem `starter-vocab.json` hoặc mục 3.1 trong `product-plan.md`.

## Cập nhật app

Khi sửa file bất kỳ, tăng `VERSION` trong `sw.js` để iPhone tải bản mới (đóng hẳn app rồi mở lại 1–2 lần).

## Cấu trúc

```
english-app/
├── index.html, manifest.webmanifest, sw.js
├── css/app.css
├── js/
│   ├── app.js          router theo hash, khởi động
│   ├── db.js           IndexedDB
│   ├── store.js        dữ liệu trong bộ nhớ, số liệu
│   ├── srs.js          thuật toán SM-2
│   ├── data-io.js      Import JSON, Export / Restore
│   ├── topics.js       30 chủ đề Speaking, master prompt
│   ├── capture.js      Lưu nhanh (bottom sheet)
│   ├── ui.js           toast, sheet, confirm, copy
│   └── views/          today, words, study, input, speak, progress
├── icons/
├── starter-vocab.json
└── tools/
    ├── run_test.py     kiểm thử bằng Edge headless
    ├── test.html, test.js
    ├── make_icons.py, make_starter.py
```

Nội dung từ (store `words`) và tiến độ học (`cards`, `reviews`) lưu riêng, nối với nhau bằng id của từ.

## Kiểm thử

```
python english-app/tools/run_test.py
```

Script chạy một web server cục bộ, mở `tools/test.html` bằng Edge headless và ghi kết quả vào `tools/test-result.txt`. Bài test dùng database thật của trình duyệt (profile tạm) và giả lập ngày để kiểm tra lịch ôn, chuỗi ngày, nhắc ghi âm và backup.

Chưa kiểm thử tự động được: chọn file thật, ghi âm bằng micro thật, cài PWA trên iPhone. Các phần này cần thử tay trên máy.


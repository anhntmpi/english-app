# Kế hoạch sản phẩm: English Learning Hub (App 2 — PWA, local-first)

Mục tiêu: Reading B2 → C1, Speaking B1 → B2.

---

## 1. Product Overview

### Tầm nhìn
Đây là English Learning Hub (App 2), chạy trên iPhone dưới dạng PWA. App 2 quản lý Input, Vocabulary và Speaking Preparation; App 1 (Sói Practice) quản lý Weekly Topic, Chunk Bank, Situation, Speak, Retelling, Fluency và Error Bank. Tổng thời gian học của cả hệ Sói giữ ở mức **20–30 phút mỗi ngày**; App 2 không tạo thêm một vòng luyện nói hằng ngày.

| Hoạt động | Vai trò | Thời lượng gợi ý |
|---|---|---|
| **Vocabulary Review** (Spaced Repetition) | Giữ lâu những từ gặp khi đọc | ~5–8 phút |
| **Comprehensible Input** | Nguồn từ mới và ngữ cảnh thật, kéo Reading lên C1 | ~10–15 phút |
| **Speaking Preparation** (qua ChatGPT) | Chuẩn bị ý tưởng, câu hỏi và expressions để chuyển sang App 1 luyện nói | Linh hoạt trong tổng thời gian học |

### Triết lý học tập
1. **Input trước, từ vựng theo sau.** Từ đáng học nhất là từ người học gặp trong bài đọc hoặc video thật. Kho từ import sẵn chỉ là phần bổ trợ.
2. **Active Recall thật sự.** Người học phải tự nhớ trước khi xem đáp án, rồi tự đánh giá trung thực.
3. **Fluency trước accuracy khi nói.** AI không ngắt lời. Feedback chỉ đưa ra sau buổi nói.
4. **Đều đặn quan trọng hơn cường độ.** Dashboard chỉ trả lời một câu hỏi: "Hôm nay mình cần làm gì?"
5. **Ứng dụng là cái khung, nội dung nằm ở nơi khác.** Bài đọc lấy từ web, video từ YouTube, phần chuẩn bị thảo luận qua ChatGPT. App chỉ tổ chức, ghi nhận và nhắc nhở.
6. **Không trùng lặp với App 1.** App 2 không sở hữu Chunk Bank, Error Bank, Weekly Topic, daily speaking session hoặc speaking session log. App 1 là nơi đánh giá khả năng nói; App 2 quản lý nguyên liệu đầu vào và vốn từ.

---

## 2. Learner Profile

| Kỹ năng | Hiện tại | Mục tiêu | Khoảng cách chính |
|---|---|---|---|
| Reading | B2 | C1 | Vốn từ tầm trung và học thuật; hiểu lập luận, hàm ý, quan điểm, giọng văn |
| Speaking | B1 | B2 | Nói trôi chảy, tự nhiên; trình bày và bảo vệ quan điểm; dùng được từ nâng cao khi nói |

### Hệ quả cho thiết kế sản phẩm

**Reading B2 → C1**
- Nghiên cứu của Paul Nation cho thấy cần khoảng 8.000–9.000 word families để đọc báo và tiểu thuyết với độ phủ từ khoảng 98%. Vì vậy trọng tâm là từ tầm trung, academic vocabulary, collocations, phrasal verbs và idioms. Từ A1–A2 bị bỏ qua hoàn toàn.
- Ở C1, cái khó thường nằm ở sắc thái nghĩa và cách dùng hơn là nghĩa từ điển. Vì vậy **câu ngữ cảnh gốc** (câu chứa từ trong bài đọc) là trường quan trọng nhất của mỗi từ người dùng tự lưu.
- Quy tắc chọn độ khó: nếu một bài khiến người học muốn lưu hơn 15–20 từ, bài đó quá khó để làm input.
- Kỹ năng C1 cần luyện là hiểu lập luận và quan điểm tác giả. Một ghi chú ngắn sau khi đọc ("ý chính là gì, tác giả đứng về phía nào") giúp luyện kỹ năng này mà không phải xây hệ thống câu hỏi.

**Speaking B1 → B2**
- Người học B1 xử lý tốt các chủ đề quen thuộc. B2 đòi hỏi trình bày quan điểm có lý do và ví dụ, so sánh, giả định, và nói lâu mà không bị đứt mạch. Vì vậy chủ đề luyện nói phải đẩy người học về các dạng này.
- Reading (B2) đang cao hơn Speaking (B1): vốn từ thụ động lớn hơn nhiều so với vốn từ chủ động. Cơ hội lớn nhất là **bắc cầu từ Input sang Speaking**: đem chủ đề vừa đọc vào buổi nói, và lưu những cách diễn đạt hay từ feedback của AI vào kho từ.

**Những gì không cần làm:** onboarding cho người mới bắt đầu, bài học ngữ pháp, luyện Listening/Writing riêng, test xếp trình độ.

---

## 3. MVP Feature List

Mức ưu tiên:
- **Must-have:** bắt buộc cho v1.0. Thiếu thì vòng học hằng ngày không chạy được.
- **Should-have:** giá trị cao, chi phí thấp. Làm ở v1.1, ngay sau khi Must-have ổn định.
- **Could-have:** để sau, chỉ làm khi dùng thật thấy cần.

### 3.1. Vocabulary Learning

| # | Tính năng | Mục đích | Cách hoạt động | Ưu tiên |
|---|---|---|---|---|
| V1 | **Word Data Model** | Lưu từ đủ sâu cho trình độ B2–C1 | Mỗi từ có headword, IPA, type (word / collocation / phrasal verb / idiom), topic, level, tags. Một từ có **nhiều senses**, mỗi sense có POS riêng, nghĩa tiếng Việt, English definition và nhiều ví dụ (EN + VN). Image và audio không bắt buộc. Từ tự lưu có thêm **context sentence** và **source** (link nội dung gốc) | Must |
| V2 | **Flashcard Review (Active Recall)** | Ôn từ bằng cách chủ động nhớ lại | Mặt trước: word, IPA, POS và câu ngữ cảnh nếu có. Người học tự nhớ, chạm "Show Answer". Mặt sau: nghĩa VN, definition, ví dụ, audio | Must |
| V3 | **Spaced Repetition Scheduling** | Lên lịch ôn tối ưu | Thuật toán kiểu SM-2 với 4 nút: Again / Hard / Good / Easy. "Again" đưa thẻ quay lại trong cùng phiên. Các nút còn lại tính ngày ôn tiếp theo | Must |
| V4 | **Learn New (giới hạn mỗi ngày)** | Thêm từ mới vào lịch ôn mà không quá tải | Mặc định 5 từ/ngày (khuyến nghị 3–5), lấy từ My Words chưa học. Người học xem đầy đủ thông tin một lần rồi từ vào hàng đợi SRS | Must |
| V5 | **Word Lists: Review / My Words / All Words** | Tổ chức kho từ đúng yêu cầu | **All Words**: toàn bộ kho, gồm cả từ import. **My Words**: từ tự thêm hoặc được chọn "Add to My Words". Chỉ My Words được đưa vào học. **Review**: từ đến hạn hôm nay. Có tìm kiếm theo từ | Must |
| V6 | **Add / Edit / Delete Word** | Quản lý từ thủ công | Form đầy đủ các trường, thêm/xoá sense và ví dụ. Xoá từ phải xác nhận. Khi thêm, nếu từ đã tồn tại thì mở từ cũ để bổ sung thay vì tạo bản trùng | Must |
| V7 | **Quick Capture** | Lưu từ trong vài giây khi đang đọc hoặc xem | Form tối giản: word, nghĩa ngắn (không bắt buộc), câu ngữ cảnh, nội dung nguồn (tự gắn nếu mở từ màn hình Input). Từ được đánh dấu "Incomplete" để bổ sung sau | Must |
| V8 | **Import Vocabulary JSON** | Thêm từ hàng loạt an toàn | Chọn file → kiểm tra `fileType` và cấu trúc → Preview (số từ mới / trùng / lỗi, kèm lý do) → chọn **Skip** hoặc **Update** cho từ trùng (từng từ hoặc áp dụng tất cả) → xác nhận. "Update" chỉ cập nhật nội dung, **không đụng tiến độ SRS**. Tuỳ chọn "Thêm tất cả vào My Words" | Must |
| V9 | **Pronunciation Audio (TTS)** | Nghe phát âm mà không cần file audio | Dùng giọng đọc có sẵn của iOS (en-US / en-GB) cho từ và câu ví dụ. Nếu từ có audio URL thì ưu tiên file đó | Should |
| V10 | **Filter theo Topic / Level / Type / Tag** | Tìm và học theo nhóm | Bộ lọc trên các danh sách từ | Should |
| V11 | **Copy "Vocab Generator" Prompt** | Tạo dữ liệu JSON đúng định dạng mà không cần tích hợp API | Một prompt soạn sẵn. Người học dán danh sách từ vào ChatGPT, nhận lại JSON đúng schema để import | Should |
| V12 | **Starter Deck** | Có dữ liệu dùng được ngay | Một file JSON mẫu khoảng 200–300 từ academic/C1 kèm theo app | Should |
| V13 | **Reverse Card (VN → EN)** | Luyện nhớ chủ động, hỗ trợ Speaking | Bật cho từng từ. Mặt trước là nghĩa hoặc câu có chỗ trống | Could |
| V14 | **Leech Detection** | Phát hiện từ hay quên | Gắn cờ từ có ≥ 6 lần Again để người học sửa lại ví dụ hoặc ngữ cảnh | Could |
| V15 | **Upload Image** | Minh hoạ bằng hình | MVP chỉ hỗ trợ image URL. Upload ảnh làm file backup nặng hơn, và từ C1 thường trừu tượng nên ảnh ít hữu ích | Could |
| V16 | **Active Vocabulary Tracking** | Phân biệt từ đã nhớ với expressions đã tự dùng | Người học tự xác nhận đã dùng expression và nhập câu thực tế. Lưu số lần, lần gần nhất và tối đa 20 câu làm bằng chứng. Không tự đánh dấu Activated từ kết quả flashcard | Must |

**Định nghĩa số liệu từ vựng** (dùng thống nhất trong toàn app):
- **Learned (đã học):** từ đã vào SRS, đã ôn ít nhất một lần.
- **Remembered (đã nhớ):** khoảng cách ôn ≥ 21 ngày (mature).
- **Due (cần ôn):** ngày ôn tiếp theo ≤ hôm nay.

**Tách dữ liệu:** nội dung từ (word, senses, examples…) và tiến độ học (SRS state, review log) là hai phần riêng, liên kết bằng ID của từ. File vocab JSON không bao giờ chứa tiến độ học. Tiến độ học chỉ xuất hiện trong file backup toàn app.

**Định dạng vocab JSON đề xuất:**

```json
{
  "fileType": "vocab-list",
  "version": 1,
  "words": [
    {
      "word": "mitigate",
      "type": "word",
      "ipa": "/ˈmɪtɪɡeɪt/",
      "level": "C1",
      "topic": "Science and Technology",
      "tags": ["academic"],
      "senses": [
        {
          "pos": "verb",
          "meaningVi": "giảm nhẹ, làm dịu bớt",
          "definitionEn": "to make something less harmful or serious",
          "examples": [
            { "en": "Cities are planting trees to mitigate the effects of heatwaves.",
              "vi": "Các thành phố đang trồng cây để giảm nhẹ tác động của các đợt nắng nóng." }
          ]
        }
      ],
      "image": "",
      "audio": ""
    }
  ]
}
```

- Trường bắt buộc: `word` và ít nhất một sense có `meaningVi` hoặc `definitionEn`.
- POS đặt trong từng sense, vì một từ có thể vừa là noun vừa là verb.
- Khoá phát hiện trùng là headword đã chuẩn hoá: viết thường, bỏ khoảng trắng thừa.

### 3.2. Comprehensible Input

| # | Tính năng | Mục đích | Cách hoạt động | Ưu tiên |
|---|---|---|---|---|
| I1 | **Content Library** | Một nơi gom nội dung muốn đọc, xem, nghe | Thêm item bằng URL, title, type (Article / Video / Podcast), topic, level (B2 / C1), thời lượng ước tính, ghi chú. Trạng thái: To do / Done | Must |
| I2 | **Open Content** | Truy cập nội dung | Article và podcast mở bằng Safari hoặc app tương ứng. Video YouTube mở bằng link | Must |
| I3 | **Save Word from Content** | Gắn từ mới với ngữ cảnh thật | Nút Quick Capture (V7) trên màn hình nội dung. Từ được tự gắn source. Danh sách "Words from this content" hiện ngay trong item | Must |
| I4 | **Mark as Done + Discussion Notes** | Ghi nhận Reading Progress và chuẩn bị thảo luận | Ghi số phút, ý chính / quan điểm tác giả, tối đa 6 discussion questions và 1 challenge question. Câu hỏi có thể để trống | Must |
| I5 | **YouTube Embed** | Xem video mà không rời app, tiện lưu từ | Video YouTube phát ngay trong màn hình nội dung | Should |
| I6 | **Paste-to-Read Reader** | Lưu từ nhanh nhất khi đọc bài dài | Dán text bài báo vào app, chạm vào một từ để mở Quick Capture với câu chứa từ đó điền sẵn | Should |
| I7 | **Filter theo Topic / Level / Type** | Chọn bài phù hợp | Lọc trong Library | Should |
| I8 | **Starter Source List** | Biết đọc ở đâu | Danh sách nguồn B2–C1 có sẵn, ví dụ BBC Future, The Conversation, Aeon/Psyche, The Guardian Long Read, Kurzgesagt, TED, podcast The Economist / Hidden Brain | Should |
| I9 | **Input-to-Speaking Bridge** | Biến nội dung vừa đọc thành tài liệu chuẩn bị nói | Từ item đã Done, tạo preparation prompt gồm tiêu đề, topic, main idea / author viewpoint, discussion questions, challenge question và expressions đã lưu từ nội dung. Copy sang ChatGPT để chuẩn bị ý tưởng; buổi luyện nói chính diễn ra ở App 1 | Must |
| I10 | **Import Content List JSON** | Thêm nhiều link cùng lúc | Giống cơ chế import vocab | Could |

**Lưu ý thực tế trên iPhone:** PWA không đọc được nội dung của website bên ngoài, và iOS không cho PWA nhận nội dung từ Share Sheet. Vì vậy MVP dùng **Quick Capture** (gõ hoặc dán từ và câu). Cách lưu nhanh hơn là **Paste-to-Read** (I6).

### 3.3. Speaking Preparation (không phải Speaking Engine)

App 1 — Sói Practice — là nơi luyện nói hằng ngày, quản lý Weekly Topic, Situation, Speak, Opinion & Discussion, Chunk Bank và Error Bank. App 2 chỉ cung cấp tài liệu chuẩn bị nói và ghi âm baseline dài hạn.

| # | Tính năng | Mục đích | Cách hoạt động | Ưu tiên |
|---|---|---|---|---|
| S1 | **Topic Preparation Library** | Chuẩn bị ý tưởng cho chủ đề B1–B2 | Kho chủ đề theo category. Mỗi chủ đề có focus và prompt ngắn để brainstorm ý tưởng, ví dụ và expressions; không chạy full speaking session | Must |
| S2 | **Preparation Prompt + Copy** | Tạo brief nhanh | Master template yêu cầu ChatGPT gợi ý 3 góc nhìn, hỏi 3 câu planning, đề xuất 3–5 expressions và 1 challenge question. Không tạo model answer hoàn chỉnh | Must |
| S3 | **Open ChatGPT** | Mở công cụ chuẩn bị | Mở chatgpt.com để xử lý preparation prompt; không ghi nhận session luyện nói ở App 2 | Must |
| S4 | **Daily Speaking Session Log** | — | **Bỏ khỏi App 2.** Session log thuộc App 1 để tránh hai lịch sử luyện nói độc lập | Removed |
| S5 | **Topic Practice Status** | — | **Bỏ khỏi App 2.** Trạng thái Weekly Topic và số buổi luyện thuộc App 1 | Removed |
| S6 | **Monthly 1-minute Recording** | Có bằng chứng tiến bộ dài hạn | Ghi âm 60 giây theo cùng một câu hỏi baseline cố định mỗi 30 ngày | Must |
| S7 | **30-day Reminder** | Duy trì ghi âm định kỳ | Dashboard hiện banner khi đã ≥ 30 ngày kể từ lần ghi âm trước. Không dùng push notification | Must |
| S8 | **Playback & Compare** | Nghe lại để so sánh | Danh sách bản ghi theo ngày. Chọn hai bản để nghe lần lượt | Must |
| S9 | **Save Expression to My Words** | Biến feedback thành vốn từ | Từ feedback hoặc preparation, Quick Capture với type = expression. Expression có thể được đưa vào SRS và tự đánh dấu Activated sau khi người học thực sự dùng | Must |
| S10 | **Custom Topic / Edit Preparation Prompt** | Thêm chủ đề riêng | Tạo topic và focus riêng, dùng chung preparation template | Should |
| S11 | **Suggest Next Topic** | Không phải tự chọn | Gợi ý topic chưa chuẩn bị hoặc lâu chưa xem | Could |

**Preparation prompt rules:**
- Không tổ chức full speaking session trong App 2.
- Không sửa lỗi speaking hoặc tạo Error Bank.
- Không tự viết sẵn bài mẫu dài để người học học thuộc.
- Khuyến khích người học tự phát triển ý kiến, lý do, ví dụ và so sánh.
- Sau khi chuẩn bị, người học đưa topic / expressions sang App 1 để thực hành.

**Baseline question cố định:** "Describe a typical day in your life, and tell me one thing you would like to change about it and why." Không thay câu hỏi giữa các lần đo, để có thể so sánh bản ghi theo thời gian.

### 3.4. Learning Progress

| # | Tính năng | Mục đích | Cách hoạt động | Ưu tiên |
|---|---|---|---|---|
| P1 | **Today Dashboard** | Biết ngay việc cần làm hôm nay | Checklist 3 bước: Review (số thẻ đến hạn) → Input (1 nội dung) → Speaking Preparation (1 brief khi phù hợp). Kèm các banner nhắc (ghi âm, backup) | Must |
| P2 | **Streak** | Khuyến khích học đều | Một ngày được tính khi hoàn thành ít nhất một trong ba hoạt động. Hiện số ngày liên tục hiện tại và kỷ lục | Must |
| P3 | **Study Time** | Theo dõi thời gian học | Thời gian phiên flashcard được tính tự động. Input dùng số phút người học ghi. Không ghi session Speaking trong App 2; App 1 sở hữu thời gian luyện nói. Hiện thời gian hôm nay, tuần này và tổng | Must |
| P4 | **Vocabulary Stats** | Theo dõi kho từ | Learned / Remembered / Due / New / Activated. Activated là expression người học xác nhận đã tự sử dụng và lưu câu thực tế | Must |
| P5 | **Reading Stats** | Theo dõi tiến độ Reading | Số nội dung đã hoàn thành, phân bổ theo topic, số từ đã lưu từ nội dung | Must |
| P6 | **Speaking Support Stats** | Theo dõi mức độ chuẩn bị và vốn từ chủ động | Số expressions đã Activated, tổng lượt tự sử dụng, số nội dung có Discussion Brief, số bản ghi baseline và ngày ghi âm tiếp theo. Không đếm daily speaking sessions của App 1 | Must |
| P7 | **Activity History** | Xem lại hoạt động gần đây | Danh sách theo thời gian: phiên review, bài đã đọc, buổi nói, ghi âm | Must |
| P8 | **Review History** | Hiểu quá trình nhớ một từ | Mỗi lần ôn đều được lưu (ngày, đánh giá). Word Detail hiện số lần nhớ/quên, ngày ôn tiếp theo | Must (lưu) / Should (hiển thị chi tiết) |
| P9 | **Heatmap / Charts** | Trực quan hoá | Lịch hoạt động kiểu GitHub | Could |

### 3.5. Data Management & Backup

| # | Tính năng | Mục đích | Cách hoạt động | Ưu tiên |
|---|---|---|---|---|
| D1 | **PWA cài lên Home Screen, chạy offline** | Dùng như app trên iPhone | Mở từ Home Screen, toàn màn hình, chức năng cốt lõi chạy không cần mạng | Must |
| D2 | **Local-first Storage** | Dữ liệu nằm trên thiết bị | IndexedDB. Xin quyền lưu trữ bền vững nếu trình duyệt hỗ trợ | Must |
| D3 | **Export Full Backup** | Sao lưu toàn bộ | Một file JSON `fileType: "app-backup"`: từ vựng (bao gồm activation history), tiến độ SRS, review log, content library, activity log, baseline recordings và cài đặt. Tuỳ chọn **kèm hoặc không kèm ghi âm** | Must |
| D4 | **Restore Backup** | Khôi phục an toàn | Kiểm tra `fileType` → Preview → gợi ý export dữ liệu hiện tại trước → xác nhận **thay thế toàn bộ**. Huỷ thì dữ liệu giữ nguyên | Must |
| D5 | **Phân biệt loại file** | Tránh import nhầm | `vocab-list` chỉ import ở Words. `app-backup` chỉ dùng ở Restore. Sai loại thì báo lỗi rõ ràng | Must |
| D6 | **Backup Reminder** | Giảm rủi ro mất dữ liệu | Banner trên Today khi đã > 7 ngày chưa export | Must |
| D7 | **Export My Words as Vocab JSON** | Tái sử dụng danh sách từ | Xuất ở định dạng `vocab-list`, không kèm tiến độ | Should |
| D8 | **Daily Settings** | Điều chỉnh nhịp học | Số từ mới mỗi ngày, giọng TTS (US/UK) | Should |
| D9 | **Merge Restore** | Gộp dữ liệu từ hai nguồn | Phức tạp và dễ lỗi, để sau | Could |

---

## 4. User Flow

### 4.1. Luồng tổng quan

```mermaid
flowchart TD
    A([Mở app từ Home Screen]) --> B[Today Dashboard]
    B --> C{Banner nhắc?}
    C -->|Quá 7 ngày chưa backup| C1[Export Backup]
    C -->|Đủ 30 ngày| C2[Monthly Recording]
    C -->|Không| D[Checklist hôm nay]
    C1 --> D
    C2 --> D
    D --> E[1. Review Flashcards]
    E --> F[Learn New: tối đa 5 từ]
    F --> G[2. Input: đọc, xem, nghe]
    G --> H[Quick Capture từ mới]
    H --> G
    G --> I[Mark as Done]
    I --> J[3. Speaking Preparation: chọn topic / discussion brief]
    J --> K[Copy preparation prompt, mở ChatGPT]
    K --> L[Đưa topic và expressions sang App 1 để luyện nói]
    L --> M[Hoàn thành ngày, cập nhật streak]
    M --> N[Progress]
```

Thứ tự Review → Input → Speak là gợi ý, không bắt buộc.

### 4.2. Học từ mới và ôn Flashcards

```mermaid
flowchart TD
    A[Nút Review trên Today hoặc Words] --> B{Có thẻ đến hạn?}
    B -->|Có| C[Mặt trước: word, IPA, POS, câu ngữ cảnh]
    C --> D[Tự nhớ nghĩa]
    D --> E[Chạm Show Answer]
    E --> F[Mặt sau: nghĩa VN, definition, ví dụ, audio]
    F --> G{Tự đánh giá}
    G -->|Again| H[Đưa lại vào cuối phiên]
    H --> C
    G -->|Hard, Good, Easy| K[Tính ngày ôn tiếp theo, ghi review log]
    K --> L{Còn thẻ?}
    L -->|Còn| C
    L -->|Hết| M[Tóm tắt phiên: số thẻ, thời gian]
    B -->|Không| N[Learn New]
    M --> N
    N --> O{Còn từ chưa học trong My Words?}
    O -->|Có| P[Xem từ mới đầy đủ, đưa vào SRS]
    P --> C
    O -->|Không| Q[Gợi ý thêm từ từ All Words hoặc Import]
```

Ôn thẻ đến hạn luôn được ưu tiên trước từ mới. Đây là luồng dùng nhiều nhất.

### 4.3. Import JSON và thêm từ thủ công

```mermaid
flowchart TD
    A[Words] --> B{Cách thêm từ}
    B -->|Import JSON| C[Chọn file .json]
    C --> D{Là vocab-list hợp lệ?}
    D -->|Không| E[Báo lỗi cụ thể, không ghi dữ liệu]
    E --> C
    D -->|Có| F[Preview: mới, trùng, lỗi]
    F --> G{Xử lý từ trùng}
    G -->|Skip| H[Giữ nguyên từ cũ]
    G -->|Update| I[Cập nhật nội dung, giữ tiến độ SRS]
    H --> J[Xác nhận Import]
    I --> J
    J --> K[Kết quả: đã thêm, cập nhật, bỏ qua]
    B -->|Add Manually| L[Form đầy đủ]
    L --> M{Từ đã tồn tại?}
    M -->|Có| N[Mở từ cũ để bổ sung sense, ví dụ]
    M -->|Không| O[Lưu vào My Words]
    N --> O
```

### 4.4. Input và lưu từ mới

```mermaid
flowchart TD
    A[Input] --> B[Library: To do, Done]
    B --> C{Đã có nội dung?}
    C -->|Chưa| D[Add Content: URL, type, topic, level]
    D --> B
    C -->|Có| E[Content Detail]
    E --> F{Loại nội dung}
    F -->|Article, Podcast| G[Mở bằng Safari hoặc app ngoài]
    F -->|YouTube| H[Mở video]
    G --> Q[Quay lại app]
    H --> Q
    Q --> W[Quick Capture: word, câu ngữ cảnh, tự gắn source]
    W --> E
    E --> X[Mark as Done: số phút, ý chính, câu hỏi thảo luận, challenge]
    X --> Y[Cập nhật Reading Progress]
```

### 4.5. Speaking Preparation và ghi âm định kỳ

```mermaid
flowchart TD
    A[Speak / Speaking Preparation] --> B{Nguồn chuẩn bị}
    B -->|Topic Library| C[Chọn topic và focus]
    B -->|Input đã Done| D[Discussion Brief: ý chính, câu hỏi, expressions]
    C --> E[Copy preparation prompt]
    D --> E
    E --> F[Mở ChatGPT để brainstorm]
    F --> G[Đưa topic / expressions sang App 1]
    R[Banner: đã 30 ngày] --> S[Monthly Recording]
    S --> T[Đọc câu hỏi baseline cố định]
    T --> U[Ghi âm 60 giây]
    U --> V[Lưu, nghe so sánh với bản trước]
```

App 2 không ghi nhận buổi luyện nói thường ngày. App 1 quản lý session, chunks và lỗi; App 2 chỉ quản lý tài liệu chuẩn bị và baseline recordings.

### 4.6. Xem tiến độ, Export và Restore

```mermaid
flowchart TD
    A[Progress] --> B[Overview: streak, thời gian, vocab, reading, speaking]
    B --> C[Activity History]
    A --> D[Settings and Data]
    D --> E[Export Backup]
    E --> F{Kèm ghi âm?}
    F -->|Có| G[File đầy đủ, dung lượng lớn]
    F -->|Không| H[File nhẹ]
    G --> I[Lưu vào Files hoặc iCloud Drive]
    H --> I
    D --> J[Restore Backup]
    J --> K{Là app-backup hợp lệ?}
    K -->|Không| L[Báo lỗi, dữ liệu giữ nguyên]
    K -->|Có| M[Preview: ngày backup, số từ, số buổi]
    M --> N[Gợi ý export dữ liệu hiện tại trước]
    N --> O{Xác nhận thay thế toàn bộ?}
    O -->|Huỷ| D
    O -->|Đồng ý| P[Khôi phục, quay về Today]
```

### Luồng quan trọng nhất cho MVP
1. **Review Flashcards (4.2):** thói quen hằng ngày, dùng nhiều nhất.
2. **Quick Capture khi đọc (4.4):** nguồn từ vựng chất lượng nhất cho mục tiêu C1.
3. **Input-to-Speaking Brief (4.5):** chuyển bài đọc thành tài liệu chuẩn bị nói; buổi luyện tập được quản lý ở App 1.
4. **Export / Restore (4.6):** dữ liệu chỉ nằm trên một thiết bị, đây là "bảo hiểm" duy nhất.

---

## 5. Sitemap

```mermaid
flowchart TD
    APP[English PWA] --> T1[Today]
    APP --> T2[Words]
    APP --> T3[Input]
    APP --> T4[Speak]
    APP --> T5[Progress]

    T1 -.-> SS[Study Session: Review + Learn New]
    T1 -.-> REC
    T1 -.-> BK

    T2 --> L2[Danh sách: Review, My Words, All Words]
    T2 --> SS
    L2 --> WD[Word Detail]
    WD --> WE[Word Editor: Add, Edit]
    T2 --> IMP[Import Vocabulary: chọn file, preview, xác nhận]

    T3 --> L3[Library: To do, Done]
    L3 --> CD[Content Detail: mở nội dung, từ đã lưu, Mark as Done]
    T3 --> CE[Content Editor: Add, Edit]

    T4 --> L4[Topic Preparation Library]
    L4 --> TD4[Preparation Brief: ideas, questions, expressions]
    T4 --> IB[Input-to-Speaking Briefs]
    T4 --> REC[Monthly Baseline Recording: ghi âm, danh sách, so sánh]

    T5 --> OV[Overview Stats]
    T5 --> AH[Activity History]
    T5 --> BK[Settings and Data: Export, Restore, Daily Settings]

    QC[Quick Capture: bottom sheet] -.-> T2
    QC -.-> CD
    QC -.-> TD4
```

### Nguyên tắc điều hướng
- **Bottom Tab Bar 5 tab**: Today · Words · Input · Speak · Progress.
- **Tối đa 2 cấp sâu** dưới mỗi tab.
- **Study Session** và **Recording** mở toàn màn hình, ẩn tab bar.
- **Quick Capture** là bottom sheet, mở được từ Words, Content Detail và Topic Detail.
- Review / My Words / All Words là **bộ lọc trên cùng một danh sách**.
- Không có trang Admin, User, Login hay Onboarding nhiều bước.

---

## 6. MVP Scope (v1.0)

### Xây dựng trong v1.0: toàn bộ Must-have

| Nhóm | Tính năng |
|---|---|
| Vocabulary | V1 · V2 · V3 · V4 · V5 · V6 · V7 · V8 · V16 |
| Input | I1 · I2 · I3 · I4 · I9 |
| Speaking Preparation | S1 · S2 · S3 · S6 · S7 · S8 · S9 |
| Progress | P1 · P2 · P3 · P4–P6 · P7 · P8 (lưu) |
| Data | D1 · D2 · D3 · D4 · D5 · D6 |

### Thứ tự build
1. Vocabulary + Backup.
2. Input + Speaking.
3. Today + Progress.
4. v1.1: V9 TTS → I6 Paste-to-Read → I5 YouTube Embed → V11 Vocab Generator Prompt → S10 Custom Topic → S11 Suggest Next Topic → còn lại.

### Ranh giới với App 1 — Sói Practice
- App 1 sở hữu Weekly Topic, Weekly Active Chunks, Chunk Bank, Situation, Speak, Opinion & Discussion, Retelling, Fluency, Error Bank và daily speaking session log.
- App 2 sở hữu Vocabulary SRS, Input Library, Discussion Briefs, Active Vocabulary và Monthly Baseline Recordings.
- Không đồng bộ hoặc nhân bản Chunk Bank / Error Bank / speaking session log trong App 2.

### Quyết định sản phẩm và giả định
- **Chỉ My Words được đưa vào học.** All Words là kho tham khảo.
- **SM-2 thay vì FSRS** cho MVP.
- **Restore = thay thế toàn bộ, có xác nhận.** Không merge ở v1.0.
- **Thời gian Input do người học tự ghi.** App 2 không ghi thời gian session Speaking; App 1 sở hữu dữ liệu đó.
- **Rủi ro chính là mất dữ liệu** khi xoá app hoặc dữ liệu Safari. Biện pháp: Backup Reminder và lưu file vào iCloud Drive.

### Ngoài phạm vi v1.0
Tài khoản, cloud sync, AI API, chatbot trong app, chấm điểm phát âm, ngữ pháp, IELTS/TOEIC, mạng xã hội, gamification, push notification.

### Tiêu chí "MVP thành công" sau 30 ngày tự dùng
- Học ≥ 25/30 ngày, hầu hết các ngày không còn thẻ đến hạn tồn đọng.
- Tỉ lệ nhớ khi ôn (không bấm Again) khoảng 85–90%.
- ≥ 3 nội dung Input mỗi tuần; App 1 quản lý mục tiêu 3–4 buổi Speaking mỗi tuần.
- Có 2 bản ghi baseline để tự so sánh; có ít nhất 1 Input-to-Speaking brief mỗi tuần.
- Phần lớn từ trong My Words có câu ngữ cảnh từ nội dung thật.

---

## 7. Future Improvements

| Giai đoạn | Tính năng | Lý do để sau |
|---|---|---|
| v1.1 | Các Should-have ở mục 3 | Giá trị cao nhưng không chặn vòng học cốt lõi |
| v1.2 | Reverse Card VN→EN, Cloze Card | Cần dữ liệu ngữ cảnh tích luỹ trước |
| v1.2 | Leech Detection, Heatmap | Chỉ có ý nghĩa khi đã có vài tháng dữ liệu |
| v1.3 | FSRS thay SM-2 | Cần review log đủ dài |
| v1.3 | Import Content List JSON, Merge Restore | Khi dữ liệu lớn và dùng nhiều nguồn |
| Sau này | iOS Shortcut lưu từ từ Share Sheet | Lưu từ nhanh khi đọc trên Safari |
| Sau này | Sync tuỳ chọn | Chỉ khi thật sự cần nhiều thiết bị |
| Sau này | AI API tuỳ chọn | Vi phạm ràng buộc MVP |
| Sau này | RSS, ước tính độ khó bài đọc | Không cần cho thói quen hằng ngày |

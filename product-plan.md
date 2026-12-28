# Kế hoạch sản phẩm: Ứng dụng học tiếng Anh cá nhân (PWA, local-first)

Mục tiêu: Reading B2 → C1, Speaking B1 → B2.

---

## 1. Product Overview

### Tầm nhìn
Đây là công cụ cá nhân, chạy trên iPhone dưới dạng PWA, phục vụ một thói quen học **khoảng 30 phút mỗi ngày**. Ứng dụng có ba hoạt động gắn với nhau:

| Hoạt động | Vai trò | Thời lượng gợi ý |
|---|---|---|
| **Vocabulary Review** (Spaced Repetition) | Giữ lâu những từ gặp khi đọc | ~10 phút |
| **Comprehensible Input** | Nguồn từ mới và ngữ cảnh thật, kéo Reading lên C1 | ~10–15 phút |
| **Speaking Practice** (qua ChatGPT) | Biến vốn từ thụ động thành chủ động, kéo Speaking lên B2 | ~10 phút |

### Triết lý học tập
1. **Input trước, từ vựng theo sau.** Từ đáng học nhất là từ người học gặp trong bài đọc hoặc video thật. Kho từ import sẵn chỉ là phần bổ trợ.
2. **Active Recall thật sự.** Người học phải tự nhớ trước khi xem đáp án, rồi tự đánh giá trung thực.
3. **Fluency trước accuracy khi nói.** AI không ngắt lời. Feedback chỉ đưa ra sau buổi nói.
4. **Đều đặn quan trọng hơn cường độ.** Dashboard chỉ trả lời một câu hỏi: "Hôm nay mình cần làm gì?"
5. **Ứng dụng là cái khung, nội dung nằm ở nơi khác.** Bài đọc lấy từ web, video từ YouTube, hội thoại qua ChatGPT. App chỉ tổ chức, ghi nhận và nhắc nhở.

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
| V4 | **Learn New (giới hạn mỗi ngày)** | Thêm từ mới vào lịch ôn mà không quá tải | Mặc định 10 từ/ngày, lấy từ My Words chưa học. Người học xem đầy đủ thông tin một lần rồi từ vào hàng đợi SRS | Must |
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
| I4 | **Mark as Done** | Ghi nhận Reading Progress | Ghi số phút, kèm ghi chú 1–2 câu không bắt buộc: "Ý chính / quan điểm tác giả" | Must |
| I5 | **YouTube Embed** | Xem video mà không rời app, tiện lưu từ | Video YouTube phát ngay trong màn hình nội dung | Should |
| I6 | **Paste-to-Read Reader** | Lưu từ nhanh nhất khi đọc bài dài | Dán text bài báo vào app, chạm vào một từ để mở Quick Capture với câu chứa từ đó điền sẵn | Should |
| I7 | **Filter theo Topic / Level / Type** | Chọn bài phù hợp | Lọc trong Library | Should |
| I8 | **Starter Source List** | Biết đọc ở đâu | Danh sách nguồn B2–C1 có sẵn, ví dụ BBC Future, The Conversation, Aeon/Psyche, The Guardian Long Read, Kurzgesagt, TED, podcast The Economist / Hidden Brain | Should |
| I9 | **Copy Discussion Prompt** | Bắc cầu từ Input sang Speaking | Từ một item đã Done, copy prompt "discuss this article with me" kèm tiêu đề và ghi chú ý chính, rồi luyện nói trên ChatGPT | Should |
| I10 | **Import Content List JSON** | Thêm nhiều link cùng lúc | Giống cơ chế import vocab | Could |

**Lưu ý thực tế trên iPhone:** PWA không đọc được nội dung của website bên ngoài, và iOS không cho PWA nhận nội dung từ Share Sheet. Vì vậy MVP dùng **Quick Capture** (gõ hoặc dán từ và câu). Cách lưu nhanh hơn là **Paste-to-Read** (I6).

### 3.3. Speaking Practice

| # | Tính năng | Mục đích | Cách hoạt động | Ưu tiên |
|---|---|---|---|---|
| S1 | **Topic Library** | Chủ đề đúng trình độ B1–B2 | Khoảng 30 chủ đề, nhóm theo category (Daily Life, Work, Technology, Society, Psychology, Opinion & Debate, Hypothetical). Mỗi chủ đề có **focus** theo yêu cầu B2, ví dụ "give and justify an opinion" hay "compare past and present" | Must |
| S2 | **Prompt + Copy Prompt** | Bắt đầu buổi nói trong một chạm | Mỗi topic dùng chung một **master template**, chỉ thay topic và focus. Nút Copy Prompt | Must |
| S3 | **Open ChatGPT** | Chuyển sang ChatGPT nhanh | Mở chatgpt.com. Nếu đã cài app ChatGPT, iOS mở app. Gợi ý dùng Voice mode | Must |
| S4 | **Log Session** | Ghi nhận buổi nói | Khi quay lại app: "Mark as practiced", số phút, ô ghi chú (dán phần feedback quan trọng từ AI) | Must |
| S5 | **Topic Status** | Biết chủ đề nào đã luyện | Mỗi topic hiện số lần luyện và ngày gần nhất | Must |
| S6 | **Monthly 1-minute Recording** | Có bằng chứng tiến bộ để tự đánh giá | Ghi âm 60 giây có đồng hồ đếm. Dùng **cùng một câu hỏi baseline cố định** mỗi lần để so sánh được | Must |
| S7 | **30-day Reminder** | Duy trì việc ghi âm định kỳ | Dashboard hiện banner khi đã ≥ 30 ngày kể từ lần ghi âm trước. Không dùng push notification | Must |
| S8 | **Playback & Compare** | Nghe lại để so sánh | Danh sách bản ghi theo ngày. Chọn hai bản (ví dụ baseline và mới nhất) để nghe lần lượt | Must |
| S9 | **Save Expression to My Words** | Biến feedback thành vốn từ chủ động | Từ màn hình Log Session, Quick Capture với type = expression | Should |
| S10 | **Custom Topic / Edit Prompt** | Thêm chủ đề riêng | Tạo topic mới với focus riêng, dùng chung template | Should |
| S11 | **Suggest Next Topic** | Không phải tự chọn | Gợi ý topic chưa luyện hoặc lâu chưa luyện | Could |

**Master prompt đề xuất:**

```
You are my friendly, patient English conversation partner. I am a Vietnamese
learner at B1 level, aiming for B2 speaking.

Topic: {topic}
Focus: {focus}

During the conversation:
- Ask one question at a time and wait for my answer.
- Do NOT correct my mistakes during the conversation. Respond naturally.
- Keep your replies short (2–3 sentences) so I do most of the talking.
- Encourage me to give reasons, examples and personal opinions.
- Ask follow-up questions based on what I say.
- Continue for about 10 questions, or until I say "END".

When the session ends, give written feedback:
1. Overall: 2–3 sentences on my fluency and how clearly I expressed my ideas.
2. My 5 most important mistakes: what I said → a better version → a short reason.
3. 5 more natural expressions I could have used, each with an example.
4. Pronunciation notes only if you have enough voice data; otherwise skip.
5. One thing to focus on next time to move toward B2.

Start with a short greeting and the first question.
```

**Câu hỏi baseline cố định:** "Describe a typical day in your life, and tell me one thing you would like to change about it and why."

### 3.4. Learning Progress

| # | Tính năng | Mục đích | Cách hoạt động | Ưu tiên |
|---|---|---|---|---|
| P1 | **Today Dashboard** | Biết ngay việc cần làm hôm nay | Checklist 3 bước: Review (số thẻ đến hạn) → Input (1 nội dung) → Speak (1 buổi). Kèm các banner nhắc (ghi âm, backup) | Must |
| P2 | **Streak** | Khuyến khích học đều | Một ngày được tính khi hoàn thành ít nhất một trong ba hoạt động. Hiện số ngày liên tục hiện tại và kỷ lục | Must |
| P3 | **Study Time** | Theo dõi thời gian học | Thời gian phiên flashcard được tính tự động. Input và Speaking dùng số phút người học ghi. Hiện thời gian hôm nay, tuần này và tổng | Must |
| P4 | **Vocabulary Stats** | Theo dõi kho từ | Learned / Remembered / Due / New | Must |
| P5 | **Reading Stats** | Theo dõi tiến độ Reading | Số nội dung đã hoàn thành, phân bổ theo topic, số từ đã lưu từ nội dung | Must |
| P6 | **Speaking Stats** | Theo dõi tiến độ Speaking | Số buổi, số topic đã luyện, số bản ghi âm, ngày ghi âm tiếp theo | Must |
| P7 | **Activity History** | Xem lại hoạt động gần đây | Danh sách theo thời gian: phiên review, bài đã đọc, buổi nói, ghi âm | Must |
| P8 | **Review History** | Hiểu quá trình nhớ một từ | Mỗi lần ôn đều được lưu (ngày, đánh giá). Word Detail hiện số lần nhớ/quên, ngày ôn tiếp theo | Must (lưu) / Should (hiển thị chi tiết) |
| P9 | **Heatmap / Charts** | Trực quan hoá | Lịch hoạt động kiểu GitHub | Could |

### 3.5. Data Management & Backup

| # | Tính năng | Mục đích | Cách hoạt động | Ưu tiên |
|---|---|---|---|---|
| D1 | **PWA cài lên Home Screen, chạy offline** | Dùng như app trên iPhone | Mở từ Home Screen, toàn màn hình, chức năng cốt lõi chạy không cần mạng | Must |
| D2 | **Local-first Storage** | Dữ liệu nằm trên thiết bị | IndexedDB. Xin quyền lưu trữ bền vững nếu trình duyệt hỗ trợ | Must |
| D3 | **Export Full Backup** | Sao lưu toàn bộ | Một file JSON `fileType: "app-backup"`: từ vựng, tiến độ SRS, review log, content library, speaking log, cài đặt. Tuỳ chọn **kèm hoặc không kèm ghi âm** | Must |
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
    E --> F[Learn New: tối đa 10 từ]
    F --> G[2. Input: đọc, xem, nghe]
    G --> H[Quick Capture từ mới]
    H --> G
    G --> I[Mark as Done]
    I --> J[3. Speak: chọn topic]
    J --> K[Copy Prompt, mở ChatGPT]
    K --> L[Log Session]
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
    E --> X[Mark as Done: số phút, ý chính, quan điểm tác giả]
    X --> Y[Cập nhật Reading Progress]
```

### 4.5. Speaking Practice và ghi âm định kỳ

```mermaid
flowchart TD
    A[Speak] --> B[Chọn topic]
    B --> C[Topic Detail: focus, prompt]
    C --> D[Copy Prompt]
    D --> E[Open ChatGPT]
    E --> F[Paste prompt, nói bằng Voice mode]
    F --> G[Nói END, nhận feedback dạng text]
    G --> H[Quay lại app]
    H --> I[Log Session: số phút, ghi chú feedback]
    I --> J[Cập nhật Speaking Progress]
    R[Banner: đã 30 ngày] --> S[Monthly Recording]
    S --> T[Đọc câu hỏi baseline cố định]
    T --> U[Ghi âm 60 giây]
    U --> V[Lưu, nghe so sánh với bản trước]
```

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
3. **Copy Prompt → ChatGPT → Log Session (4.5):** toàn bộ giá trị của phần Speaking.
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

    T4 --> L4[Topic List]
    L4 --> TD4[Topic Detail: prompt, Copy, Open ChatGPT, Log Session]
    T4 --> REC[Monthly Recording: ghi âm, danh sách, so sánh]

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
| Vocabulary | V1 · V2 · V3 · V4 · V5 · V6 · V7 · V8 |
| Input | I1 · I2 · I3 · I4 |
| Speaking | S1 · S2 · S3 · S4 · S5 · S6 · S7 · S8 |
| Progress | P1 · P2 · P3 · P4–P6 · P7 · P8 (lưu) |
| Data | D1 · D2 · D3 · D4 · D5 · D6 |

### Thứ tự build
1. Vocabulary + Backup.
2. Input + Speaking.
3. Today + Progress.
4. v1.1: Should-have theo thứ tự V9 TTS → I6 Paste-to-Read → I5 YouTube Embed → S9 Save Expression → V11 Vocab Generator Prompt → I9 Discussion Prompt → còn lại.

### Quyết định sản phẩm và giả định
- **Chỉ My Words được đưa vào học.** All Words là kho tham khảo.
- **SM-2 thay vì FSRS** cho MVP.
- **Restore = thay thế toàn bộ, có xác nhận.** Không merge ở v1.0.
- **Thời gian Input và Speaking do người học tự ghi.**
- **Rủi ro chính là mất dữ liệu** khi xoá app hoặc dữ liệu Safari. Biện pháp: Backup Reminder và lưu file vào iCloud Drive.

### Ngoài phạm vi v1.0
Tài khoản, cloud sync, AI API, chatbot trong app, chấm điểm phát âm, ngữ pháp, IELTS/TOEIC, mạng xã hội, gamification, push notification.

### Tiêu chí "MVP thành công" sau 30 ngày tự dùng
- Học ≥ 25/30 ngày, hầu hết các ngày không còn thẻ đến hạn tồn đọng.
- Tỉ lệ nhớ khi ôn (không bấm Again) khoảng 85–90%.
- ≥ 3 nội dung Input và ≥ 3 buổi Speaking mỗi tuần.
- Có 2 bản ghi âm để tự so sánh.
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

# Tạo file mẫu starter-vocab.json (B2–C1). Chạy: python english-app/tools/make_starter.py
import json, pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / "starter-vocab.json"

# (word, type, ipa, level, topic, tags, [(pos, vi, en, [(ex_en, ex_vi)])])
W = [
 ("mitigate", "word", "/ˈmɪtɪɡeɪt/", "C1", "Science and Technology", ["academic"],
  [("verb", "giảm nhẹ, làm dịu bớt", "to make something less harmful, serious or painful",
    [("Cities are planting trees to mitigate the effects of heatwaves.", "Các thành phố đang trồng cây để giảm nhẹ tác động của các đợt nắng nóng.")])]),
 ("undermine", "word", "/ˌʌndəˈmaɪn/", "C1", "Society and Culture", ["academic"],
  [("verb", "làm suy yếu, phá hoại dần", "to gradually make something weaker or less effective",
    [("Constant criticism can undermine a child's confidence.", "Bị chỉ trích liên tục có thể làm suy yếu sự tự tin của trẻ.")])]),
 ("plausible", "word", "/ˈplɔːzəbl/", "C1", "Psychology", ["academic"],
  [("adjective", "nghe có lý, hợp lý", "seeming likely to be true or reasonable",
    [("It's a plausible explanation, but there's no evidence for it.", "Đó là một lời giải thích nghe có lý, nhưng không có bằng chứng.")])]),
 ("ambiguous", "word", "/æmˈbɪɡjuəs/", "C1", "History and Education", ["academic"],
  [("adjective", "mơ hồ, có thể hiểu nhiều nghĩa", "having more than one possible meaning; not clear",
    [("The wording of the law is ambiguous.", "Cách diễn đạt của điều luật này mơ hồ.")])]),
 ("scrutiny", "word", "/ˈskruːtɪni/", "C1", "News and Current Affairs", ["academic"],
  [("noun", "sự xem xét kỹ lưỡng, giám sát chặt", "careful and detailed examination",
    [("The company's finances are under close scrutiny.", "Tình hình tài chính của công ty đang bị giám sát chặt chẽ.")])]),
 ("inevitable", "word", "/ɪnˈevɪtəbl/", "B2", "Society and Culture", ["academic"],
  [("adjective", "không thể tránh khỏi", "certain to happen and impossible to avoid",
    [("Some job losses are inevitable as technology changes.", "Một số việc làm bị mất là không thể tránh khỏi khi công nghệ thay đổi.")])]),
 ("profound", "word", "/prəˈfaʊnd/", "C1", "Personal Development", [],
  [("adjective", "sâu sắc, to lớn", "very great or intense; showing deep understanding",
    [("The internet has had a profound impact on how we learn.", "Internet đã tác động sâu sắc đến cách chúng ta học.")])]),
 ("nuance", "word", "/ˈnjuːɑːns/", "C1", "Society and Culture", [],
  [("noun", "sắc thái tinh tế", "a very small difference in meaning, feeling or tone",
    [("Translation often loses the nuances of the original.", "Bản dịch thường làm mất đi những sắc thái của bản gốc.")])]),
 ("advocate", "word", "/ˈædvəkeɪt/", "C1", "News and Current Affairs", ["academic"],
  [("verb", "ủng hộ, chủ trương", "to publicly support a particular policy or way of doing things",
    [("Many doctors advocate a four-day working week.", "Nhiều bác sĩ ủng hộ tuần làm việc bốn ngày.")]),
   ("noun", "người ủng hộ", "a person who publicly supports an idea or policy",
    [("She is a strong advocate of online education.", "Cô ấy là người ủng hộ mạnh mẽ giáo dục trực tuyến.")])]),
 ("compelling", "word", "/kəmˈpelɪŋ/", "C1", "Business and Economics", [],
  [("adjective", "thuyết phục, hấp dẫn", "so strong or interesting that you have to believe it or pay attention",
    [("The study offers compelling evidence that sleep affects memory.", "Nghiên cứu đưa ra bằng chứng thuyết phục rằng giấc ngủ ảnh hưởng đến trí nhớ.")])]),
 ("deteriorate", "word", "/dɪˈtɪəriəreɪt/", "C1", "Science and Technology", ["academic"],
  [("verb", "xấu đi, suy giảm", "to become worse",
    [("Air quality deteriorates sharply in winter.", "Chất lượng không khí xấu đi rõ rệt vào mùa đông.")])]),
 ("unprecedented", "word", "/ʌnˈpresɪdentɪd/", "C1", "News and Current Affairs", [],
  [("adjective", "chưa từng có", "never having happened or existed before",
    [("The pandemic caused unprecedented disruption.", "Đại dịch gây ra sự xáo trộn chưa từng có.")])]),
 ("resilience", "word", "/rɪˈzɪliəns/", "C1", "Psychology", [],
  [("noun", "khả năng phục hồi, sức bật", "the ability to recover quickly from difficulties",
    [("Resilience can be learned, not just inherited.", "Khả năng phục hồi có thể học được, không chỉ do bẩm sinh.")])]),
 ("bias", "word", "/ˈbaɪəs/", "B2", "Psychology", ["academic"],
  [("noun", "thiên kiến, định kiến", "a tendency to favour one person, group or idea unfairly",
    [("We all have unconscious biases.", "Ai trong chúng ta cũng có những thiên kiến vô thức.")])]),
 ("incentive", "word", "/ɪnˈsentɪv/", "B2", "Business and Economics", ["academic"],
  [("noun", "động lực, ưu đãi khuyến khích", "something that encourages a person to do something",
    [("Tax incentives encourage people to buy electric cars.", "Ưu đãi thuế khuyến khích người dân mua xe điện.")])]),
 ("trade-off", "word", "/ˈtreɪd ɒf/", "C1", "Business and Economics", [],
  [("noun", "sự đánh đổi", "a balance between two opposing things that you accept",
    [("There is always a trade-off between speed and quality.", "Luôn có sự đánh đổi giữa tốc độ và chất lượng.")])]),
 ("notion", "word", "/ˈnəʊʃn/", "B2", "History and Education", ["academic"],
  [("noun", "khái niệm, quan niệm", "an idea or belief about something",
    [("The author challenges the notion that talent is fixed.", "Tác giả thách thức quan niệm rằng tài năng là cố định.")])]),
 ("prevalent", "word", "/ˈprevələnt/", "C1", "Science and Technology", ["academic"],
  [("adjective", "phổ biến, thịnh hành", "existing very commonly at a particular time or place",
    [("Anxiety is increasingly prevalent among teenagers.", "Lo âu ngày càng phổ biến ở thanh thiếu niên.")])]),
 ("contend", "word", "/kənˈtend/", "C1", "History and Education", ["academic"],
  [("verb", "cho rằng, khẳng định (trong tranh luận)", "to say that something is true, especially in an argument",
    [("Critics contend that the policy will increase inequality.", "Những người chỉ trích cho rằng chính sách này sẽ làm gia tăng bất bình đẳng.")])]),
 ("albeit", "word", "/ˌɔːlˈbiːɪt/", "C1", "History and Education", ["academic", "linking"],
  [("conjunction", "mặc dù, dù là", "although",
    [("The economy is growing, albeit slowly.", "Nền kinh tế đang tăng trưởng, dù là chậm.")])]),
 ("hence", "word", "/hens/", "C1", "History and Education", ["academic", "linking"],
  [("adverb", "do đó, vì vậy", "for this reason",
    [("The data was incomplete, hence the confusion.", "Dữ liệu không đầy đủ, do đó mới có sự nhầm lẫn.")])]),
 ("arguably", "word", "/ˈɑːɡjuəbli/", "C1", "Society and Culture", ["hedging"],
  [("adverb", "có thể nói là", "used when giving an opinion that you think could be proved",
    [("She is arguably the best writer of her generation.", "Có thể nói cô ấy là nhà văn giỏi nhất thế hệ mình.")])]),

 ("pose a threat", "collocation", "", "C1", "News and Current Affairs", ["collocation"],
  [("", "gây ra mối đe doạ", "to be a possible danger to something",
    [("Rising sea levels pose a serious threat to coastal cities.", "Mực nước biển dâng gây ra mối đe doạ nghiêm trọng cho các thành phố ven biển.")])]),
 ("draw a conclusion", "collocation", "", "B2", "History and Education", ["collocation"],
  [("", "rút ra kết luận", "to decide what you believe after considering the facts",
    [("It's too early to draw any conclusions from the data.", "Còn quá sớm để rút ra bất kỳ kết luận nào từ dữ liệu.")])]),
 ("bear in mind", "collocation", "", "B2", "Personal Development", ["collocation", "speaking"],
  [("", "ghi nhớ, lưu ý", "to remember a fact that may be important",
    [("Bear in mind that prices may change.", "Hãy lưu ý rằng giá có thể thay đổi.")])]),
 ("widespread concern", "collocation", "", "C1", "News and Current Affairs", ["collocation"],
  [("", "mối lo ngại lan rộng", "worry felt by many people",
    [("The decision has caused widespread concern among parents.", "Quyết định này gây ra mối lo ngại lan rộng trong giới phụ huynh.")])]),
 ("a growing body of evidence", "collocation", "", "C1", "Science and Technology", ["collocation", "academic"],
  [("", "ngày càng nhiều bằng chứng", "an increasing amount of evidence",
    [("A growing body of evidence links social media to poor sleep.", "Ngày càng nhiều bằng chứng cho thấy mạng xã hội liên quan đến giấc ngủ kém.")])]),

 ("come up with", "phrasal verb", "", "B2", "Business and Economics", ["phrasal verb", "speaking"],
  [("phrasal verb", "nghĩ ra, đưa ra (ý tưởng)", "to think of an idea, plan or answer",
    [("We need to come up with a better solution.", "Chúng ta cần nghĩ ra một giải pháp tốt hơn.")])]),
 ("account for", "phrasal verb", "", "C1", "Business and Economics", ["phrasal verb", "academic"],
  [("phrasal verb", "chiếm (tỉ lệ)", "to form a particular amount or part of something",
    [("Young people account for 40% of online shoppers.", "Người trẻ chiếm 40% người mua sắm trực tuyến.")]),
   ("phrasal verb", "giải thích (nguyên nhân)", "to be the explanation for something",
    [("Stress may account for his poor performance.", "Căng thẳng có thể giải thích cho kết quả kém của anh ấy.")])]),
 ("rule out", "phrasal verb", "", "C1", "News and Current Affairs", ["phrasal verb"],
  [("phrasal verb", "loại trừ (khả năng)", "to decide that something is not possible",
    [("Police have not ruled out the possibility of fraud.", "Cảnh sát chưa loại trừ khả năng gian lận.")])]),
 ("brush up on", "phrasal verb", "", "B2", "Personal Development", ["phrasal verb", "speaking"],
  [("phrasal verb", "ôn lại, trau dồi lại", "to practise and improve a skill you have not used for a while",
    [("I need to brush up on my English before the trip.", "Tôi cần trau dồi lại tiếng Anh trước chuyến đi.")])]),
 ("give rise to", "phrasal verb", "", "C1", "Science and Technology", ["phrasal verb", "academic"],
  [("phrasal verb", "gây ra, làm nảy sinh", "to cause something to happen or exist",
    [("The new law gave rise to a heated debate.", "Luật mới làm nảy sinh một cuộc tranh luận gay gắt.")])]),
 ("weigh up", "phrasal verb", "", "C1", "Personal Development", ["phrasal verb", "speaking"],
  [("phrasal verb", "cân nhắc", "to consider the advantages and disadvantages of something",
    [("You should weigh up the pros and cons before you decide.", "Bạn nên cân nhắc ưu và nhược điểm trước khi quyết định.")])]),

 ("a double-edged sword", "idiom", "", "C1", "Science and Technology", ["idiom", "speaking"],
  [("", "con dao hai lưỡi", "something that has both advantages and disadvantages",
    [("Social media is a double-edged sword for teenagers.", "Mạng xã hội là con dao hai lưỡi đối với thanh thiếu niên.")])]),
 ("the tip of the iceberg", "idiom", "", "C1", "News and Current Affairs", ["idiom"],
  [("", "phần nổi của tảng băng", "a small part of a much larger problem",
    [("The reported cases are just the tip of the iceberg.", "Những vụ được báo cáo chỉ là phần nổi của tảng băng.")])]),
 ("on the fence", "idiom", "", "B2", "Society and Culture", ["idiom", "speaking"],
  [("", "lưỡng lự, chưa đứng về phía nào", "not able to decide between two choices",
    [("I'm still on the fence about remote work.", "Tôi vẫn còn lưỡng lự về chuyện làm việc từ xa.")])]),
 ("food for thought", "idiom", "", "B2", "Personal Development", ["idiom", "speaking"],
  [("", "điều đáng suy ngẫm", "something worth thinking about carefully",
    [("The article gave me a lot of food for thought.", "Bài báo cho tôi nhiều điều đáng suy ngẫm.")])]),

 ("to some extent", "expression", "", "B2", "Society and Culture", ["speaking", "hedging"],
  [("", "ở một mức độ nào đó", "partly, but not completely",
    [("I agree with you to some extent, but...", "Tôi đồng ý với bạn ở một mức độ nào đó, nhưng...")])]),
 ("that being said", "expression", "", "C1", "Society and Culture", ["speaking", "linking"],
  [("", "dù vậy, nói vậy nhưng", "used to introduce an opposite point after what was just said",
    [("The job pays well. That being said, the hours are long.", "Công việc trả lương tốt. Dù vậy, giờ làm rất dài.")])]),
 ("it's worth noting that", "expression", "", "C1", "History and Education", ["speaking", "academic"],
  [("", "điều đáng chú ý là", "used to point out an important fact",
    [("It's worth noting that the study only included adults.", "Điều đáng chú ý là nghiên cứu chỉ gồm người trưởng thành.")])]),
]

import sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from starter_extra import X
from starter_extra2 import Y

# Chuyển các mục một-nghĩa sang cùng định dạng với W
for word, typ, ipa, level, topic, tags, pos, vi, en, ex_en, ex_vi in X + Y:
    W.append((word, typ, ipa, level, topic, tags, [(pos, vi, en, [(ex_en, ex_vi)])]))

# Bỏ từ trùng (không phân biệt hoa thường), giữ mục đầu tiên
seen, uniq = set(), []
for item in W:
    key = item[0].lower()
    if key not in seen:
        seen.add(key)
        uniq.append(item)
W = uniq

words = []
for word, typ, ipa, level, topic, tags, senses in W:
    words.append({
        "word": word, "type": typ, "ipa": ipa, "level": level, "topic": topic, "tags": tags,
        "senses": [{"pos": p, "meaningVi": vi, "definitionEn": en, "examples": [{"en": a, "vi": b} for a, b in ex]} for p, vi, en, ex in senses],
        "image": "", "audio": "",
    })

OUT.write_text(json.dumps({"fileType": "vocab-list", "version": 1, "words": words}, ensure_ascii=False, indent=2), encoding="utf-8")
print(len(words), "words ->", OUT)

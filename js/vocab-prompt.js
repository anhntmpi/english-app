// Prompt nhờ ChatGPT lọc từ vựng từ transcript, trả về đúng định dạng vocab-list của app.

export function buildVocabPrompt(transcript, { count = 12, title = '' } = {}) {
  return `You are helping a Vietnamese learner (English level B2, aiming for C1) build a vocabulary list from a text.

Source${title ? `: "${title}"` : ''}

Task:
- Read the transcript below and pick the ${count} most useful items for me to learn.
- Choose words, collocations, phrasal verbs, idioms or expressions at B2-C1 level that I am likely NOT to know yet.
- Skip easy words (A1-B1), proper nouns, and very rare or topic-specific terms I will rarely meet again.
- Prefer items that are common in real speech and writing.

Output rules:
- Reply with ONLY one JSON object, no explanation, no markdown code fence.
- Use exactly this format:

{
  "fileType": "vocab-list",
  "version": 1,
  "words": [
    {
      "word": "base form of the word or phrase",
      "type": "word | collocation | phrasal verb | idiom | expression",
      "ipa": "/.../",
      "level": "B2 or C1",
      "senses": [
        {
          "pos": "noun | verb | adjective | ...",
          "meaningVi": "short Vietnamese meaning that fits THIS text",
          "definitionEn": "simple English definition",
          "examples": [{ "en": "one new example sentence", "vi": "Vietnamese translation" }]
        }
      ],
      "context": "the exact sentence copied from the transcript that contains this item"
    }
  ]
}

- "word" is the base form (e.g. "procrastinate", not "procrastinating").
- "context" must be copied word for word from the transcript.
- Give only the meaning used in this text, one sense per item.

Transcript:
"""
${transcript.trim()}
"""`;
}

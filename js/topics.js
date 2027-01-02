// Chủ đề Speaking B1 → B2 và master prompt dùng chung.

export const BASELINE_QUESTION = 'Describe a typical day in your life, and tell me one thing you would like to change about it and why.';
export const CHATGPT_URL = 'https://chatgpt.com/';

const F = {
  opinion: 'give and justify an opinion with reasons and examples',
  compare: 'compare past and present, or two options',
  argue: 'argue for and against, then reach a conclusion',
  describe: 'describe and explain in detail',
  story: 'tell a story with clear sequence and feelings',
  hypo: 'talk about hypothetical situations (if I could..., I would...)',
  problem: 'describe a problem and suggest solutions',
  plan: 'talk about future plans and expectations',
};

const T = (id, category, title, focus) => ({ id, category, title, focus });

export const TOPICS = [
  T('daily-routine', 'Daily Life', 'Your ideal weekend versus your real weekend', F.compare),
  T('habit-change', 'Daily Life', 'A habit you want to change', F.describe),
  T('food-culture', 'Daily Life', 'How eating habits in Vietnam are changing', F.compare),
  T('home-city', 'Daily Life', 'What makes a city a good place to live', F.opinion),
  T('memorable-trip', 'Daily Life', 'A trip that taught you something', F.story),

  T('work-life', 'Work', 'Your ideal work-life balance', F.opinion),
  T('remote-work', 'Work', 'Working from home: pros and cons', F.argue),
  T('good-manager', 'Work', 'What makes a good manager', F.describe),
  T('work-mistake', 'Work', 'A mistake at work and what you learned', F.story),
  T('career-plan', 'Work', 'Where you see your career in five years', F.plan),

  T('ai-thinking', 'Technology', 'Is AI making us lazier thinkers?', F.opinion),
  T('phone-addiction', 'Technology', 'Are we too dependent on our phones?', F.problem),
  T('tech-kids', 'Technology', 'Should children have smartphones?', F.argue),
  T('online-learning', 'Technology', 'Online learning versus classroom learning', F.compare),

  T('social-media-friends', 'Society', 'How social media changed friendships', F.compare),
  T('cars-city', 'Society', 'Should cities ban cars from the centre?', F.argue),
  T('generation-gap', 'Society', 'The gap between your generation and your parents\'', F.compare),
  T('money-happiness', 'Society', 'Can money buy happiness?', F.opinion),
  T('environment', 'Society', 'What ordinary people can do about climate change', F.problem),
  T('education-system', 'Society', 'One thing you would change in the education system', F.problem),

  T('stress', 'Psychology', 'How you deal with stress', F.describe),
  T('motivation', 'Psychology', 'Why people give up on their goals', F.problem),
  T('introvert', 'Psychology', 'Are you more of an introvert or an extrovert?', F.describe),
  T('decision', 'Psychology', 'A difficult decision you made', F.story),

  T('success', 'Opinion & Debate', 'What does success mean to you?', F.opinion),
  T('fame', 'Opinion & Debate', 'Would you like to be famous?', F.argue),
  T('tradition', 'Opinion & Debate', 'Which traditions should we keep, and which should we drop?', F.argue),

  T('another-country', 'Hypothetical', 'If you could live in another country for a year', F.hypo),
  T('time-travel', 'Hypothetical', 'If you could change one decision in your past', F.hypo),
  T('no-internet', 'Hypothetical', 'A month without the internet', F.hypo),
];

export const CATEGORIES = [...new Set(TOPICS.map((t) => t.category))];
export const topicById = (id) => TOPICS.find((t) => t.id === id);

export function buildPrompt(t) {
  return `You are my English speaking preparation coach. My current level is B1–B2 and my goal is fluent, natural B2 speaking.

Topic: ${t.title}
Speaking focus: ${t.focus}

Help me prepare, but do NOT run a full speaking session.
1. Give me 3 useful angles or ideas I could discuss.
2. Ask me 3 short planning questions, one at a time, to help me develop my own opinions and examples.
3. Suggest 3–5 natural everyday expressions that fit this topic, with short examples.
4. Finish with one challenging follow-up question I can take to my speaking practice.

Do not write a full model answer for me. Keep the language natural and accessible at B1–B2 level. Encourage me to use my own experience.`;
}

export function buildInputDiscussionPrompt(content) {
  const expressions = Array.isArray(content.expressions) ? content.expressions : [];
  const questions = Array.isArray(content.discussionQuestions) ? content.discussionQuestions : [];
  return `You are helping me prepare to discuss something I have just read or watched. My goal is fluent, natural B2 speaking.

CONTENT: ${content.title || 'Untitled'}
TOPIC: ${content.topic || 'General'}
MAIN IDEA / AUTHOR'S VIEWPOINT: ${content.summary || 'Not provided'}

DISCUSSION QUESTIONS:
${questions.length ? questions.map((q, i) => `${i + 1}. ${q}`).join('\n') : 'Create 3 thoughtful discussion questions based on the content.'}

CHALLENGE QUESTION: ${content.challengeQuestion || 'Add one question that challenges a reasonable opinion.'}

USEFUL EXPRESSIONS FROM THIS CONTENT:
${expressions.length ? expressions.map((x) => `- ${x}`).join('\n') : '- Suggest up to 5 natural expressions that are useful for discussing this topic.'}

Help me prepare, not memorize. First ask me which question I want to discuss. Then help me develop my own ideas using reasons, examples and comparisons. Do not give me a full model answer. Keep your language natural and accessible at B1–B2 level. Do not correct me unless I ask.`;
}

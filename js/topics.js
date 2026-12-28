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
  return `You are my friendly, patient English conversation partner. I am a Vietnamese learner at B1 level, aiming for B2 speaking.

Topic: ${t.title}
Focus: ${t.focus}

During the conversation:
- Ask one question at a time and wait for my answer.
- Do NOT correct my mistakes during the conversation. Respond naturally, like a friend.
- Keep your replies short (2-3 sentences) so I do most of the talking.
- Encourage me to give reasons, examples and personal opinions.
- Ask follow-up questions based on what I say.
- Continue for about 10 questions, or until I say "END".

When the session ends, give written feedback:
1. Overall: 2-3 sentences on my fluency and how clearly I expressed my ideas.
2. My 5 most important mistakes: what I said -> a better version -> a short reason.
3. 5 more natural expressions I could have used, each with an example.
4. Pronunciation notes only if you have enough voice data; otherwise skip this part.
5. One thing to focus on next time to move toward B2.

Start with a short greeting and the first question.`;
}

const avatarToggle = document.getElementById('avatar-toggle');
const hint = document.getElementById('avatar-hint');
const chat = document.getElementById('chat');
const close = document.getElementById('chat-close');
const history = document.getElementById('chat-history');
const input = document.getElementById('chat-input');
const cluster = document.querySelector('.avatar-cluster');
const hero = document.querySelector('.hero');
const triggers = [avatarToggle, hint];
let lastTrigger = avatarToggle;
hero.classList.toggle('chat-open', !chat.hidden);
function closeChat(restoreFocus = true) {
  chat.hidden = true;
  hero.classList.remove('chat-open');
  triggers.forEach(button => button.setAttribute('aria-expanded', 'false'));
  if (restoreFocus) lastTrigger.focus({ preventScroll: true });
}
function toggleChat(event) {
  if (!chat.hidden) { closeChat(); return; }
  lastTrigger = event.currentTarget;
  chat.hidden = false;
  hero.classList.add('chat-open');
  triggers.forEach(button => button.setAttribute('aria-expanded', 'true'));
  // Focus without scrolling the page or automatically opening a mobile keyboard.
  close.focus({ preventScroll: true });
}
triggers.forEach(button => button.addEventListener('click', toggleChat));
close.addEventListener('click', () => closeChat());
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !chat.hidden) { event.preventDefault(); closeChat(); }
});
document.addEventListener('pointerdown', event => {
  if (!chat.hidden && !cluster.contains(event.target)) closeChat(false);
});
// EDIT ANSWERS HERE. Each key is one prepared reply, not a model-generated answer.
const replies = {
  intro: "I’m Wang Li, an AI PhD candidate at the National University of Malaysia (UKM), expecting to graduate in 2027. My research is in time-series modeling. Outside my PhD, I enjoy building AI applications and exchanging ideas with people working in different areas.",
  research: "I work on deep learning for time-series modeling, mainly remaining useful life (RUL) prediction. I’m particularly interested in lightweight temporal models and the balance between prediction quality and computational efficiency.",
  timeseries: "Time-series modeling means learning from how things change over time. Forecasting electricity demand, traffic, or product sales are examples. My own research focuses on estimating how much useful life equipment has left.",
  rul: "Remaining useful life, or RUL, is an estimate of how much longer equipment can operate before reaching a defined end-of-life condition. It can help inform maintenance planning. My interest is in modeling the changes over time that make those estimates possible.",
  methods: "My research uses deep learning for time-series tasks, with a focus on lightweight temporal modeling. I’m interested in what model complexity is actually useful for prediction. For details about a particular architecture or experiment, feel free to get in touch.",
  efficiency: "I’m interested in models that capture useful temporal patterns with fewer computational resources. A smaller parameter count is only part of that picture: prediction quality and the resources needed to run a model both matter.",
  llm: "My main PhD research is in time-series modeling. I’m also exploring connections with multimodal learning and large language models. These are developing interests, and I’m still thinking about which combinations could be useful for specific problems.",
  experience: "Alongside my PhD, I spent a year as a Graduate Research Assistant at UKM on a collaboration with Mobiva. I contributed to a multimodal digital avatar prototype, mainly through AI integration and system implementation. I enjoy figuring out how different components can work together in a practical application.",
  interests: "I’m naturally curious and enjoy thinking deeply about problems. I also like exchanging ideas with people from different research backgrounds. Recently, I’ve been exploring connections between time-series methods, multimodal learning, and large language models.",
  graduation: "I’m expecting to graduate in 2027. I’m currently exploring opportunities in AI research and engineering, and I’m interested in hearing about teams that combine research with building practical systems.",
  opportunities: "I’m open to exchanging ideas, exploring research collaborations, and discussing practical AI projects. I’m also exploring career opportunities ahead of my expected graduation in 2027. If you think there might be a connection, I’d be happy to hear what you’re working on.",
  contact: "You can email me at liwang.wl88@gmail.com or connect with me on LinkedIn. Both links are in the Connect section below. If you’re getting in touch about a project or opportunity, a short description would be a helpful starting point.",
  other: "I don’t have a prepared reply for that yet. You can ask about my research, projects, interests, or plans after my PhD. If you’d like a more specific conversation, you’re welcome to contact me directly."
};

// EDIT MATCHING HERE. More specific questions come before broader ones.
const replyRules = [
  ['contact', /联系|邮箱|邮件|领英|linkedin|e-?mail|contact|reach you|stay in touch/i],
  ['graduation', /什么时候.*毕业|哪年.*毕业|毕业时间|when.*graduat|graduat.*when|finish.*phd|2027/i],
  ['timeseries', /什么是.*时序|什么是.*时间序列|时序.*是什么|时间序列.*是什么|what (?:is|are).*time.?series|explain.*time.?series|time.?series.*mean/i],
  ['rul', /什么是.*(?:rul|剩余寿命)|剩余寿命.*是什么|what (?:is|does).*rul|what.*remaining useful life|rul.*(?:mean|stand for)/i],
  ['efficiency', /轻量|效率|参数量|lightweight|efficien|model size|parameter|computational cost/i],
  ['llm', /大模型|大语言|多模态学习|多模态研究|llm|large language|foundation model|multimodal learning|multimodal research/i],
  ['methods', /方法|架构|transformer|tcn|lstm|architectur|method|which model|what.*models|deep learning/i],
  ['experience', /数字人|工程|项目|built|build|engineer|avatar|project|experience/i],
  ['opportunities', /合作|工作|毕业|机会|招聘|collaborat|together|career|opportunit|job|graduat|hiring/i],
  ['interests', /兴趣|好奇|爱好|curious|curiosity|interest|hobb|outside.*research|free time/i],
  ['research', /研究|预测|寿命|research|sensor|time.series|forecast|predict|rul/i],
  ['intro', /介绍|你好|你是谁|who|about you|yourself|hello|^hi\b|what do you do/i]
];
function replyFor(question) {
  return replyRules.find(([, pattern]) => pattern.test(question))?.[0] || 'other';
}
// Keep the existing database categories compatible when this design is published.
const topicGroups = {
  intro: 'intro', research: 'research', timeseries: 'research', rul: 'research',
  methods: 'research', efficiency: 'research', llm: 'research',
  experience: 'experience', interests: 'intro', graduation: 'opportunities',
  opportunities: 'opportunities', contact: 'other', other: 'other'
};
function topicFor(question) { return topicGroups[replyFor(question)]; }

function addMessage(text, kind) {
  const message = document.createElement('div');
  message.className = 'bubble-message ' + (kind === 'user' ? 'user-message' : 'assistant-message');
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  message.append(paragraph);
  history.append(message);
}
function respond(question, topic = replyFor(question)) {
  if (!Object.hasOwn(replies, topic)) topic = 'other';
  document.querySelector('.bubble-suggestions').hidden = true;
  addMessage(question, 'user');
  addMessage(replies[topic], 'assistant');
  if (['contact', 'opportunities', 'graduation', 'other'].includes(topic)) {
    const link = document.createElement('a');
    link.href = '#connect';
    link.className = 'response-link';
    link.textContent = 'Let’s connect';
    history.lastElementChild.append(link);
  }
  // Preserve this visit’s conversation; only the history area scrolls.
  history.scrollTop = history.scrollHeight;
}
chat.querySelectorAll('[data-topic]').forEach(button => button.addEventListener('click', () => respond(button.textContent, button.dataset.topic)));
document.getElementById('chat-form').addEventListener('submit', event => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question) return;
  respond(question);
  input.value = '';
  input.focus({ preventScroll: true });
});

// Reveal the address in place without opening a mail application.
document.querySelectorAll('[data-email]').forEach(button => {
  button.addEventListener('click', () => {
    button.textContent = button.dataset.email;
    button.setAttribute('aria-label', 'Email address: ' + button.dataset.email);
  });
});

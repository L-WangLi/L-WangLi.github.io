(() => {
  'use strict';
  const endpoint = window.VISITOR_EVENTS_CONFIG?.endpoint;
  if (typeof endpoint !== 'string' || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/functions\/v1\/visitor-events$/.test(endpoint)) return;
  if (!window.crypto?.randomUUID) return;

  let sessionId;
  function getSession() {
    if (sessionId) return sessionId;
    try {
      const saved = sessionStorage.getItem('wl-question-session');
      sessionId = /^[0-9a-f-]{36}$/i.test(saved || '') ? saved : crypto.randomUUID();
      sessionStorage.setItem('wl-question-session', sessionId);
    } catch { sessionId = crypto.randomUUID(); }
    return sessionId;
  }

  let sentInWindow = 0;
  let windowStarted = Date.now();
  function record(eventType, topic, question) {
    if (typeof question !== 'string' || !question.trim()) return;
    const now = Date.now();
    if (now - windowStarted >= 60000) { sentInWindow = 0; windowStarted = now; }
    if (sentInWindow >= 12) return;
    sentInWindow += 1;
    const payload = {
      id: crypto.randomUUID(),
      session_id: getSession(),
      event_type: eventType,
      topic,
      question: [...question.trim()].slice(0, 600).join(''),
    };
    // Analytics must never interrupt the visible conversation or print its text.
    try {
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true }).catch(() => {});
    } catch { /* The conversation keeps working offline or with blocked requests. */ }
  }

  const topics = new Set(['intro', 'research', 'experience', 'opportunities', 'other']);
  document.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('#chat [data-topic]') : null;
    if (button && topics.has(button.dataset.topic)) record('suggestion_click', button.dataset.topic, button.textContent);
  }, true);

  document.addEventListener('submit', event => {
    if (!(event.target instanceof HTMLFormElement) || event.target.id !== 'chat-form') return;
    const input = document.getElementById('chat-input');
    if (!(input instanceof HTMLInputElement)) return;
    const question = input.value.trim();
    const topic = typeof topicFor === 'function' ? topicFor(question) : 'other';
    record('question_submitted', topics.has(topic) ? topic : 'other', question);
  }, true);
})();

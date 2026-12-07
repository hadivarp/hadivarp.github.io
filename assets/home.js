// Two jobs: bring each section's parts in as it arrives, and run the evidence
// panel. Neither is required for the page to be readable; the content is in
// the HTML and the panel announces itself only once its data has loaded.

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- entrances ---------- */

const rising = document.querySelectorAll('.rise');
if (reduced || !('IntersectionObserver' in window)) {
  rising.forEach((el) => el.classList.add('is-in'));
} else {
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const group = [...entry.target.parentElement.querySelectorAll('.rise')];
      entry.target.style.transitionDelay = `${Math.min(group.indexOf(entry.target), 5) * 70}ms`;
      entry.target.classList.add('is-in');
      seen.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  rising.forEach((el) => seen.observe(el));
  // the first screen should not wait for a scroll
  requestAnimationFrame(() => {
    document.querySelectorAll('.hero .rise').forEach((el, i) => {
      el.style.transitionDelay = `${i * 80}ms`;
      el.classList.add('is-in');
    });
  });
}

/* ---------- the evidence panel ---------- */

const panel = document.getElementById('evidence');

function esc(s) {
  return String(s).replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
}

function short(value) {
  const text = typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);
  return text.length > 120 ? `${text.slice(0, 117)}…` : text;
}

function label(id) {
  return id.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

function render(rule, detail) {
  const lines = rule.evidence.length
    ? rule.evidence.map((e) => `<code class="ev-field"><span class="k">${esc(e.field)}</span> = ${esc(short(e.value))}</code>`).join('')
    : '';
  detail.innerHTML = `
    <h4>${esc(label(rule.id))}</h4>
    <p>${esc(rule.why)}</p>
    ${lines}
    ${rule.evidence.length ? `<p class="ev-source">Read from ${esc(rule.evidence[0].source)}</p>` : ''}
  `;
}

async function start() {
  if (!panel) return;
  let data;
  try {
    data = await (await fetch('assets/evidence.json')).json();
  } catch {
    return; // the brief above already shows the same thing
  }

  const list = panel.querySelector('.ev-rules');
  const detail = panel.querySelector('.ev-detail');
  panel.querySelector('.ev-name').textContent = data.pool;
  panel.querySelector('.ev-score').textContent =
    `${data.verdict} · ${data.score} of 100 · ${Math.round(data.coverage * 100)}% of rules ran`;

  const buttons = data.rules.map((rule) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    const state = rule.fired ? `+${rule.points}` : rule.evidence.length ? 'clear' : 'no data';
    button.innerHTML = `<span>${esc(label(rule.id))}</span><span class="ev-pts">${state}</span>`;
    button.addEventListener('click', () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      button.setAttribute('aria-pressed', 'true');
      render(rule, detail);
    });
    li.append(button);
    list.append(li);
    return button;
  });

  const first = data.rules.findIndex((r) => r.fired);
  buttons[first < 0 ? 0 : first].click();
}

start();

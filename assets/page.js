/* Two things: the live wallet read in the hero, and the motion layer. */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- the live thing: read a wallet, here, before anything is paid ---------- */
const ETH_API = 'https://eth.blockscout.com/api/v2';
const SOL_RPC = 'https://solana-rpc.publicnode.com';
const DASH = 'https://hadivarp.github.io/onchain-portfolio-dashboard/';
const usd = (n) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
const amt = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 4 });

function setOut(html) { $('#out').innerHTML = html; }

function detect(a) {
  const s = (a || '').trim();
  if (/^0x[0-9a-fA-F]{40}$/.test(s)) return 'ethereum';
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) return 'solana';
  return null;
}

async function read(addr) {
  const chain = detect(addr);
  if (!chain) { setOut('That is not an Ethereum (0x…) or Solana address.'); return; }
  setOut('Reading the chain…');

  const more = `<a href="${DASH}#${addr}">Open the full dashboard &#8594;</a>`;
  try {
    if (chain === 'ethereum') {
      // one request: the native balance and its rate. The deep read (tokens, dust, history)
      // is the dashboard's job and takes several megabytes; a hero should answer at once.
      const meta = await fetch(`${ETH_API}/addresses/${addr}`).then((r) => r.json());
      const rate = parseFloat(meta.exchange_rate) || 0;
      const eth = Number(BigInt(meta.coin_balance || '0')) / 1e18;
      setOut(`<strong>${amt(eth)} ETH</strong> ${rate ? '· ' + usd(eth * rate) + ' ' : ''}held at this address. ${more}`);
    } else {
      const r = await fetch(SOL_RPC, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getBalance', params: [addr] }),
      }).then((x) => x.json());
      if (r.error) throw new Error(r.error.message);
      const sol = (r.result?.value ?? 0) / 1e9;
      const price = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd')
        .then((x) => x.json()).then((d) => d.solana?.usd ?? 0).catch(() => 0);
      setOut(`<strong>${amt(sol)} SOL</strong> ${price ? '· ' + usd(sol * price) + ' ' : ''}held at this address. ${more}`);
    }
  } catch (e) {
    setOut('The public RPC did not answer. Try again in a moment.');
  }
}

/* ---------- entrances: each part of a section, staggered ---------- */
function entrances() {
  const groups = $$('.moments-head, .moment, .runband h2, .runband video, .runband-cap, '
    + '.games-head, .games-sub, .gcard, '
    + '.pricing-left h2, .pricing-left p, .figure, .includes li, .pricing .action, '
    + '.contact-head, .contact-prompt, .contact-link, .contact-note, .contact-rows > div, .plate-row');

  // only what starts below the fold is hidden for an entrance; anything already on screen
  // is never animated out of view in the first place
  const below = groups.filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92);
  for (const el of below) el.classList.add('rise');

  if (!('IntersectionObserver' in window)) {
    for (const el of below) el.classList.add('in');
    return;
  }
  const reveal = (el, i = 0) => {
    el.style.transitionDelay = Math.min(i, 4) * 75 + 'ms';
    el.classList.add('in');
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const siblings = [...(e.target.parentElement?.children || [])].filter((c) => c.classList.contains('rise'));
      reveal(e.target, siblings.indexOf(e.target));
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  for (const el of below) io.observe(el);

  // a safety net: nothing on this page may depend on a scroll or an observer to be readable
  setTimeout(() => { for (const el of below) el.classList.add('in'); }, 1800);

  // the hero does not wait to be scrolled to
  for (const el of $$('.hero-object, .wordmark, .hero-line, .hero-terms')) {
    el.classList.add('rise');
    requestAnimationFrame(() => setTimeout(() => el.classList.add('in'), 60 + $$('.hero .rise').indexOf(el) * 85));
  }
}

/* ---------- wiring ---------- */
$('#lookup').addEventListener('submit', (e) => { e.preventDefault(); read($('#addr').value); });
entrances();

/* The widget reads a real wallet on load. The claim on this page is that the work runs and can
   be checked before any money moves, so the first screen had better do exactly that. */
read($('#addr').value);

/* SYNVIO marketing: header, menu, reveal, demo conversations, the price calculator and the live chat button.
   Plain script, no dependencies. Text is set with textContent only. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // header border once the page scrolls, mobile menu
  const top = $('.top');
  const onScroll = () => top && top.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, {passive: true}); onScroll();
  const menu = $('.menu'), nav = $('.nav');
  menu?.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', open); });
  nav?.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menu?.setAttribute('aria-expanded', 'false'); } });

  // sections fade in once
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'}) : null;
  $$('.reveal').forEach(n => io ? io.observe(n) : n.classList.add('seen'));

  // toast
  let toastTimer;
  const toast = text => {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = text; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.toggle('on', false), 3800);
  };

  // the live SYNVIO assistant (flow-widget.js, loaded at the end of the page) lives in a shadow root: open it by pressing its launcher
  let chatReady = false;
  addEventListener('synvio-flow-ready', () => { chatReady = true; });
  const launcher = () => { for (const n of document.body.children) { const b = n.shadowRoot?.querySelector('.launch'); if (b) return b; } return null; };
  const openChat = () => {
    const b = launcher();
    if (b) { if (getComputedStyle(b).display !== 'none') b.click(); return; }
    toast(chatReady ? 'The chat is open in the corner.' : 'The chat is still loading. Try again in a moment, or write to support@synviocore.xyz.');
  };
  $$('[data-chat]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openChat(); }));

  // scripted conversations (hero and Kaelia section)
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  function play(box, script, {loop = false} = {}) {
    let stopped = false; const timers = [];
    const wait = ms => new Promise(r => timers.push(setTimeout(r, reduced ? 0 : ms)));
    (async () => {
      do {
        box.replaceChildren();
        for (const step of script) {
          if (stopped) return;
          if (step.who === 'ai') { const t = make('div', 'typing'); t.append(make('span'), make('span'), make('span')); box.append(t); await wait(900); t.replaceWith(); }
          if (stopped) return;
          const m = make('div', 'msg ' + step.who);
          if (step.who === 'note') { m.append(make('b', '', '✓'), make('span', '', step.text)); }
          else m.textContent = step.text;
          if (step.swatches) { const s = make('div', 'swatches'); step.swatches.forEach(c => { const i = make('span'); i.style.background = c; s.append(i); }); m.append(s); }
          box.append(m);
          await wait(step.who === 'me' ? 900 : 1500);
        }
        await wait(5000);
      } while (loop && !stopped);
    })();
    return () => { stopped = true; timers.forEach(clearTimeout); };
  }
  const SCRIPTS = {
    hero: [
      {who: 'me', text: 'I run a small bike shop in Kraków. Can you set up a chat for my website?'},
      {who: 'ai', text: 'Of course. Paste a few lines about delivery, returns and opening hours, or your FAQ page, and I will write your assistant’s knowledge.'},
      {who: 'me', text: 'Here is our FAQ page…'},
      {who: 'note', text: 'Knowledge written · delivery, returns, servicing, hours'},
      {who: 'ai', text: 'Done. I matched the widget to your brand colours, and it hands chats to you during opening hours. Want the code for your site?', swatches: ['#1f3a5f', '#ff7a45', '#f4efe8']},
      {who: 'me', text: 'Yes please.'},
      {who: 'ai', text: 'One line: paste it before </body>. Your assistant is live.'},
    ],
    brand: [
      {who: 'me', text: 'Make the widget match my brand. Navy and orange, bottom-left.'},
      {who: 'ai', text: 'Here is what I will change: navy header, orange buttons, light message bubbles, widget in the bottom-left corner. Apply all four?', swatches: ['#1f3a5f', '#ff7a45', '#f4efe8']},
      {who: 'me', text: 'Yes.'},
      {who: 'note', text: '4 changes applied with one confirmation'},
    ],
    handoff: [
      {who: 'me', text: 'When someone asks about a refund, hand it to my team.'},
      {who: 'ai', text: 'I will add a rule: refunds and complaints go to your team. When nobody is online, the assistant asks for an email so you can reply later. Save it?'},
      {who: 'me', text: 'Save.'},
      {who: 'note', text: 'Handoff rule saved'},
    ],
    channel: [
      {who: 'me', text: 'Create a Messenger assistant with the same knowledge as my website chat.'},
      {who: 'ai', text: 'Created “Messenger assistant” with the same knowledge and tone. Connect your Facebook Page in Channels and it starts answering.'},
      {who: 'note', text: 'New assistant · knowledge copied'},
    ],
    logo: [
      {who: 'me', text: 'Design a simple logo for the chat avatar. A bicycle wheel, warm colours.'},
      {who: 'ai', text: 'Here is a clean round mark in orange on cream. Use it as the widget logo? (An image costs $0.10.)'},
      {who: 'me', text: 'Use it.'},
      {who: 'note', text: 'Logo set on the widget'},
    ],
  };
  const hero = $('[data-demo=hero]');
  if (hero && 'IntersectionObserver' in window) {
    let stop = null;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stop) stop = play(hero, SCRIPTS.hero, {loop: true});
      else if (!e.isIntersecting && stop) { stop(); stop = null; }
    }).observe(hero);
  }
  const kbox = $('[data-demo=kaelia]');
  if (kbox && 'IntersectionObserver' in window) {
    let stop, started = false;
    const pick = name => { stop?.(); $$('[data-script]').forEach(b => b.setAttribute('aria-pressed', b.dataset.script === name)); stop = play(kbox, SCRIPTS[name]); };
    $$('[data-script]').forEach(b => b.addEventListener('click', () => pick(b.dataset.script)));
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = true; pick('brand'); } }).observe(kbox);
  }

  // price calculator: every message in or out $0.005; an AI reply about $0.009 in tokens (≈3,500 tokens in, 150 out, part cached)
  const calc = $('[data-calc]');
  if (calc) {
    const MSG = 0.005, AI_REPLY = 0.009;
    const conv = $('#c-conv', calc), per = $('#c-per', calc), ai = $('#c-ai', calc);
    const steps = [10, 25, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000, 50000];
    conv.max = steps.length - 1;
    const usd = v => v < 1 ? '$' + v.toFixed(v < 0.1 ? 3 : 2) : '$' + v.toLocaleString('en-US', {minimumFractionDigits: v < 100 ? 2 : 0, maximumFractionDigits: v < 100 ? 2 : 0});
    const fill = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
    const draw = () => {
      const n = steps[+conv.value], q = +per.value, share = +ai.value / 100;
      const messages = n * q * 2, aiReplies = n * q * share;
      const fees = messages * MSG, aiCost = aiReplies * AI_REPLY, total = fees + aiCost;
      $('#o-conv', calc).textContent = n.toLocaleString('en-US');
      $('#o-per', calc).textContent = q;
      $('#o-ai', calc).textContent = Math.round(share * 100) + '%';
      $('#o-total', calc).textContent = usd(total);
      $('#o-each', calc).textContent = usd(total / n);
      $('#o-msgs', calc).textContent = messages.toLocaleString('en-US') + ' messages · ' + usd(fees);
      $('#o-aic', calc).textContent = Math.round(aiReplies).toLocaleString('en-US') + ' AI replies · ' + usd(aiCost);
      [conv, per, ai].forEach(fill);
    };
    [conv, per, ai].forEach(r => r.addEventListener('input', draw)); draw();
  }
})();

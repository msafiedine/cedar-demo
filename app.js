(() => {
  const R = window.RESTAURANT;
  const app = document.getElementById('app');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement.style;
  root.setProperty('--brand', R.brand);
  root.setProperty('--accent', R.accent);
  document.querySelector('meta[name=theme-color]').content = R.brand;
  document.title = R.name + ', table ' + R.table;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n) => '₦' + Math.round(n).toLocaleString('en-US');

  // ---------- the bill ----------
  const dishes = Object.fromEntries(R.menu.flatMap((c) => c.items).map((i) => [i.id, i]));
  const ORDER = R.order.map(([id, qty]) => ({ id, qty, name: dishes[id].name, price: dishes[id].price }));
  const SUB = ORDER.reduce((s, i) => s + i.qty * i.price, 0);
  const UPLIFT = 1 + R.service + R.vat;
  const TOTAL = Math.round(SUB * UPLIFT);
  const P = 12; // a dish is counted in twelfths, so 2, 3 or 4 people can share it
  const FRACTIONS = { 3: '1/4', 4: '1/3', 6: '1/2', 8: '2/3', 9: '3/4' };
  const frac = (v) => FRACTIONS[v] || v + '/12';
  const METHODS = [
    ['opay', 'OPay', 'Approve in the OPay app'],
    ['card', 'Card', 'Visa, Mastercard or Verve'],
    ['transfer', 'Bank transfer', 'Send from any bank app']
  ];
  const methodName = (id) => METHODS.find((m) => m[0] === id)[1];

  const fresh = () => ({ mode: 'items', paid: {}, sel: {}, paidAmt: 0, plan: null, people: 4, seats: 1, custom: '', tip: 0, method: 'opay', busy: false, last: null });
  let s = fresh();
  let screen = '';
  let timers = [];

  const left = (i) => i.qty * P - (s.paid[i.id] || 0);
  const due = () => TOTAL - s.paidAmt;
  function even() {
    const p = s.plan, base = p ? p.base : due(), n = p ? p.n : s.people, open = p ? p.n - p.done : n;
    return { n, open, k: Math.min(s.seats, open), share: Math.min(Math.ceil(base / n), due()) };
  }
  function amount() {
    if (s.mode === 'full') return due();
    if (s.mode === 'items') {
      if (ORDER.every((i) => (s.sel[i.id] || 0) === left(i))) return due();
      const sum = ORDER.reduce((a, i) => a + i.price * (s.sel[i.id] || 0) / P, 0);
      return Math.min(Math.round(sum * UPLIFT), due());
    }
    if (s.mode === 'even') { const e = even(); return e.k === e.open ? due() : Math.min(e.share * e.k, due()); }
    return Number(s.custom) || 0;
  }
  const tooMuch = () => s.mode === 'custom' && amount() > due();
  const canPay = () => amount() > 0 && !tooMuch();
  const tip = () => Math.round(amount() * s.tip / 100);

  function settle() {
    const base = amount(), extra = tip();
    if (s.mode === 'items') ORDER.forEach((i) => { s.paid[i.id] = (s.paid[i.id] || 0) + (s.sel[i.id] || 0); });
    if (s.mode === 'even') {
      const e = even();
      s.plan = s.plan ? { ...s.plan, done: s.plan.done + e.k } : { base: due(), n: e.n, done: e.k };
      if (s.plan.done >= s.plan.n) s.plan = null;
    }
    if (base >= due()) ORDER.forEach((i) => { s.paid[i.id] = i.qty * P; });
    s.paidAmt += base;
    s.busy = false;
    s.last = { base, tip: extra, method: s.method };
  }

  // ---------- drawings ----------
  const icon = (d, size = 22) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = {
    back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    bill: '<path d="M5 3v18l2.5-1.6L10 21l2-1.6L14 21l2.5-1.6L19 21V3z"/><path d="M9 8h6M9 12h6"/>',
    menu: '<path d="M12 6c-2-1.6-4.700-2-8-2v14c3.300 0 6 .4 8 2 2-1.600 4.700-2 8-2V4c-3.300 0-6 .4-8 2zM12 6v14"/>'
  };
  const crest = () => R.logo ? `<img src="${esc(R.logo)}" alt="">` : `<svg aria-hidden="true" viewBox="0 0 132 132" fill="currentColor"><path class="trunk" d="M65.200 22h1.600c.6 34 1.400 66 4.700 96h-11c3.300-30 4.100-62 4.700-96z"/><path class="bough" style="--i:4" d="M45 30C53.5 23 60.2 21 64 21S74.5 23 83 30C73.5 27.5 54.5 27.5 45 30z"/><path class="bough" style="--i:3" d="M39 44C53.0 37 63.8 35 70 35S87.0 37 101 44C85.5 41.5 54.5 41.5 39 44z"/><path class="bough" style="--i:2" d="M20 59C38.5 52 52.8 50 61 50S83.5 52 102 59C81.5 56.5 40.5 56.5 20 59z"/><path class="bough" style="--i:1" d="M18 75C41.4 68 59.6 66 70 66S98.6 68 122 75C96.0 72.5 44.0 72.5 18 75z"/><path class="bough" style="--i:0" d="M3 92C30.0 85 51.0 83 63 83S96.0 85 123 92C93.0 89.5 33.0 89.5 3 92z"/></svg>`;
  const success = () => '<svg class="ok" aria-hidden="true" viewBox="0 0 72 72"><circle cx="36" cy="36" r="36" fill="#1F9D57"/><path d="M23 37.500l9 9 17.500-19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function qr(text) {
    const q = window.qrcode(0, 'M');
    q.addData(text); q.make();
    const n = q.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return `<svg role="img" aria-label="QR code that opens this demo" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path fill="currentColor" d="${d}"/></svg>`;
  }
  // On a computer, the page also shows a code that opens the demo on a phone.
  document.getElementById('side-qr').innerHTML = qr(location.href.split(/[?#]/)[0]);

  // ---------- screens ----------
  const bar = (title, back) => `<header class="bar"><button class="back" data-a="back" data-v="${back}" aria-label="Back">${icon(I.back)}</button><h1 class="disp">${title}</h1><span class="small muted">Table ${R.table}</span></header>`;
  const option = (label, on, a, v) => `<button class="opt" data-a="${a}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  const step = (a, v, sign, label, off) => `<button class="step" data-a="${a}" data-v="${v}" aria-label="${label}"${off ? ' disabled' : ''}>${sign}</button>`;
  const progress = () => `<div class="track"><i style="width:${s.paidAmt / TOTAL * 100}%"></i></div>`;

  const views = {
    home: () => `<main class="screen land"><div class="brand"><div class="crest">${crest()}</div><h1 aria-label="${esc(R.name)}"><span aria-hidden="true">${[...R.name].map((c, n) => `<i style="--i:${n}">${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('')}</span></h1><p class="place">Table ${R.table}</p></div>
      <div class="choices"><button class="choice main" data-a="go" data-v="bill">Pay the bill</button><button class="choice" data-a="go" data-v="menu">View the menu</button></div></main>`,

    menu: () => `<main class="screen">${bar('Menu', 'home')}<nav class="tabs" aria-label="Menu sections">${R.menu.map((c, n) => `<button data-a="jump" data-v="${n}" aria-current="${n === 0}">${esc(c.title)}</button>`).join('')}</nav>
      <div class="body menu">${R.menu.map((c, n) => `<section class="card" id="cat-${n}"><h2 class="disp">${esc(c.title)}</h2>${c.items.map((i) => `<div class="dish"><div><h3>${esc(i.name)}</h3><p class="small muted">${esc(i.about)}</p></div><span class="num">${money(i.price)}</span></div>`).join('')}</section>`).join('')}</div>
      <footer class="foot"><button class="btn" data-a="go" data-v="bill">Pay the bill</button></footer></main>`,

    bill: () => {
      const closed = due() <= 0;
      return `<main class="screen">${bar('Your bill', 'home')}<div class="body">
      <section class="card"><div class="small muted">${closed ? 'Nothing left to pay' : s.paidAmt ? 'Left to pay' : 'Total'}</div><div class="disp total num">${money(due())}</div>${s.paidAmt ? progress() + `<p class="small muted" style="margin-top:6px">${money(s.paidAmt)} of ${money(TOTAL)} paid</p>` : ''}</section>
      <section class="card" style="padding-top:6px">${ORDER.map((i) => {
        const l = left(i), note = l === 0 ? 'Paid' : l < i.qty * P ? (i.qty > 1 ? `${l / P} of ${i.qty} left` : `${frac(l)} left`) : '';
        return `<div class="line"><span>${i.qty}×</span><span>${esc(i.name)}${note ? `<span class="small muted" style="display:block">${note}</span>` : ''}</span><span class="num">${money(i.qty * i.price)}</span></div>`;
      }).join('')}<div class="sums num"><div class="row"><span>Subtotal</span><span>${money(SUB)}</span></div><div class="row"><span>Service charge (${+(R.service * 100).toFixed(1)}%)</span><span>${money(SUB * R.service)}</span></div><div class="row"><span>VAT (${+(R.vat * 100).toFixed(1)}%)</span><span>${money(SUB * R.vat)}</span></div><div class="row grand"><span>Total</span><span>${money(TOTAL)}</span></div></div></section></div>
      <footer class="foot">${closed ? '<button class="btn" data-a="restart">Start the demo again</button>' : `<div class="two"><button class="btn quiet" data-a="split">Split the bill</button><button class="btn num" data-a="full">Pay ${money(due())}</button></div>`}</footer></main>`;
    },

    split: () => {
      const modes = [['items', 'My items'], ['even', 'Evenly'], ['custom', 'Amount']];
      let inner = '';
      if (s.mode === 'items') {
        inner = '<p class="small muted" style="padding:0 2px">Tap what you had. For a shared dish, choose your part.</p>' + ORDER.map((i) => {
          const l = left(i), v = s.sel[i.id] || 0, many = i.qty > 1;
          if (!l) return `<div class="pick gone"><span>${esc(i.name)}</span><span>Paid</span></div>`;
          const note = many ? (l < i.qty * P ? `${l / P} of ${i.qty} left` : `${i.qty} at ${money(i.price)} each`) : l < P ? `${frac(l)} left` : '';
          let extra = '';
          if (v && many && l > P) extra = `<div class="extra"><span class="small muted" style="flex:1">I had</span>${step('less', i.id, '−', 'One fewer ' + esc(i.name))}<span class="count">${v / P}</span>${step('more', i.id, '+', 'One more ' + esc(i.name), v >= l)}</div>`;
          if (v && !many) extra = `<div class="extra" style="padding-left:12px">${[l, 6, 4, 3].filter((x, n) => !n || x < l).map((x, n) => option(n ? frac(x) : l === P ? 'All' : 'The rest', v === x, 'part', i.id + ':' + x)).join('')}</div>`;
          return `<div class="pick${v ? ' on' : ''}"><button data-a="toggle" data-v="${i.id}" aria-pressed="${!!v}"><span class="tick">${icon('<path stroke="#fff" stroke-width="3.500" d="M5 12.5l4.5 4.5L19 7.5"/>', 15)}</span><span><b>${esc(i.name)}</b>${note ? `<span class="small muted" style="display:block">${note}</span>` : ''}</span><span class="num">${money(i.price * (v || (many ? P : l)) / P)}</span></button>${extra}</div>`;
        }).join('');
      } else if (s.mode === 'even') {
        const e = even();
        inner = `<section class="card" style="display:grid;gap:14px">${s.plan ? `<p>Split ${e.n} ways. ${e.n - e.open} of ${e.n} paid so far.</p>` : `<div class="row"><span style="flex:1">People at the table</span>${step('people', -1, '−', 'One fewer person', s.people <= 2)}<span class="count">${s.people}</span>${step('people', 1, '+', 'One more person', s.people >= 12)}</div>`}
          <div class="row"><span style="flex:1">I'm paying for</span>${step('seats', -1, '−', 'Pay for one fewer', e.k <= 1)}<span class="count">${e.k}</span>${step('seats', 1, '+', 'Pay for one more', e.k >= e.open)}</div>
          <div class="row muted" style="border-top:1px solid var(--line);padding-top:12px"><span>Each person</span><span class="num">${money(e.share)}</span></div></section>`;
      } else {
        inner = `<section class="card"><label for="amt">How much do you want to pay?</label><div class="money disp"><span>₦</span><input id="amt" inputmode="numeric" autocomplete="off" placeholder="0" aria-describedby="amt-note" value="${s.custom ? Number(s.custom).toLocaleString('en-US') : ''}"></div><p id="amt-note" class="small" style="margin-top:8px"></p></section>`;
      }
      return `<main class="screen">${bar('Split the bill', 'bill')}<div class="seg">${modes.map(([m, t]) => `<button data-a="mode" data-v="${m}" aria-pressed="${s.mode === m}">${t}</button>`).join('')}</div><div class="body">${inner}</div>
      <footer class="foot"><div class="row"><div><div>Your share</div>${s.mode === 'items' ? '<div class="small muted">With service and VAT</div>' : ''}</div><span class="disp share num" id="share"></span></div><button class="btn" id="continue" data-a="checkout">Continue</button></footer></main>`;
    },

    checkout: () => `<main class="screen">${bar('Payment', s.mode === 'full' ? 'bill' : 'split')}<div class="body">
      <h2 class="lab">Add a tip?</h2><div style="display:flex;gap:8px">${[0, 5, 10, 15].map((t) => option(t ? t + '%' : 'No tip', s.tip === t, 'tip', t)).join('')}</div>
      <h2 class="lab" style="margin-top:8px">Pay with</h2>${METHODS.map(([id, n, d]) => `<div class="pick${s.method === id ? ' on' : ''}"><button data-a="method" data-v="${id}" aria-pressed="${s.method === id}"><span class="tick round">${icon('<path stroke="#fff" stroke-width="3.500" d="M5 12.5l4.5 4.5L19 7.5"/>', 15)}</span><span><b>${n}</b><span class="small muted" style="display:block">${d}</span></span></button></div>`).join('')}</div>
      <footer class="foot"><div class="sums num" style="padding:0"><div class="row"><span>${s.mode === 'full' ? 'Bill' : 'Your share'}</span><span>${money(amount())}</span></div>${tip() ? `<div class="row"><span>Tip</span><span>${money(tip())}</span></div>` : ''}</div><button class="btn num" data-a="approve">Pay ${money(amount() + tip())}</button></footer></main>`,

    approve: () => {
      const sum = money(amount() + tip());
      const how = {
        opay: '<p class="muted" style="font-size:14px">In the real version, the OPay app opens here and your guest approves the payment.</p>',
        card: '<div class="fields"><label style="grid-column:1/-1">Test card number<input readonly value="4084 0840 8408 4081"></label><label>Expiry<input readonly value="12/30"></label><label>CVV<input readonly value="408"></label></div>',
        transfer: `<div style="background:var(--ground);border-radius:12px;padding:14px"><div class="small muted">Send the exact amount to</div><div class="disp num" style="font-size:20px">0000 000 000</div><div class="small muted">Sample account, ${esc(R.name)}</div></div>`
      }[s.method];
      const label = s.busy ? 'Confirming' : { opay: 'Approve payment', card: 'Pay ' + sum, transfer: 'I have sent it' }[s.method];
      return `<main class="screen approve"><p class="note">Demo. No money moves.</p><section class="sheet"><div><h1 class="muted" style="font-size:14px;font-weight:400">${methodName(s.method)} payment to ${esc(R.name)}</h1><div class="disp total num">${sum}</div></div>${how}<div><button class="btn${s.busy ? ' busy' : ''}" data-a="confirm">${label}</button><button class="btn plain" data-a="cancel">Cancel</button></div></section></main>`;
    },

    done: () => {
      const l = s.last;
      return `<main class="screen"><div class="body done">${success()}<div><h1 class="disp" style="font-size:24px">${money(l.base + l.tip)} paid</h1></div>
      <section class="card num"><div class="row"><span class="muted">${esc(R.name)}</span><span>Table ${R.table}</span></div><div class="row"><span class="muted">Bill</span><span>${money(l.base)}</span></div>${l.tip ? `<div class="row"><span class="muted">Tip</span><span>${money(l.tip)}</span></div>` : ''}<div class="row"><span class="muted">Paid with</span><span>${methodName(l.method)}</span></div></section>
      <section class="card"><span>${due() > 0 ? money(due()) + ' left for the rest of the table' : 'The whole bill is paid'}</span>${progress()}</section></div>
      <footer class="foot">${due() > 0 ? '<button class="btn" data-a="next">Continue as the next guest</button>' : '<button class="btn" data-a="restart">Start the demo again</button>'}</footer></main>`;
    }
  };

  // ---------- drawing and moving between screens ----------
  let shown = 0;
  function countTo(el, to) {
    const from = shown;
    shown = to;
    if (calm.matches || from === to) { el.textContent = money(to); return; }
    const t0 = performance.now();
    (function tick(t) {
      if (!el.isConnected || shown !== to) return;
      const p = Math.min(1, Math.max(0, (t - t0) / 280));
      el.textContent = money(from + (to - from) * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  function refreshShare() {
    const el = document.getElementById('share');
    if (!el) return;
    countTo(el, tooMuch() ? 0 : amount());
    document.getElementById('continue').disabled = !canPay();
    const note = document.getElementById('amt-note');
    if (note) { note.className = 'small ' + (tooMuch() ? 'bad' : 'muted'); note.textContent = tooMuch() ? `Only ${money(due())} is left on the bill` : `${money(due())} left on the bill`; }
  }
  function draw(name) {
    const same = name === screen;
    const body = same && app.querySelector('.body'), top = body ? body.scrollTop : 0;
    const f = same && document.activeElement && document.activeElement.dataset;
    const key = f && f.a ? `[data-a="${f.a}"][data-v="${f.v || ''}"]` : '';
    if (!same) { timers.forEach(clearTimeout); timers = []; shown = name === 'split' ? amount() : 0; }
    screen = name;
    app.innerHTML = views[name]();
    app.firstElementChild.classList.toggle('enter', !same);
    app.firstElementChild.classList.toggle('slide', !same);
    if (same) {
      const b = app.querySelector('.body');
      if (b) b.scrollTop = top;
      if (key) app.querySelector(key)?.focus({ preventScroll: true });
    }
    refreshShare();
    if (!same && name === 'home') enterHome();
    if (!same && name === 'menu') watchMenu();
  }
  // The phone's own back button moves between screens.
  function go(name, replace) {
    try { history[replace ? 'replaceState' : 'pushState']({ screen: name }, ''); } catch { /* embedded previews can refuse this */ }
    draw(name);
  }
  addEventListener('popstate', (e) => {
    let to = (e.state && e.state.screen) || 'home';
    if (s.busy) { s.busy = false; }
    if ((to === 'checkout' || to === 'approve') && !canPay()) to = 'bill';
    if (to === 'split' && due() <= 0) to = 'bill';
    if (to === 'done' && !s.last) to = 'home';
    draw(to);
  });

  // The long entrance plays once. Coming back to this screen is quick.
  let opened = false;
  function enterHome() {
    app.firstElementChild.classList.toggle('first', !opened);
    opened = true;
  }
  let jumping = 0;
  function mark(n) {
    app.querySelectorAll('.tabs button').forEach((b, i) => {
      b.setAttribute('aria-current', i === n);
      if (i === n) { const t = b.parentElement; t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.clientWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }
    });
  }
  function watchMenu() {
    const body = app.querySelector('.body'), cards = [...body.children];
    let at = 0;
    body.addEventListener('scroll', () => {
      if (Date.now() < jumping) return;
      const y = body.scrollTop + 60;
      let n = cards.findLastIndex((c) => c.offsetTop - body.offsetTop <= y);
      if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2) n = cards.length - 1;
      n = Math.max(0, n);
      if (n !== at) mark(at = n);
    }, { passive: true });
  }

  // ---------- taps ----------
  const item = (id) => ORDER.find((i) => i.id === id);
  const again = () => draw(screen);
  const actions = {
    go: (v) => go(v),
    back: (v) => go(v),
    jump: (v) => {
      const body = app.querySelector('.body'), c = document.getElementById('cat-' + v);
      jumping = Date.now() + 700;
      body.scrollTo({ top: c.offsetTop - body.offsetTop - 14, behavior: calm.matches ? 'auto' : 'smooth' });
      mark(+v);
    },
    split: () => { if (s.mode === 'full') s.mode = s.plan ? 'even' : 'items'; go('split'); },
    full: () => { s.mode = 'full'; go('checkout'); },
    mode: (v) => { s.mode = v; again(); },
    toggle: (v) => { const i = item(v); s.sel[v] = s.sel[v] ? 0 : i.qty > 1 ? P : left(i); again(); },
    less: (v) => { s.sel[v] -= P; again(); },
    more: (v) => { s.sel[v] = Math.min(left(item(v)), s.sel[v] + P); again(); },
    part: (v) => { const [id, n] = v.split(':'); s.sel[id] = +n; again(); },
    people: (v) => { s.people = Math.min(12, Math.max(2, s.people + +v)); s.seats = Math.min(s.seats, s.people); again(); },
    seats: (v) => { s.seats = Math.max(1, even().k + +v); again(); },
    checkout: () => { if (canPay()) go('checkout'); },
    tip: (v) => { s.tip = +v; again(); },
    method: (v) => { s.method = v; again(); },
    approve: () => go('approve'),
    cancel: () => { if (!s.busy) go('checkout', true); },
    confirm: () => {
      if (s.busy) return;
      s.busy = true; again();
      timers.push(setTimeout(() => { settle(); go('done', true); }, 1000));
    },
    next: () => { Object.assign(s, { sel: {}, seats: 1, custom: '', tip: 0, mode: s.plan ? 'even' : 'items' }); go('home'); },
    restart: () => { s = fresh(); go('home'); }
  };
  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled) actions[b.dataset.a](b.dataset.v);
  });
  app.addEventListener('input', (e) => {
    if (e.target.id !== 'amt') return;
    s.custom = e.target.value.replace(/\D/g, '').slice(0, 7).replace(/^0+/, '');
    e.target.value = s.custom ? Number(s.custom).toLocaleString('en-US') : '';
    refreshShare();
  });

  go('home', true);
})();

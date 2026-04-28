/* ==========================================
   10FX TRADING ACADEMY — JAVASCRIPT
   ========================================== */

/* ---------- Loader ---------- */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 2400);
});

/* ---------- Custom Cursor ---------- */
const cursor = document.getElementById('cursor');
const trail  = document.getElementById('cursor-trail');
let mouseX = 0, mouseY = 0;
let trailX = 0, trailY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

(function animateTrail() {
  trailX += (mouseX - trailX) * 0.14;
  trailY += (mouseY - trailY) * 0.14;
  trail.style.left = trailX + 'px';
  trail.style.top  = trailY + 'px';
  requestAnimationFrame(animateTrail);
})();

document.querySelectorAll('a, button, .carousel-btn, .dot, input, select, textarea').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(2)';
    cursor.style.background = 'transparent';
    cursor.style.border = '2px solid var(--teal)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%, -50%) scale(1)';
    cursor.style.background = 'var(--teal)';
    cursor.style.border = 'none';
  });
});

/* ---------- Scroll Progress ---------- */
window.addEventListener('scroll', () => {
  const s = document.documentElement;
  const pct = (s.scrollTop / (s.scrollHeight - s.clientHeight)) * 100;
  document.getElementById('scroll-progress').style.width = pct + '%';
});

/* ---------- Sticky Navbar ---------- */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

/* ---------- Hamburger ---------- */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

/* ---------- Reveal on Scroll ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ---------- Hero Canvas (animated chart) ---------- */
(function heroChart() {
  const canvas = document.getElementById('chart-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let points = [];
  const NUM = 120;
  let offset = 0;

  for (let i = 0; i < NUM; i++) {
    points.push(Math.random() * 0.4 + 0.3);
  }

  function step() {
    // Generate next value
    const last = points[points.length - 1];
    const next = Math.max(0.05, Math.min(0.95, last + (Math.random() - 0.49) * 0.04));
    points.push(next);
    if (points.length > NUM + 60) points.shift();
    offset++;
  }

  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const slice = w / (NUM - 1);
    const pts = points.slice(-NUM);

    // Gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0,212,212,0.15)');
    grad.addColorStop(1, 'rgba(0,212,212,0)');

    ctx.beginPath();
    pts.forEach((v, i) => {
      const x = i * slice;
      const y = h - v * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    pts.forEach((v, i) => {
      const x = i * slice, y = h - v * h;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = 'rgba(0,212,212,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Candles overlay (simplified)
    const cw = 8, gap = 24;
    for (let i = gap; i < w; i += gap) {
      const idx = Math.floor(i / slice);
      if (idx >= pts.length) break;
      const closeY = h - pts[idx] * h;
      const openY  = closeY + (Math.random() > 0.5 ? -1 : 1) * (Math.random() * 20 + 5);
      const highY  = Math.min(closeY, openY) - Math.random() * 12;
      const lowY   = Math.max(closeY, openY) + Math.random() * 12;
      const isBull = closeY < openY;
      ctx.strokeStyle = isBull ? 'rgba(0,230,118,0.45)' : 'rgba(255,23,68,0.45)';
      ctx.fillStyle   = isBull ? 'rgba(0,230,118,0.2)'  : 'rgba(255,23,68,0.15)';
      ctx.lineWidth = 1;

      // Wick
      ctx.beginPath();
      ctx.moveTo(i, highY);
      ctx.lineTo(i, lowY);
      ctx.stroke();

      // Body
      ctx.fillRect(i - cw/2, Math.min(closeY, openY), cw, Math.abs(closeY - openY) || 2);
      ctx.strokeRect(i - cw/2, Math.min(closeY, openY), cw, Math.abs(closeY - openY) || 2);
    }
  }

  let frame = 0;
  function loop() {
    frame++;
    if (frame % 4 === 0) step();
    draw();
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ---------- Mini Hero Chart ---------- */
(function miniChart() {
  const canvas = document.getElementById('mini-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  let pts = [];
  for (let i = 0; i < 40; i++) pts.push(Math.random() * 0.5 + 0.2);

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const slice = w / (pts.length - 1);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0,212,212,0.3)');
    grad.addColorStop(1, 'rgba(0,212,212,0)');

    ctx.beginPath();
    pts.forEach((v, i) => {
      const x = i * slice, y = h - v * h;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();

    ctx.beginPath();
    pts.forEach((v, i) => {
      const x = i * slice, y = h - v * h;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = 'rgba(0,212,212,0.8)'; ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(0,212,212,0.6)'; ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  setInterval(() => {
    const last = pts[pts.length - 1];
    pts.push(Math.max(0.1, Math.min(0.9, last + (Math.random() - 0.46) * 0.06)));
    if (pts.length > 40) pts.shift();
    draw();
  }, 300);
  draw();
})();

/* ---------- Particles ---------- */
(function createParticles() {
  const container = document.getElementById('hero-particles');
  if (!container) return;
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.setProperty('--dur', (6 + Math.random() * 8) + 's');
    p.style.setProperty('--delay', (Math.random() * 8) + 's');
    p.style.opacity = Math.random() * 0.6 + 0.2;
    container.appendChild(p);
  }
})();

/* ---------- Ticker ---------- */
(function buildTicker() {
  const data = [
    { pair: 'XAUUSD', price: '2318.45', change: '+0.84%', up: true },
    { pair: 'EURUSD', price: '1.0862',  change: '+0.12%', up: true },
    { pair: 'GBPUSD', price: '1.2641',  change: '-0.08%', up: false },
    { pair: 'USDJPY', price: '154.23',  change: '+0.22%', up: true },
    { pair: 'BTCUSD', price: '67,421',  change: '+2.14%', up: true },
    { pair: 'NASDAQ', price: '18,342',  change: '-0.31%', up: false },
    { pair: 'USDCHF', price: '0.9012',  change: '+0.05%', up: true },
    { pair: 'AUDUSD', price: '0.6521',  change: '-0.17%', up: false },
    { pair: 'USDCAD', price: '1.3654',  change: '+0.09%', up: true },
    { pair: 'NZDUSD', price: '0.5987',  change: '-0.06%', up: false },
  ];
  const track = document.getElementById('ticker-track');
  // Duplicate for seamless loop
  const items = [...data, ...data];
  items.forEach(d => {
    const div = document.createElement('div');
    div.className = 'ticker-item';
    div.innerHTML = `
      <span class="ticker-pair">${d.pair}</span>
      <span class="ticker-price">${d.price}</span>
      <span class="ticker-change ${d.up ? 'ticker-up' : 'ticker-down'}">${d.change}</span>
    `;
    track.appendChild(div);
  });
})();

/* ---------- Signal Cards ---------- */
(function buildSignals() {
  const signals = [
    { pair: 'XAUUSD', type: 'BUY',  entry: '2318.50', sl: '2305.00', tp1: '2332.00', tp2: '2348.00', result: 'WIN',     rr: '+2.4R', status: 'win' },
    { pair: 'EURUSD', type: 'SELL', entry: '1.0875',  sl: '1.0900',  tp1: '1.0840',  tp2: '1.0815',  result: 'WIN',     rr: '+1.8R', status: 'win' },
    { pair: 'GBPJPY', type: 'BUY',  entry: '195.20',  sl: '194.60',  tp1: '196.00',  tp2: '197.20',  result: 'PENDING', rr: 'Live',  status: 'pending' },
    { pair: 'USDJPY', type: 'SELL', entry: '154.50',  sl: '155.20',  tp1: '153.60',  tp2: '152.80',  result: 'WIN',     rr: '+3.1R', status: 'win' },
    { pair: 'BTCUSD', type: 'BUY',  entry: '66,800',  sl: '65,200',  tp1: '68,400',  tp2: '70,000',  result: 'WIN',     rr: '+2.0R', status: 'win' },
    { pair: 'GBPUSD', type: 'SELL', entry: '1.2680',  sl: '1.2720',  tp1: '1.2620',  tp2: '1.2560',  result: 'LOSS',    rr: '-1R',   status: 'loss' },
  ];

  const grid = document.querySelector('.signals-grid');
  signals.forEach(s => {
    const statusMap = { win: 'result-win', loss: 'result-loss', pending: 'result-pending' };
    const glowMap   = { win: 'glow-green', loss: 'glow-red', pending: 'glow-teal' };
    const emojiMap  = { win: '✓', loss: '✗', pending: '●' };
    const card = document.createElement('div');
    card.className = `signal-card glass ${s.status} reveal`;
    card.innerHTML = `
      <div class="signal-header">
        <div>
          <div class="signal-pair">${s.pair}</div>
          <small style="color:var(--text-dim);font-size:0.75rem;">Market Order</small>
        </div>
        <span class="signal-type ${s.type === 'BUY' ? 'type-buy' : 'type-sell'}">${s.type}</span>
      </div>
      <div class="signal-levels">
        <div class="level-row"><span class="level-label">Entry</span><span class="level-value">${s.entry}</span></div>
        <div class="level-row"><span class="level-label">Stop Loss</span><span class="level-value" style="color:var(--red)">${s.sl}</span></div>
        <div class="level-row"><span class="level-label">TP 1</span><span class="level-value" style="color:var(--green)">${s.tp1}</span></div>
        <div class="level-row" style="border:none"><span class="level-label">TP 2</span><span class="level-value" style="color:var(--green)">${s.tp2}</span></div>
      </div>
      <div class="signal-result">
        <span class="result-badge ${statusMap[s.status]}">
          <span class="result-glow ${glowMap[s.status]}"></span>
          ${emojiMap[s.status]} ${s.result}
        </span>
        <span style="font-weight:700;font-size:0.95rem;color:${s.status === 'win' ? 'var(--green)' : s.status === 'loss' ? 'var(--red)' : 'var(--teal)'}">${s.rr}</span>
      </div>
    `;
    grid.appendChild(card);
    revealObserver.observe(card);
  });
})();

/* ---------- Animated Counters ---------- */
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = Math.floor(current).toLocaleString();
    if (current >= target) clearInterval(timer);
  }, 16);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

/* ---------- Psychology Meters ---------- */
const meterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.psych-meter-fill').forEach(fill => {
        setTimeout(() => {
          fill.style.width = fill.dataset.width + '%';
        }, 200);
      });
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.psych-card').forEach(el => meterObserver.observe(el));

/* ---------- Weekly Performance Bars ---------- */
(function buildWeekBars() {
  const weeks = [
    { label: 'Week 1', val: '+4.2R', pct: 70, positive: true },
    { label: 'Week 2', val: '+7.8R', pct: 100, positive: true },
    { label: 'Week 3', val: '-1.0R', pct: 16,  positive: false },
    { label: 'Week 4', val: '+5.5R', pct: 82,  positive: true },
  ];

  const container = document.getElementById('week-bars');
  weeks.forEach(w => {
    const wrap = document.createElement('div');
    wrap.className = 'week-bar-wrap';
    wrap.innerHTML = `
      <div class="week-val">${w.val}</div>
      <div class="week-bar ${w.positive ? 'positive' : 'negative'}" data-pct="${w.pct}" style="height:0px"></div>
      <div class="week-label">${w.label}</div>
    `;
    container.appendChild(wrap);
  });

  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.week-bar').forEach(bar => {
          setTimeout(() => {
            bar.style.height = bar.dataset.pct + 'px';
          }, 200);
        });
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  barObserver.observe(container);
})();

/* ---------- Testimonials ---------- */
(function buildTestimonials() {
  const data = [
    [
      { name: 'James O.',   country: '🇳🇬', stars: 5, profit: '+$1,240',  text: '"10FX completely changed how I approach the market. The SMC course alone was worth 10x the price. I went from blowing accounts to being consistently profitable in 3 months."' },
      { name: 'Priya S.',   country: '🇿🇦', stars: 5, profit: '+$880',    text: '"The signals are incredibly accurate. I\'ve been following them for 6 weeks and hit 9 out of 12 setups. The Telegram group is super active and educational too."' },
    ],
    [
      { name: 'Marcus T.',  country: '🇬🇧', stars: 5, profit: '+$2,100',  text: '"VIP membership is a no-brainer. The 1-on-1 calls with the mentor helped me identify my exact weaknesses. Passed my FTMO challenge on the second attempt!"' },
      { name: 'Aisha K.',   country: '🇰🇪', stars: 5, profit: '+$560',    text: '"I was skeptical of forex education at first, but this is the real deal. No hype, no nonsense — just clear concepts explained well. The psychology section hit different."' },
    ],
    [
      { name: 'Tunde A.',   country: '🇳🇬', stars: 5, profit: '+$3,400',  text: '"From retail trader to funded trader in 4 months. The Prop Firm Prep program in VIP is absolutely elite. Every trader should invest in this kind of education."' },
      { name: 'Sophie M.',  country: '🇫🇷', stars: 5, profit: '+$720',    text: '"The live trading sessions are priceless. Watching the mentor analyze in real-time and explain the thought process is better than any book I\'ve read. Worth every cent."' },
    ],
  ];

  const track = document.getElementById('testimonials-track');
  const dotsContainer = document.getElementById('carousel-dots');
  let current = 0;

  data.forEach((pair, i) => {
    const slide = document.createElement('div');
    slide.className = 'testimonial-card';
    pair.forEach(t => {
      const card = document.createElement('div');
      card.className = 't-card';
      card.innerHTML = `
        <div class="t-stars">${'★'.repeat(t.stars)}</div>
        <p class="t-text">${t.text}</p>
        <div class="t-footer">
          <div>
            <div class="t-name">${t.country} ${t.name}</div>
            <div class="t-verified">✓ Verified Member</div>
          </div>
          <div class="t-profit">${t.profit}</div>
        </div>
      `;
      slide.appendChild(card);
    });
    track.appendChild(slide);

    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  function goTo(index) {
    current = index;
    track.style.transform = `translateX(-${current * 100}%)`;
    document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
  }

  document.getElementById('prev-btn').addEventListener('click', () => goTo((current - 1 + data.length) % data.length));
  document.getElementById('next-btn').addEventListener('click', () => goTo((current + 1) % data.length));

  // Auto-advance
  setInterval(() => goTo((current + 1) % data.length), 6000);
})();

/* ---------- Contact Form ---------- */
document.getElementById('contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const btn = e.target.querySelector('.form-submit');
  const orig = btn.innerHTML;
  btn.innerHTML = '<span>✓ Application Sent!</span>';
  btn.style.background = 'linear-gradient(135deg, #00a87a, #00e676)';
  setTimeout(() => {
    btn.innerHTML = orig;
    btn.style.background = '';
    e.target.reset();
  }, 3500);
});

/* ---------- Smooth Scroll for nav links ---------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    }
  });
});

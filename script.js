// ============ Mobile nav toggle ============
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

burger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  });
});

// ============ Scroll reveal ============
const revealEls = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduceMotion) {
  revealEls.forEach(el => el.classList.add('is-visible'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => io.observe(el));
}

// ============ Stat counters (avec format FCFA) ============
const statEls = document.querySelectorAll('.stat__num');

function formatFCFA(number) {
  return number.toLocaleString('fr-FR') + ' FCFA';
}

function formatNumber(number) {
  return number.toLocaleString('fr-FR');
}

function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const isCurrency = el.dataset.currency === 'true';
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(eased * target);
    
    if (isCurrency) {
      el.textContent = prefix + value.toLocaleString('fr-FR') + ' FCFA';
    } else {
      el.textContent = prefix + value.toLocaleString('fr-FR') + suffix;
    }
    
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      if (isCurrency) {
        el.textContent = prefix + target.toLocaleString('fr-FR') + ' FCFA';
      } else {
        el.textContent = prefix + target.toLocaleString('fr-FR') + suffix;
      }
    }
  }
  requestAnimationFrame(tick);
}

if (reduceMotion) {
  statEls.forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const isCurrency = el.dataset.currency === 'true';
    
    if (isCurrency) {
      el.textContent = prefix + target.toLocaleString('fr-FR') + ' FCFA';
    } else {
      el.textContent = prefix + target.toLocaleString('fr-FR') + suffix;
    }
  });
} else {
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statEls.forEach(el => statObserver.observe(el));
}

// ============ Hero node network (signature element) ============
(function initHeroField() {
  const field = document.getElementById('heroField');
  if (!field || reduceMotion) return;

  const canvas = document.createElement('canvas');
  field.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let width, height, nodes;

  function resize() {
    width = canvas.width = field.offsetWidth;
    height = canvas.height = field.offsetHeight;
  }

  function makeNodes() {
    const count = Math.max(18, Math.floor((width * height) / 55000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, width, height);
    const linkDist = 150;

    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
    });

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < linkDist) {
          ctx.strokeStyle = `rgba(176,138,46,${0.16 * (1 - dist / linkDist)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    nodes.forEach(n => {
      ctx.fillStyle = 'rgba(18,53,36,0.35)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(step);
  }

  resize();
  makeNodes();
  step();

  window.addEventListener('resize', () => {
    resize();
    makeNodes();
  });
})();
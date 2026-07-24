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

// ============ Stat counters ============
const statEls = document.querySelectorAll('.stat__num');

function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  const prefix = el.dataset.prefix || '';
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(eased * target);
    el.textContent = prefix + value.toLocaleString('en-US');
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = prefix + target.toLocaleString('en-US');
    }
  }
  requestAnimationFrame(tick);
}

if (reduceMotion) {
  statEls.forEach(el => {
    el.textContent = (el.dataset.prefix || '') + parseInt(el.dataset.count, 10).toLocaleString('en-US');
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

// ============ Shop cart ============
(function initCart() {
  const shopCards = document.querySelectorAll('.shop-card');
  const cartToggle = document.getElementById('cartToggle');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartCountEl = document.getElementById('cartCount');

  if (!cartToggle) return;

  const STORAGE_KEY = 'dynace-cart';
  let cart = [];

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) cart = JSON.parse(saved);
  } catch (e) {
    cart = [];
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) { /* storage unavailable, cart stays in-memory */ }
  }

  function formatPrice(n) {
    return '$' + n.toLocaleString('en-US');
  }

  function renderCart() {
    cartItemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());

    if (cart.length === 0) {
      cartEmptyEl.style.display = 'block';
    } else {
      cartEmptyEl.style.display = 'none';
      cart.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
          <div class="cart-item__visual">${item.svg || ''}</div>
          <div class="cart-item__info">
            <h4>${item.name}</h4>
            <div class="cart-item__row">
              <span class="cart-item__price">${item.qty} × ${formatPrice(item.price)}</span>
              <button type="button" class="cart-item__remove" data-remove="${item.id}">Retirer</button>
            </div>
          </div>
        `;
        cartItemsEl.appendChild(row);
      });
    }

    const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    cartTotalEl.textContent = formatPrice(total);
    cartCountEl.textContent = count;

    cartItemsEl.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        cart = cart.filter(item => item.id !== btn.dataset.remove);
        saveCart();
        renderCart();
      });
    });
  }

  function addToCart(id, name, price, qty, svgMarkup) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ id, name, price, qty, svg: svgMarkup });
    }
    saveCart();
    renderCart();
  }

  function openDrawer() {
    cartDrawer.classList.add('is-open');
    cartOverlay.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    cartDrawer.classList.remove('is-open');
    cartOverlay.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
  }

  cartToggle.addEventListener('click', openDrawer);
  cartClose.addEventListener('click', closeDrawer);
  cartOverlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  shopCards.forEach(card => {
    const qtyValEl = card.querySelector('[data-qty-val]');
    const addBtn = card.querySelector('[data-add-to-cart]');
    let qty = 1;

    card.querySelectorAll('.qty__btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.action === 'inc') qty += 1;
        if (btn.dataset.action === 'dec') qty = Math.max(1, qty - 1);
        qtyValEl.textContent = qty;
      });
    });

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const id = card.dataset.id;
        const name = card.dataset.name;
        const price = parseFloat(card.dataset.price);
        const visual = card.querySelector('.shop-card__visual img');
        const svgMarkup = visual ? visual.outerHTML : '';

        addToCart(id, name, price, qty, svgMarkup);

        addBtn.classList.add('is-added');
        const originalText = addBtn.textContent;
        addBtn.textContent = 'Ajouté ✓';
        setTimeout(() => {
          addBtn.classList.remove('is-added');
          addBtn.textContent = originalText;
        }, 1200);

        qty = 1;
        qtyValEl.textContent = qty;
        openDrawer();
      });
    }
  });

  renderCart();
})();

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
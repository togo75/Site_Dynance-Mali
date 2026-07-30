// ============ Mobile nav toggle ============
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

if (burger && navLinks) {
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
}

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
    el.textContent = prefix + value.toLocaleString('fr-FR');
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = prefix + target.toLocaleString('fr-FR');
    }
  }
  requestAnimationFrame(tick);
}

if (reduceMotion) {
  statEls.forEach(el => {
    el.textContent = (el.dataset.prefix || '') + parseInt(el.dataset.count, 10).toLocaleString('fr-FR');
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

// ============ Shop cart (CORRIGÉ) ============
(function initCart() {
  // Sélectionner TOUS les produits (shop-card ET cart-control pour les pages détaillées)
  const shopCards = document.querySelectorAll('.shop-card, .cart-control');
  const cartToggle = document.getElementById('cartToggle');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartCountEl = document.getElementById('cartCount');

  // Si le panier n'existe pas sur la page, on arrête
  if (!cartToggle || !cartDrawer) {
    console.warn('⚠️ Panier non trouvé sur cette page');
    return;
  }

  const STORAGE_KEY = 'gjshop-cart';
  let cart = [];

  // Charger le panier depuis localStorage
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) cart = JSON.parse(saved);
  } catch (e) {
    cart = [];
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.warn('⚠️ Impossible de sauvegarder le panier');
    }
  }

  // ============ FORMAT FCFA ============
  function formatPrice(n) {
    return n.toLocaleString('fr-FR') + ' FCFA';
  }

  // ============ RENDER CART ============
  function renderCart() {
    // Supprimer les anciens items
    const existingItems = cartItemsEl.querySelectorAll('.cart-item');
    existingItems.forEach(el => el.remove());

    if (cart.length === 0) {
      if (cartEmptyEl) cartEmptyEl.style.display = 'block';
      if (cartTotalEl) cartTotalEl.textContent = '0 FCFA';
      if (cartCountEl) cartCountEl.textContent = '0';
      return;
    }

    if (cartEmptyEl) cartEmptyEl.style.display = 'none';

    cart.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="cart-item__visual">${item.svg || ''}</div>
        <div class="cart-item__info">
          <h4>${item.name || 'Produit'}</h4>
          <div class="cart-item__row">
            <span class="cart-item__price">${item.qty || 1} × ${formatPrice(item.price || 0)}</span>
            <button type="button" class="cart-item__remove" data-remove="${item.id || index}">Retirer</button>
          </div>
        </div>
      `;
      cartItemsEl.appendChild(row);
    });

    const total = cart.reduce((sum, item) => sum + (item.qty || 1) * (item.price || 0), 0);
    const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
    
    if (cartTotalEl) cartTotalEl.textContent = formatPrice(total);
    if (cartCountEl) cartCountEl.textContent = count;

    // Événements de suppression
    cartItemsEl.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        cart = cart.filter(item => (item.id || '') !== btn.dataset.remove);
        saveCart();
        renderCart();
      });
    });
  }

  // ============ ADD TO CART ============
  function addToCart(id, name, price, qty, svgMarkup) {
    // Vérifier que les données sont valides
    if (!id || !name || isNaN(price) || price <= 0) {
      console.error('❌ Données produit invalides :', { id, name, price });
      return false;
    }

    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty = (existing.qty || 1) + (qty || 1);
    } else {
      cart.push({ 
        id: id, 
        name: name, 
        price: price, 
        qty: qty || 1, 
        svg: svgMarkup || '' 
      });
    }
    saveCart();
    renderCart();
    return true;
  }

  // ============ DRAWER CONTROLS ============
  function openDrawer() {
    if (cartDrawer) {
      cartDrawer.classList.add('is-open');
      cartDrawer.setAttribute('aria-hidden', 'false');
    }
    if (cartOverlay) cartOverlay.classList.add('is-open');
  }

  function closeDrawer() {
    if (cartDrawer) {
      cartDrawer.classList.remove('is-open');
      cartDrawer.setAttribute('aria-hidden', 'true');
    }
    if (cartOverlay) cartOverlay.classList.remove('is-open');
  }

  // Événements du panier
  cartToggle.addEventListener('click', openDrawer);
  if (cartClose) cartClose.addEventListener('click', closeDrawer);
  if (cartOverlay) cartOverlay.addEventListener('click', closeDrawer);
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  // ============ GESTION DES PRODUITS ============
  if (shopCards.length === 0) {
    console.warn('⚠️ Aucun produit trouvé sur cette page');
    renderCart();
    return;
  }

  shopCards.forEach(card => {
    const qtyValEl = card.querySelector('[data-qty-val]');
    const addBtn = card.querySelector('[data-add-to-cart]');
    let qty = 1;

    // Vérifier que le produit a les attributs nécessaires
    const hasRequiredAttrs = card.dataset.id && card.dataset.name && card.dataset.price;
    
    if (!hasRequiredAttrs) {
      console.warn('⚠️ Produit sans attributs data-* :', card);
      return;
    }

    // Gestion des boutons + et -
    card.querySelectorAll('.qty__btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (btn.dataset.action === 'inc') qty += 1;
        if (btn.dataset.action === 'dec') qty = Math.max(1, qty - 1);
        if (qtyValEl) qtyValEl.textContent = qty;
      });
    });

    // Bouton "Ajouter au panier"
    if (addBtn) {
      addBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        const id = card.dataset.id;
        const name = card.dataset.name;
        const price = parseFloat(card.dataset.price);

        // Récupérer l'image (supporte .shop-card__visual img ET .detail-hero__visual img)
        let visual = card.querySelector('.shop-card__visual img');
        if (!visual) visual = card.querySelector('.detail-hero__visual img');
        const svgMarkup = visual ? visual.outerHTML : '';

        // Ajouter au panier
        const success = addToCart(id, name, price, qty, svgMarkup);

        if (success) {
          // Feedback visuel
          addBtn.classList.add('is-added');
          const originalText = addBtn.textContent;
          addBtn.textContent = '✅ Ajouté !';
          setTimeout(() => {
            addBtn.classList.remove('is-added');
            addBtn.textContent = originalText;
          }, 1500);

          // Réinitialiser la quantité
          qty = 1;
          if (qtyValEl) qtyValEl.textContent = qty;

          // Ouvrir le panier
          openDrawer();
        } else {
          alert('❌ Erreur : impossible d\'ajouter ce produit. Vérifiez les données.');
        }
      });
    }
  });

  // Initialiser l'affichage du panier
  renderCart();
  console.log('✅ Panier initialisé avec', cart.length, 'article(s)');
})();

// ============ Hero network animation ============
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

console.log('✅ Tous les scripts sont chargés !');
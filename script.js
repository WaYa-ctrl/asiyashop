/* ============================================
   Asiya Shop — интерактив лендинга
   ============================================ */

/* --- Эмодзи для товаров (для корзины) --- */
const EMOJI_MAP = {
  'Платье «Радуга»': '👗',
  'Комплект «Облачко»': '🧶',
  'Худи «Космос»': '🧥',
  'Пижама «Звёздочки»': '🌙',
};

/* --- Состояние корзины --- */
let cart = [];

/* --- DOM --- */
const cartCount   = document.getElementById('cartCount');
const cartDrawer  = document.getElementById('cartDrawer');
const overlay     = document.getElementById('overlay');
const cartBody    = document.getElementById('cartBody');
const cartTotal   = document.getElementById('cartTotal');
const toast       = document.getElementById('toast');
const burger      = document.getElementById('burger');
const nav         = document.getElementById('nav');

/* --- Открытие/закрытие корзины --- */
function openCart() {
  cartDrawer.classList.add('open');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartDrawer.classList.remove('open');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelector('.cart-btn').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
overlay.addEventListener('click', () => {
  closeCart();
  closeMenu();
});

/* --- Кнопка корзины в шапке --- */
function updateCartBadge() {
  const qty = cart.reduce((s, i) => s + i.qty, 0);
  cartCount.textContent = qty;
  cartCount.classList.toggle('show', qty > 0);
}

/* --- Рендер корзины --- */
function renderCart() {
  if (cart.length === 0) {
    cartBody.innerHTML = '<p class="cart-empty">Корзина пуста. Добавьте что-нибудь милое 🧸</p>';
  } else {
    cartBody.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item__emoji">${EMOJI_MAP[item.name] || '🧸'}</div>
        <div class="cart-item__info">
          <h4>${item.name}</h4>
          <div class="cart-item__price">${formatPrice(item.price)} ₽</div>
          <div class="cart-item__qty">
            <button data-action="dec" data-name="${item.name}">−</button>
            <span>${item.qty} шт.</span>
            <button data-action="inc" data-name="${item.name}">+</button>
          </div>
        </div>
        <button class="cart-item__remove" data-action="remove" data-name="${item.name}" aria-label="Удалить">✕</button>
      </div>
    `).join('');

    // обработчики внутри корзины
    cartBody.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const name   = btn.dataset.name;
        if (action === 'inc')      changeQty(name, 1);
        else if (action === 'dec') changeQty(name, -1);
        else if (action === 'remove') removeItem(name);
      });
    });
  }

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  cartTotal.textContent = formatPrice(total) + ' ₽';
  updateCartBadge();
}

function formatPrice(n) {
  return n.toLocaleString('ru-RU');
}

function changeQty(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.name !== name);
  renderCart();
}
function removeItem(name) {
  cart = cart.filter(i => i.name !== name);
  renderCart();
}

/* --- Добавление в корзину --- */
document.querySelectorAll('.add-to-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const name  = btn.dataset.name;
    const price = parseInt(btn.dataset.price, 10);
    const existing = cart.find(i => i.name === name);
    if (existing) existing.qty += 1;
    else cart.push({ name, price, qty: 1 });
    renderCart();
    showToast(`${name} — в корзине!`);
    // лёгкая анимация иконки корзины
    const cartIcon = document.querySelector('.cart-btn');
    cartIcon.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }],
      { duration: 350, easing: 'ease' }
    );
  });
});

/* --- Избранное --- */
document.querySelectorAll('.product__fav').forEach(fav => {
  fav.addEventListener('click', e => {
    e.stopPropagation();
    fav.classList.toggle('active');
    fav.textContent = fav.classList.contains('active') ? '♥' : '♡';
    showToast(fav.classList.contains('active') ? 'Добавлено в избранное ❤️' : 'Убрано из избранного');
  });
});

/* --- Toast-уведомления --- */
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* --- Мобильное меню --- */
function openMenu() {
  nav.classList.add('open');
  burger.classList.add('open');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeMenu() {
  nav.classList.remove('open');
  burger.classList.remove('open');
  if (!cartDrawer.classList.contains('open')) {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
}
burger.addEventListener('click', () => {
  nav.classList.contains('open') ? closeMenu() : openMenu();
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

/* --- Закрытие по Escape --- */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeCart(); closeMenu(); }
});

/* --- Форма подписки --- */
document.getElementById('subscribeForm').addEventListener('submit', e => {
  e.preventDefault();
  const input = e.target.querySelector('input');
  const email = input.value.trim();
  if (!email) return;
  showToast('Спасибо! Промокод −10% уже летит к вам 💌');
  e.target.reset();
});

/* --- Появление при скролле --- */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('in');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.cat, .product, .feature, .review, .section__head')
  .forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });

/* --- Инициализация --- */
renderCart();

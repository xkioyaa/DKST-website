/* =============================================
   DKST ARCHIVE — Логика каталога
   ============================================= */
(function () {
  'use strict';

  const grid = document.getElementById('catalog-grid');
  const searchInput = document.getElementById('catalog-search');
  const tabs = document.querySelectorAll('.catalog__tab');
  const modal = document.getElementById('product-modal');
  const modalClose = document.getElementById('modal-close');
  const burger = document.getElementById('burger-btn');
  const mobileNav = document.getElementById('mobile-nav');

  const checkoutModal = document.getElementById('checkout-modal');
  const checkoutCloseBtn = document.getElementById('checkout-close');
  const checkoutBuyBtn = document.getElementById('modal-buy-btn');
  const checkoutForm = document.getElementById('checkout-form');
  const checkoutLoading = document.getElementById('checkout-loading');
  const checkoutReceipt = document.getElementById('checkout-receipt');
  const checkoutTabs = document.querySelectorAll('[data-checkout-tab]');
  const checkoutPanelCard = document.getElementById('checkout-panel-card');
  const checkoutPanelSbp = document.getElementById('checkout-panel-sbp');
  const checkoutCopyBtn = document.getElementById('checkout-sbp-copy');
  const checkoutRequisites = document.getElementById('checkout-requisites');
  const checkoutCardNumber = document.getElementById('checkout-card-number');
  const checkoutCardExpiry = document.getElementById('checkout-card-expiry');
  const checkoutCardCvc = document.getElementById('checkout-card-cvc');
  const checkoutUsername = document.getElementById('checkout-username');
  const checkoutFullname = document.getElementById('checkout-fullname');
  const checkoutAddress = document.getElementById('checkout-address');
  const checkoutOrderNumber = document.getElementById('checkout-order-number');
  const checkoutReceiptUsername = document.getElementById('checkout-receipt-username');
  const checkoutReceiptClose = document.getElementById('checkout-receipt-close');

  let activeCategory = 'all';
  let lastFocused = null;
  let currentProduct = null;
  let checkoutTimer = null;
  let copyTimer = null;

  /* --- Переключение мобильного меню --- */
  function setMenu(open) {
    if (!mobileNav || !burger) return;
    mobileNav.classList.toggle('header__mobile-nav--open', open);
    burger.setAttribute('aria-expanded', String(open));
  }

  /* --- Форматирование цены: 2 250 ₽ --- */
  function formatPrice(price) {
    return price.toLocaleString('ru-RU') + ' \u20BD';
  }

  /* --- Ссылка на Telegram для лота --- */
  function buildTgLink(product) {
    const text = 'Привет! Интересует лот ' + product.id + ' (' + product.title + ', ' + product.size + ', ' + product.price + ' \u20BD) с сайта DKST';
    return 'https://t.me/' + product.seller + '?text=' + encodeURIComponent(text);
  }

  /* --- Соответствие категорий табов и данных --- */
  const CATEGORY_MAP = { shoes: 'Обувь', outerwear: 'Верхняя одежда', jeans: 'Джинсы', pants: 'Штаны', accessories: 'Аксессуары' };

  /* --- Фильтрация: категория + живой поиск --- */
  function getFilteredProducts() {
    const query = searchInput.value.trim().toLowerCase();
    return window.PRODUCTS.filter(function (p) {
      const matchCategory = activeCategory === 'all' || p.category === CATEGORY_MAP[activeCategory];
      const matchSearch = !query || p.id.toLowerCase().includes(query) || p.title.toLowerCase().includes(query);
      return matchCategory && matchSearch;
    });
  }

  /* --- Создание одной карточки --- */
  function createCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.setAttribute('role', 'listitem');
    card.dataset.id = product.id;
    card.tabIndex = 0;

    card.innerHTML =
      '<div class="product-card__img-wrap">' +
        '<img class="product-card__img" src="' + product.image + '" alt="' + product.title + ' — фото товара" width="300" height="400" loading="lazy" />' +
        '<div class="product-card__badges">' +
          '<span class="badge badge--id">' + product.id + '</span>' +
          '<span class="badge badge--condition badge--condition-used">' + product.condition + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="product-card__body">' +
        '<h3 class="product-card__name">' + product.title + '</h3>' +
        '<p class="product-card__meta">' + product.size + ' · @' + product.seller + '</p>' +
        '<p class="product-card__price">' + formatPrice(product.price) + '</p>' +
        '<button class="btn btn--primary product-card__buy" type="button">Купить в TG</button>' +
      '</div>';

    return card;
  }

  /* --- Отрисовка каталога --- */
  function renderCatalog() {
    const products = getFilteredProducts();
    grid.innerHTML = '';

    if (!products.length) {
      grid.innerHTML = '<p class="product-card__meta" style="padding: var(--space-lg);">Ничего не найдено — измени фильтр или запрос.</p>';
      return;
    }

    const fragment = document.createDocumentFragment();
    products.forEach(function (product) {
      fragment.appendChild(createCard(product));
    });
    grid.appendChild(fragment);
  }

  /* --- Открытие модального окна --- */
  function openModal(product) {
    currentProduct = product;
    lastFocused = document.activeElement;
    document.getElementById('modal-img').src = product.image;
    document.getElementById('modal-img').alt = product.title + ' — фото товара';
    document.getElementById('modal-id').textContent = product.id;
    document.getElementById('modal-product-name').textContent = product.title;
    document.getElementById('modal-price').textContent = formatPrice(product.price);
    document.getElementById('modal-condition').textContent = product.condition;
    document.getElementById('modal-size').textContent = product.size;
    document.getElementById('modal-category').textContent = product.category;
    document.getElementById('modal-desc').textContent = product.desc;

    const tgLink = document.getElementById('modal-tg-link');
    tgLink.href = buildTgLink(product);
    tgLink.textContent = 'Купить в TG';

    modal.classList.add('modal--open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  /* --- Закрытие модального окна --- */
  function closeModal() {
    modal.classList.remove('modal--open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    lastFocused = null;
  }

  /* --- Делегирование кликов по сетке --- */
  grid.addEventListener('click', function (e) {
    const card = e.target.closest('.product-card');
    if (!card) return;
    const product = window.PRODUCTS.find(function (p) { return p.id === card.dataset.id; });
    if (!product) return;

    if (e.target.closest('.product-card__buy')) {
      window.open(buildTgLink(product), '_blank', 'noopener');
      return;
    }
    if (e.target.closest('.product-card__img-wrap') || e.target.closest('.product-card__name')) {
      openModal(product);
    }
  });

  /* --- Открытие модалки с клавиатуры --- */
  grid.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (e.target.closest('.product-card__buy')) return;
    const card = e.target.closest('.product-card');
    if (!card) return;
    const product = window.PRODUCTS.find(function (p) { return p.id === card.dataset.id; });
    if (product) openModal(product);
  });

  /* --- Живой поиск --- */
  searchInput.addEventListener('input', renderCatalog);

  /* --- Фильтр по категориям --- */
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.classList.remove('catalog__tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('catalog__tab--active');
      tab.setAttribute('aria-selected', 'true');
      activeCategory = tab.dataset.category;
      renderCatalog();
    });
  });

  /* --- Закрытие модалки --- */
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && checkoutModal && checkoutModal.classList.contains('checkout--open')) {
      closeCheckout();
      return;
    }
    if (e.key === 'Escape' && modal.classList.contains('modal--open')) closeModal();
    if (e.key === 'Escape' && mobileNav && mobileNav.classList.contains('header__mobile-nav--open')) setMenu(false);
  });

  /* --- Управление мобильным меню --- */
  if (burger && mobileNav) {
    burger.addEventListener('click', function () {
      setMenu(!mobileNav.classList.contains('header__mobile-nav--open'));
    });
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });
  }

  /* --- Ловушка фокуса в модалке --- */
  modal.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !modal.classList.contains('modal--open')) return;
    const items = modal.querySelectorAll('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])');
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* --- Ошибки полей чекаута --- */
  function clearFieldError(input) {
    if (!input) return;
    input.classList.remove('checkout__input--error');
    input.removeAttribute('aria-invalid');
    input.setCustomValidity('');
  }

  function markFieldError(input) {
    if (!input) return;
    input.classList.add('checkout__input--error');
    input.setAttribute('aria-invalid', 'true');
    input.setCustomValidity('Заполните поле корректно');
  }

  /* --- Копирование в буфер обмена --- */
  function legacyCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (err) {}
    document.body.removeChild(area);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).catch(function () { legacyCopy(text); });
    } else {
      legacyCopy(text);
    }
  }

  /* --- Вкладки оплаты --- */
  function activateCheckoutTab(name) {
    checkoutTabs.forEach(function (tab) {
      const active = tab.dataset.checkoutTab === name;
      tab.classList.toggle('checkout__tab--active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    if (checkoutPanelCard) checkoutPanelCard.hidden = name !== 'card';
    if (checkoutPanelSbp) checkoutPanelSbp.hidden = name !== 'sbp';
  }

  checkoutTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activateCheckoutTab(tab.dataset.checkoutTab);
    });
  });

  /* --- Сброс состояния чекаута --- */
  function resetCheckout() {
    clearTimeout(checkoutTimer);
    clearTimeout(copyTimer);
    if (checkoutForm) {
      checkoutForm.reset();
      checkoutForm.hidden = false;
    }
    if (checkoutLoading) checkoutLoading.hidden = true;
    if (checkoutReceipt) checkoutReceipt.hidden = true;
    if (checkoutCopyBtn) checkoutCopyBtn.textContent = 'СКОПИРОВАТЬ НОМЕР';
    [checkoutCardNumber, checkoutCardExpiry, checkoutCardCvc, checkoutUsername, checkoutFullname, checkoutAddress].forEach(clearFieldError);
    activateCheckoutTab('card');
  }

  /* --- Открытие и закрытие чекаута --- */
  function openCheckout() {
    if (!checkoutModal) return;
    resetCheckout();
    checkoutModal.classList.add('checkout--open');
    checkoutModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (checkoutCloseBtn) checkoutCloseBtn.focus();
  }

  function closeCheckout() {
    if (!checkoutModal) return;
    resetCheckout();
    checkoutModal.classList.remove('checkout--open');
    checkoutModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = modal.classList.contains('modal--open') ? 'hidden' : '';
  }

  /* --- Переход из карточки товара в чекаут --- */
  if (checkoutBuyBtn) {
    checkoutBuyBtn.addEventListener('click', function () {
      if (!currentProduct) return;
      document.getElementById('checkout-lot-id').textContent = 'ID: ' + currentProduct.id;
      document.getElementById('checkout-lot-name').textContent = currentProduct.title;
      document.getElementById('checkout-lot-price').textContent = formatPrice(currentProduct.price);
      closeModal();
      openCheckout();
    });
  }

  /* --- Копирование номера СБП --- */
  if (checkoutCopyBtn) {
    checkoutCopyBtn.addEventListener('click', function () {
      const phone = checkoutRequisites.textContent.split('//')[0].trim();
      copyToClipboard(phone);
      checkoutCopyBtn.textContent = 'СКОПИРОВАНО';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        checkoutCopyBtn.textContent = 'СКОПИРОВАТЬ НОМЕР';
      }, 2000);
    });
  }

  /* --- Маска номера карты --- */
  if (checkoutCardNumber) {
    checkoutCardNumber.addEventListener('input', function () {
      const digits = checkoutCardNumber.value.replace(/\D/g, '').slice(0, 16);
      const groups = digits.match(/.{1,4}/g);
      checkoutCardNumber.value = groups ? groups.join(' ') : '';
    });
  }

  /* --- Маска срока действия ММ/ГГ --- */
  if (checkoutCardExpiry) {
    checkoutCardExpiry.addEventListener('input', function (e) {
      const isDeleting = e.inputType && e.inputType.indexOf('delete') === 0;
      let digits = checkoutCardExpiry.value.replace(/\D/g, '').slice(0, 4);
      if (digits.length === 1 && digits > '1') digits = '0' + digits;

      if (digits.length > 2) {
        checkoutCardExpiry.value = digits.slice(0, 2) + '/' + digits.slice(2);
      } else if (digits.length === 2 && !isDeleting) {
        checkoutCardExpiry.value = digits + '/';
      } else {
        checkoutCardExpiry.value = digits;
      }
    });
  }

  /* --- Только цифры в CVC --- */
  if (checkoutCardCvc) {
    checkoutCardCvc.addEventListener('input', function () {
      checkoutCardCvc.value = checkoutCardCvc.value.replace(/\D/g, '').slice(0, 3);
    });
  }

  /* --- Снятие ошибки при вводе --- */
  if (checkoutForm) {
    checkoutForm.querySelectorAll('.checkout__input').forEach(function (input) {
      input.addEventListener('input', function () { clearFieldError(input); });
    });
  }

  /* --- Валидация формы --- */
  function validateCheckout() {
    let firstInvalid = null;

    function check(input, isValid) {
      if (isValid) {
        clearFieldError(input);
      } else {
        markFieldError(input);
        if (!firstInvalid) firstInvalid = input;
      }
    }

    check(checkoutUsername, checkoutUsername.value.trim() !== '');
    check(checkoutFullname, checkoutFullname.value.trim() !== '');
    check(checkoutAddress, checkoutAddress.value.trim() !== '');

    const activeTab = checkoutModal.querySelector('.checkout__tab--active');
    if (activeTab && activeTab.dataset.checkoutTab === 'card') {
      check(checkoutCardNumber, checkoutCardNumber.value.replace(/\D/g, '').length === 16);
      check(checkoutCardExpiry, checkoutCardExpiry.value.length === 5);
      check(checkoutCardCvc, /^\d{3}$/.test(checkoutCardCvc.value));
    }

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.reportValidity();
      return false;
    }
    return true;
  }

  /* --- Отправка формы и экран чека --- */
  if (checkoutForm) {
    checkoutForm.noValidate = true;
    checkoutForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateCheckout()) return;

      const username = checkoutUsername.value.trim();
      const receiptName = username.charAt(0) === '@' ? username : '@' + username;

      checkoutForm.hidden = true;
      checkoutLoading.hidden = false;
      checkoutReceipt.hidden = true;

      clearTimeout(checkoutTimer);
      checkoutTimer = setTimeout(function () {
        checkoutLoading.hidden = true;
        checkoutReceipt.hidden = false;
        checkoutOrderNumber.textContent = '#DKST-' + Math.floor(1000 + Math.random() * 9000);
        checkoutReceiptUsername.textContent = receiptName;
      }, 2000);
    });
  }

  /* --- Закрытие чекаута --- */
  if (checkoutCloseBtn) checkoutCloseBtn.addEventListener('click', closeCheckout);
  if (checkoutReceiptClose) checkoutReceiptClose.addEventListener('click', closeCheckout);
  if (checkoutModal) {
    checkoutModal.addEventListener('click', function (e) {
      if (e.target === checkoutModal) closeCheckout();
    });
  }

  /* --- Стартовая отрисовка --- */
  renderCatalog();
})();

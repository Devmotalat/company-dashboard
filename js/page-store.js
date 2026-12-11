// Store page: the only screen that creates sales. Picking products fills a
// cart, the customer form identifies who is buying, and Confirm Order writes
// the sale into the stored data so every other page picks it up.

var db = loadDb();
var cart = [];               // [{ productId, qty }]
var searchText = '';
var categoryFilter = 'all';
var lastOrderTotal = null;   // set after a confirmed order, shows the "done" box

function cartQuantityFor(productId) {
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].productId === productId) {
      return cart[i].qty;
    }
  }
  return 0;
}

function renderCategoryFilter() {
  var select = document.getElementById('categoryFilter');
  var categories = allCategories(db);
  var html = '<option value="all">' + t('prod.allCategories') + '</option>';
  for (var i = 0; i < categories.length; i++) {
    html += '<option value="' + escapeHtml(categories[i]) + '">' + escapeHtml(categoryName(categories[i])) + '</option>';
  }
  select.innerHTML = html;
  select.value = categoryFilter;
}

function renderGrid() {
  var html = '';

  for (var i = 0; i < db.products.length; i++) {
    var p = db.products[i];
    if (categoryFilter !== 'all' && p.category !== categoryFilter) {
      continue;
    }
    if (searchText && p.name.toLowerCase().indexOf(searchText) === -1) {
      continue;
    }

    var status = stockStatus(p);
    var inCart = cartQuantityFor(p.id);
    var badge = status === 'out'
      ? '<span class="pill pill-red">' + t('prod.out') + '</span>'
      : (status === 'low' ? '<span class="pill pill-amber">' + t('prod.low') + '</span>' : '<span class="pill pill-green">' + t('prod.available') + '</span>');

    html += '<article class="product-card">';
    html += '<div class="product-photo">' + categoryIcon(p.category) + badge + '</div>';
    html += '<div class="product-body">';
    html += '<div class="product-cat">' + escapeHtml(categoryName(p.category)) + '</div>';
    html += '<div class="product-name">' + escapeHtml(p.name) + '</div>';
    html += '<div class="product-price">' + formatNumber(p.price) + ' <span>' + t('common.egp') + '</span></div>';
    html += '<div class="card-sub">' + tFill('store.stockLeft', { n: p.stock }) + '</div>';
    html += '<div class="stepper" data-product="' + p.id + '">' +
      '<button type="button" data-step="-1">-</button>' +
      '<span id="qty-' + p.id + '">' + Math.max(1, inCart) + '</span>' +
      '<button type="button" data-step="1">+</button></div>';
    html += '<button type="button" class="btn btn-primary" data-add="' + p.id + '"' + (status === 'out' ? ' disabled style="opacity:.45;cursor:not-allowed"' : '') + '>' +
      t('store.addToCart') + '</button>';
    html += '</div></article>';
  }

  if (!html) {
    html = '<div class="empty">' + t('prod.empty') + '</div>';
  }
  document.getElementById('productGrid').innerHTML = html;

  var steppers = document.querySelectorAll('.stepper');
  for (var s = 0; s < steppers.length; s++) {
    steppers[s].onclick = function (event) {
      var button = event.target;
      if (button.tagName !== 'BUTTON') {
        return;
      }
      var productId = this.getAttribute('data-product');
      var label = document.getElementById('qty-' + productId);
      var next = parseInt(label.textContent, 10) + parseInt(button.getAttribute('data-step'), 10);
      label.textContent = Math.max(1, next);
    };
  }

  var addButtons = document.querySelectorAll('[data-add]');
  for (var b = 0; b < addButtons.length; b++) {
    addButtons[b].onclick = function () {
      addToCart(this.getAttribute('data-add'));
    };
  }
}

function addToCart(productId) {
  var product = productById(db, productId);
  var label = document.getElementById('qty-' + productId);
  var qty = parseInt(label.textContent, 10);
  var already = cartQuantityFor(productId);

  if (product.stock <= 0) {
    alert(t('store.notEnough'));
    return;
  }
  if (already + qty > product.stock) {
    alert(t('store.notEnough'));
    return;
  }

  var found = false;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].productId === productId) {
      cart[i].qty += qty;
      found = true;
    }
  }
  if (!found) {
    cart.push({ productId: productId, qty: qty });
  }
  label.textContent = '1';
  lastOrderTotal = null;
  renderCart();
  updateCartCount();
}

function removeFromCart(productId) {
  var kept = [];
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].productId !== productId) {
      kept.push(cart[i]);
    }
  }
  cart = kept;
  renderCart();
  updateCartCount();
}

function cartTotal() {
  var total = 0;
  for (var i = 0; i < cart.length; i++) {
    var product = productById(db, cart[i].productId);
    if (product) {
      total += product.price * cart[i].qty;
    }
  }
  return total;
}

function updateCartCount() {
  var count = 0;
  for (var i = 0; i < cart.length; i++) {
    count += cart[i].qty;
  }
  document.getElementById('cartCount').textContent = count;

  // the phone bar only shows while there is something in the cart
  var bar = document.getElementById('cartBar');
  if (bar) {
    bar.classList.toggle('is-empty', count === 0);
    document.getElementById('cartBarValue').textContent = formatMoney(cartTotal());
  }
}

function renderCart() {
  var box = document.getElementById('cartCard');

  // keep whatever the user already typed in the customer form
  var typedName = document.getElementById('cName') ? document.getElementById('cName').value : '';
  var typedPhone = document.getElementById('cPhone') ? document.getElementById('cPhone').value : '';
  var typedCity = document.getElementById('cCity') ? document.getElementById('cCity').value : '';

  if (lastOrderTotal !== null) {
    box.innerHTML =
      '<div class="done-box">' +
      '<div class="done-check">✓</div>' +
      '<div class="card-title">' + t('store.done') + '</div>' +
      '<div class="card-sub" style="margin:6px 0 12px">' + t('store.doneText') + '</div>' +
      '<div style="font-size:20px;font-weight:700;margin-bottom:14px">' + formatMoney(lastOrderTotal) + '</div>' +
      '<button type="button" class="btn" id="newOrderBtn" style="width:100%">' + t('store.newOrder') + '</button>' +
      '</div>';
    document.getElementById('newOrderBtn').onclick = function () {
      lastOrderTotal = null;
      renderCart();
    };
    return;
  }

  var html = '<div class="card-head"><div class="card-title">' + t('store.yourCart') + '</div>' +
    '<span class="pill pill-grey">' + cart.length + '</span></div>';

  if (cart.length === 0) {
    html += '<div class="empty">' + t('store.cartEmpty') + '</div>';
  } else {
    for (var i = 0; i < cart.length; i++) {
      var product = productById(db, cart[i].productId);
      if (!product) {
        continue;
      }
      html += '<div class="cart-line">' +
        '<span class="thumb">' + categoryIcon(product.category) + '</span>' +
        '<div style="flex:1">' +
        '<div class="cart-line-name">' + escapeHtml(product.name) + '</div>' +
        '<div class="cart-line-meta">' + escapeHtml(categoryName(product.category)) + ' · ' + cart[i].qty + ' × ' + formatMoney(product.price) + '</div>' +
        '<button type="button" class="link-btn danger" data-remove="' + product.id + '" style="padding:0">' + t('store.remove') + '</button>' +
        '</div>' +
        '<div style="font-weight:600;font-size:12.5px">' + formatMoney(product.price * cart[i].qty) + '</div>' +
        '</div>';
    }
  }

  html += '<div class="cart-total-row"><span>' + t('store.total') + '</span><strong>' + formatMoney(cartTotal()) + '</strong></div>';

  // customer details
  var savedCustomers = '';
  var list = db.customers.slice(0, 60);
  for (var c = 0; c < list.length; c++) {
    savedCustomers += '<option value="' + list[c].id + '">' + escapeHtml(list[c].name) + ' · ' + list[c].phone + '</option>';
  }

  html += '<div style="margin-top:14px">' +
    '<div class="eyebrow">' + t('store.customerDetails') + '</div>' +
    '<div class="card-sub" style="margin-bottom:8px">' + t('store.chooseExisting') + '</div>' +
    '<div class="field"><label>' + t('store.existing') + '</label>' +
    '<select id="savedCustomer"><option value="">-</option>' + savedCustomers + '</select></div>' +
    '<div class="form-stack">' +
    '<div class="field"><label>' + t('store.name') + '</label><input type="text" id="cName" value="' + escapeHtml(typedName) + '"></div>' +
    '<div class="field"><label>' + t('store.phone') + '</label><input type="text" id="cPhone" value="' + escapeHtml(typedPhone) + '"></div>' +
    '<div class="field"><label>' + t('store.city') + '</label><input type="text" id="cCity" value="' + escapeHtml(typedCity) + '"></div>' +
    '</div>' +
    '<button type="button" class="btn btn-primary" id="confirmBtn" style="width:100%;margin-top:12px">' + t('store.confirm') + '</button>' +
    '</div>';

  box.innerHTML = html;

  var removeButtons = box.querySelectorAll('[data-remove]');
  for (var r = 0; r < removeButtons.length; r++) {
    removeButtons[r].onclick = function () {
      removeFromCart(this.getAttribute('data-remove'));
    };
  }

  var savedSelect = document.getElementById('savedCustomer');
  if (savedSelect) {
    savedSelect.onchange = function () {
      var customer = customerById(db, this.value);
      if (customer) {
        document.getElementById('cName').value = customer.name;
        document.getElementById('cPhone').value = customer.phone;
        document.getElementById('cCity').value = customer.city;
      }
    };
  }

  var confirmButton = document.getElementById('confirmBtn');
  if (confirmButton) {
    confirmButton.onclick = confirmOrder;
  }
}

function nextSaleId() {
  var highest = 0;
  for (var i = 0; i < db.sales.length; i++) {
    var number = parseInt(db.sales[i].id.replace('S', ''), 10);
    if (number > highest) {
      highest = number;
    }
  }
  var next = highest + 1;
  return 'S' + (next < 100 ? ('00' + next).slice(-3) : String(next));
}

function nextCustomerId() {
  var highest = 0;
  for (var i = 0; i < db.customers.length; i++) {
    var number = parseInt(db.customers[i].id.replace('C', ''), 10);
    if (number > highest) {
      highest = number;
    }
  }
  var next = highest + 1;
  return 'C' + ('00' + next).slice(-3);
}

function confirmOrder() {
  if (cart.length === 0) {
    alert(t('store.needCart'));
    return;
  }

  var name = document.getElementById('cName').value.trim();
  var phone = document.getElementById('cPhone').value.trim();
  var city = document.getElementById('cCity').value.trim();

  if (!name || !phone) {
    alert(t('store.needCustomer'));
    return;
  }

  // use the saved customer when the phone number already exists
  var customer = null;
  for (var i = 0; i < db.customers.length; i++) {
    if (db.customers[i].phone === phone) {
      customer = db.customers[i];
    }
  }
  if (!customer) {
    customer = { id: nextCustomerId(), name: name, phone: phone, city: city || '-' };
    db.customers.push(customer);
  } else {
    customer.name = name;
    if (city) {
      customer.city = city;
    }
  }

  var total = 0;
  for (var c = 0; c < cart.length; c++) {
    var line = cart[c];
    var product = productById(db, line.productId);
    if (!product || product.stock < line.qty) {
      alert(t('store.notEnough'));
      return;
    }
    db.sales.push({
      id: nextSaleId(),
      date: BUSINESS_TODAY,
      customerId: customer.id,
      productId: product.id,
      qty: line.qty,
      unitPrice: product.price,
      unitCost: product.cost
    });
    product.stock -= line.qty;
    total += product.price * line.qty;
  }

  saveDb(db);
  cart = [];
  lastOrderTotal = total;
  updateCartCount();
  renderGrid();
  renderCart();
}

function scrollToCart() {
  document.getElementById('cartPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderPage() {
  pageTitle('page.title.store');
  renderCategoryFilter();
  renderGrid();
  renderCart();
  updateCartCount();
}

window.renderPage = renderPage;

if (initShell('store')) {
  renderPage();

  document.getElementById('searchBox').oninput = function () {
    searchText = this.value.trim().toLowerCase();
    renderGrid();
  };

  document.getElementById('categoryFilter').onchange = function () {
    categoryFilter = this.value;
    renderGrid();
  };

  document.getElementById('cartBtn').onclick = scrollToCart;
  document.getElementById('cartBarBtn').onclick = scrollToCart;
}

// Products page: the product table with add / edit / delete, and the stock
// recommendations underneath it.

var db = loadDb();
var searchText = '';
var categoryFilter = 'all';

function renderKpis() {
  var health = inventoryHealth(db.products);
  var cards = [
    { label: t('prod.totalProducts'), sub: t('prod.totalProductsSub'), value: health.total, icon: ICONS.box, accent: 'accent-navy' },
    { label: t('prod.totalStock'), sub: t('prod.totalStockSub'), value: health.units, icon: ICONS.chart, accent: 'accent-teal' },
    { label: t('prod.lowStock'), sub: t('prod.lowStockSub'), value: health.low, icon: ICONS.tag, accent: 'accent-amber' },
    { label: t('prod.outStock'), sub: t('prod.outStockSub'), value: health.out, icon: ICONS.cart, accent: 'accent-amber' }
  ];

  var html = '';
  for (var i = 0; i < cards.length; i++) {
    html += '<article class="kpi ' + cards[i].accent + '">' +
      '<div class="kpi-top"><span class="kpi-label">' + cards[i].label + '</span><span class="kpi-icon">' + cards[i].icon + '</span></div>' +
      '<div class="kpi-value">' + cards[i].value + '</div>' +
      '<div class="kpi-foot">' + cards[i].sub + '</div>' +
      '</article>';
  }
  document.getElementById('productKpis').innerHTML = html;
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

function renderTable() {
  var html = '';

  for (var i = 0; i < db.products.length; i++) {
    var p = db.products[i];
    if (categoryFilter !== 'all' && p.category !== categoryFilter) {
      continue;
    }
    if (searchText) {
      var haystack = (p.id + ' ' + p.name + ' ' + p.category + ' ' + categoryName(p.category)).toLowerCase();
      if (haystack.indexOf(searchText) === -1) {
        continue;
      }
    }

    html += '<tr>' +
      '<td class="muted">' + p.id + '</td>' +
      '<td class="name-cell"><span class="thumb" style="width:26px;height:26px;display:inline-flex;vertical-align:middle;margin-inline-end:8px">' +
      categoryIcon(p.category) + '</span>' + escapeHtml(p.name) + '</td>' +
      '<td>' + escapeHtml(categoryName(p.category)) + '</td>' +
      '<td class="num">' + formatMoney(p.price) + '</td>' +
      '<td class="num">' + formatMoney(p.cost) + '</td>' +
      '<td class="num">' + p.stock + '</td>' +
      '<td>' + statusPill(stockStatus(p)) + '</td>' +
      '<td style="white-space:nowrap">' +
      '<button type="button" class="link-btn" data-edit="' + p.id + '">' + t('common.edit') + '</button>' +
      '<button type="button" class="link-btn danger" data-delete="' + p.id + '">' + t('common.delete') + '</button>' +
      '</td></tr>';
  }

  if (!html) {
    html = '<tr><td colspan="8"><div class="empty">' + t('prod.empty') + '</div></td></tr>';
  }
  document.getElementById('productRows').innerHTML = html;

  var editButtons = document.querySelectorAll('#productRows [data-edit]');
  for (var e = 0; e < editButtons.length; e++) {
    editButtons[e].onclick = function () {
      openProductForm(this.getAttribute('data-edit'));
    };
  }

  var deleteButtons = document.querySelectorAll('#productRows [data-delete]');
  for (var d = 0; d < deleteButtons.length; d++) {
    deleteButtons[d].onclick = function () {
      deleteProduct(this.getAttribute('data-delete'));
    };
  }
}

function nextProductId() {
  var highest = 0;
  for (var i = 0; i < db.products.length; i++) {
    var number = parseInt(db.products[i].id.replace('P', ''), 10);
    if (number > highest) {
      highest = number;
    }
  }
  var next = highest + 1;
  return 'P' + (next < 10 ? '0' : '') + next;
}

function openProductForm(productId) {
  var product = productId ? productById(db, productId) : null;
  var categories = allCategories(db);
  var isNew = !product;

  var categoryOptions = '';
  for (var i = 0; i < categories.length; i++) {
    var selected = product && product.category === categories[i] ? ' selected' : '';
    categoryOptions += '<option value="' + escapeHtml(categories[i]) + '"' + selected + '>' + escapeHtml(categoryName(categories[i])) + '</option>';
  }

  var backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML =
    '<div class="modal">' +
    '<div class="modal-head"><h3>' + (isNew ? t('prod.addTitle') : t('prod.editTitle')) + '</h3>' +
    '<button type="button" class="modal-close" id="modalClose">×</button></div>' +
    '<div class="field"><label>' + t('prod.name') + '</label><input type="text" id="fName" value="' + (product ? escapeHtml(product.name) : '') + '"></div>' +
    '<div class="field"><label>' + t('common.category') + '</label><select id="fCategory">' + categoryOptions + '</select></div>' +
    '<div class="field"><label>' + t('common.price') + '</label><input type="number" id="fPrice" min="1" value="' + (product ? product.price : '') + '"></div>' +
    '<div class="field"><label>' + t('common.cost') + '</label><input type="number" id="fCost" min="1" value="' + (product ? product.cost : '') + '"></div>' +
    '<div class="field"><label>' + t('common.stock') + '</label><input type="number" id="fStock" min="0" value="' + (product ? product.stock : 0) + '"></div>' +
    '<div class="form-error" id="formError" style="display:none"></div>' +
    '<div class="modal-foot">' +
    '<button type="button" class="btn" id="modalCancel">' + t('common.cancel') + '</button>' +
    '<button type="button" class="btn btn-primary" id="modalSave">' + t('common.save') + '</button>' +
    '</div></div>';

  document.body.appendChild(backdrop);

  function close() {
    document.body.removeChild(backdrop);
  }

  document.getElementById('modalClose').onclick = close;
  document.getElementById('modalCancel').onclick = close;

  document.getElementById('modalSave').onclick = function () {
    var name = document.getElementById('fName').value.trim();
    var price = parseFloat(document.getElementById('fPrice').value);
    var cost = parseFloat(document.getElementById('fCost').value);
    var stock = parseInt(document.getElementById('fStock').value, 10);
    var category = document.getElementById('fCategory').value;
    var errorBox = document.getElementById('formError');

    if (!name) {
      errorBox.textContent = t('prod.needName');
      errorBox.style.display = 'block';
      return;
    }
    if (!(price > 0) || !(cost > 0)) {
      errorBox.textContent = t('prod.needPrice');
      errorBox.style.display = 'block';
      return;
    }
    if (isNaN(stock) || stock < 0) {
      stock = 0;
    }

    if (isNew) {
      db.products.push({
        id: nextProductId(),
        name: name,
        category: category,
        price: price,
        cost: cost,
        stock: stock
      });
    } else {
      product.name = name;
      product.category = category;
      product.price = price;
      product.cost = cost;
      product.stock = stock;
    }

    saveDb(db);
    close();
    renderPage();
  };
}

function deleteProduct(productId) {
  if (!confirm(t('common.confirmDelete'))) {
    return;
  }
  var kept = [];
  for (var i = 0; i < db.products.length; i++) {
    if (db.products[i].id !== productId) {
      kept.push(db.products[i]);
    }
  }
  db.products = kept;
  saveDb(db);
  renderPage();
}

// ------------------------------------------------------- stock recommendations

function renderRecommendations() {
  var rows = inventoryRecommendations(db);
  var html = '';

  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    html += '<tr>' +
      '<td class="name-cell">' + escapeHtml(row.name) + '</td>' +
      '<td class="num">' + row.stock + '</td>' +
      '<td class="num">' + (row.perDay < 0.1 ? row.perDay.toFixed(2) : row.perDay.toFixed(1)) + '</td>' +
      '<td class="num">' + coverText(row.cover) + '</td>' +
      '<td class="num"><strong>' + row.reorder + '</strong></td>' +
      '<td>' + urgencyPill(row.urgency) + '</td>' +
      '<td class="reco-reason">' + recommendationReason(row) + '</td>' +
      '</tr>';
  }
  document.getElementById('recoRows').innerHTML = html;
}

function renderPage() {
  pageTitle('page.title.products');
  renderKpis();
  renderCategoryFilter();
  renderTable();
  renderRecommendations();
  wrapTables();
}

window.renderPage = renderPage;

if (initShell('products')) {
  renderPage();

  document.getElementById('searchBox').oninput = function () {
    searchText = this.value.trim().toLowerCase();
    renderTable();
  };

  document.getElementById('categoryFilter').onchange = function () {
    categoryFilter = this.value;
    renderTable();
  };

  document.getElementById('addProductBtn').onclick = function () {
    openProductForm(null);
  };
}

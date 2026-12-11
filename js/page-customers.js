// Customers page: the directory table, the search and the detail view with
// one customer's purchase history.

var db = loadDb();
var selectedCustomerId = null;
var searchText = '';
var statusFilter = 'all';

function renderCustomerKpis() {
  var list = customerStats(db);
  var active = 0;
  for (var i = 0; i < list.length; i++) {
    if (list[i].active) {
      active++;
    }
  }
  var top = list.length ? list[0] : null;

  var html = '';
  html += '<div class="mini-kpi"><div class="v">' + list.length + '</div><div class="l">' + t('cust.totalCustomers') + '</div></div>';
  html += '<div class="mini-kpi"><div class="v">' + active + '</div><div class="l">' + t('customers.active') + '</div></div>';
  html += '<div class="mini-kpi"><div class="v">' + (list.length - active) + '</div><div class="l">' + t('customers.inactive') + '</div></div>';
  html += '<div class="mini-kpi"><div class="v" style="font-size:16px">' + (top ? escapeHtml(top.name) : '-') + '</div>' +
    '<div class="l">' + t('cust.topCustomer') + (top ? ' · ' + formatMoney(top.spent) : '') + '</div></div>';

  document.getElementById('customerKpis').innerHTML = html;
}

function matchesFilters(customer) {
  if (statusFilter === 'active' && !customer.active) {
    return false;
  }
  if (statusFilter === 'inactive' && customer.active) {
    return false;
  }
  if (!searchText) {
    return true;
  }
  var haystack = (customer.name + ' ' + customer.phone + ' ' + customer.city + ' ' + customer.id).toLowerCase();
  return haystack.indexOf(searchText) !== -1;
}

function renderTable() {
  var list = customerStats(db);
  var rows = '';
  var shown = 0;

  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    if (!matchesFilters(c)) {
      continue;
    }
    shown++;
    rows += '<tr>' +
      '<td class="name-cell">' + escapeHtml(c.name) + '</td>' +
      '<td>' + c.phone + '</td>' +
      '<td>' + escapeHtml(c.city) + '</td>' +
      '<td class="num">' + c.orders + '</td>' +
      '<td class="num">' + formatMoney(c.spent) + '</td>' +
      '<td>' + (c.lastPurchase || '-') + '</td>' +
      '<td>' + customerPill(c.active) + '</td>' +
      '<td><button type="button" class="btn btn-sm" data-customer="' + c.id + '">' + t('common.view') + '</button></td>' +
      '</tr>';
  }

  if (shown === 0) {
    rows = '<tr><td colspan="8"><div class="empty">' + t('cust.empty') + '</div></td></tr>';
  }

  document.getElementById('customerRows').innerHTML = rows;

  var buttons = document.querySelectorAll('#customerRows button[data-customer]');
  for (var b = 0; b < buttons.length; b++) {
    buttons[b].onclick = function () {
      selectedCustomerId = this.getAttribute('data-customer');
      renderPage();
      window.scrollTo(0, 0);
    };
  }
}

function renderDetail() {
  var customer = null;
  for (var i = 0; i < db.customers.length; i++) {
    if (db.customers[i].id === selectedCustomerId) {
      customer = db.customers[i];
    }
  }
  if (!customer) {
    return;
  }

  var history = purchaseHistory(db, customer.id);
  var total = 0;
  for (var h = 0; h < history.length; h++) {
    total += history[h].amount;
  }
  var average = history.length ? total / history.length : 0;
  var initials = customer.name.substring(0, 1);

  var rows = '';
  for (var r = 0; r < history.length; r++) {
    var row = history[r];
    rows += '<tr>' +
      '<td>' + row.sale.date + '</td>' +
      '<td>' + escapeHtml(row.productName) + '</td>' +
      '<td class="num">' + row.sale.qty + '</td>' +
      '<td class="num">' + formatMoney(row.amount) + '</td>' +
      '</tr>';
  }

  var html = '';
  html += '<button type="button" class="btn btn-sm" id="backBtn" style="margin-bottom:14px">← ' + t('cust.back') + '</button>';
  html += '<div class="card">';
  html += '<div class="detail-head">';
  html += '<span class="avatar">' + escapeHtml(initials) + '</span>';
  html += '<div><div class="card-title">' + escapeHtml(customer.name) + '</div>' +
    '<div class="card-sub">' + customer.id + ' · ' + customer.phone + ' · ' + escapeHtml(customer.city) + '</div></div>';
  html += '<div style="margin-inline-start:auto">' + customerPill(history.length > 0 && daysBetween(history[0].sale.date, BUSINESS_TODAY) <= ACTIVE_DAYS) + '</div>';
  html += '</div>';

  html += '<div class="kpi-mini-row" style="margin-bottom:18px">';
  html += '<div class="mini-kpi"><div class="v">' + history.length + '</div><div class="l">' + t('cust.totalOrders') + '</div></div>';
  html += '<div class="mini-kpi"><div class="v">' + formatMoney(total) + '</div><div class="l">' + t('cust.totalSpent') + '</div></div>';
  html += '<div class="mini-kpi"><div class="v">' + formatMoney(average) + '</div><div class="l">' + t('cust.avgOrder') + '</div></div>';
  html += '<div class="mini-kpi"><div class="v">' + (history.length ? history[0].sale.date : '-') + '</div><div class="l">' + t('cust.last') + '</div></div>';
  html += '</div>';

  html += '<div class="card-head"><div class="card-title">' + t('cust.history') + '</div></div>';
  html += '<div class="table-wrap"><table class="table"><thead><tr>' +
    '<th>' + t('common.date') + '</th>' +
    '<th>' + t('common.product') + '</th>' +
    '<th class="num">' + t('common.qty') + '</th>' +
    '<th class="num">' + t('cust.amount') + '</th>' +
    '</tr></thead><tbody>' + (rows || '<tr><td colspan="4"><div class="empty">' + t('common.none') + '</div></td></tr>') + '</tbody></table></div>';

  html += '</div>';

  document.getElementById('detail').innerHTML = html;
  document.getElementById('backBtn').onclick = function () {
    selectedCustomerId = null;
    renderPage();
  };
}

function renderPage() {
  pageTitle('page.title.customers');
  renderCustomerKpis();

  var directory = document.getElementById('directory');
  var detail = document.getElementById('detail');

  if (selectedCustomerId) {
    directory.style.display = 'none';
    detail.style.display = 'block';
    renderDetail();
  } else {
    directory.style.display = 'block';
    detail.style.display = 'none';
    renderTable();
  }
}

window.renderPage = renderPage;

if (initShell('customers')) {
  renderPage();

  document.getElementById('searchBox').oninput = function () {
    searchText = this.value.trim().toLowerCase();
    renderTable();
  };

  document.getElementById('statusFilter').onchange = function () {
    statusFilter = this.value;
    renderTable();
  };
}

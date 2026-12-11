// Reports page: one printable management report for a chosen month, compared
// with the month before it. The numbers are the same functions the dashboard
// uses, so the report can never disagree with the screen.

var db = loadDb();
var reportMonth = latestMonth(db);

// ------------------------------------------------------------ month numbers

function monthSummary(key) {
  var currentSales = salesOfMonth(db, key);
  var previousKey = previousMonthKey(key);
  var previousSales = salesOfMonth(db, previousKey);

  return {
    key: key,
    previousKey: previousKey,
    sales: currentSales,
    current: totalsOf(currentSales),
    previous: totalsOf(previousSales)
  };
}

function purchasingCustomers(sales) {
  var seen = {};
  var list = [];
  for (var i = 0; i < sales.length; i++) {
    if (!seen[sales[i].customerId]) {
      seen[sales[i].customerId] = true;
      list.push(sales[i].customerId);
    }
  }
  return list;
}

function customerRowsOfMonth(sales) {
  var map = {};
  for (var i = 0; i < sales.length; i++) {
    var sale = sales[i];
    if (!map[sale.customerId]) {
      map[sale.customerId] = { id: sale.customerId, revenue: 0, orders: 0, units: 0 };
    }
    map[sale.customerId].revenue += saleRevenue(sale);
    map[sale.customerId].orders++;
    map[sale.customerId].units += sale.qty;
  }

  var rows = [];
  for (var id in map) {
    if (map.hasOwnProperty(id)) {
      var customer = customerById(db, id);
      map[id].name = customer ? customer.name : id;
      rows.push(map[id]);
    }
  }
  rows.sort(function (a, b) {
    return b.revenue - a.revenue;
  });
  return rows;
}

function productRowsOfMonth(sales) {
  var map = {};
  for (var i = 0; i < sales.length; i++) {
    var sale = sales[i];
    if (!map[sale.productId]) {
      map[sale.productId] = { id: sale.productId, revenue: 0, profit: 0, units: 0, orders: 0 };
    }
    map[sale.productId].revenue += saleRevenue(sale);
    map[sale.productId].profit += saleRevenue(sale) - saleCost(sale);
    map[sale.productId].units += sale.qty;
    map[sale.productId].orders++;
  }

  var rows = [];
  for (var id in map) {
    if (map.hasOwnProperty(id)) {
      var product = productById(db, id);
      map[id].name = product ? product.name : id;
      map[id].category = product ? product.category : '-';
      map[id].margin = map[id].revenue ? (map[id].profit / map[id].revenue) * 100 : 0;
      rows.push(map[id]);
    }
  }
  rows.sort(function (a, b) {
    return b.revenue - a.revenue;
  });
  return rows;
}

// ---------------------------------------------------------------- fragments

function figure(label, value) {
  return '<div><span>' + label + '</span><strong>' + value + '</strong></div>';
}

function kpiBlock(title, current, previous, difference, growth, isPoints) {
  var growthClass = growth === null ? 'flat' : (growth >= 0 ? 'up' : 'down');
  return '<div class="report-kpi">' +
    '<div class="rk-title">' + title + '<span class="delta ' + growthClass + '">' + deltaText(growth) + '</span></div>' +
    '<div class="rk-value">' + current + '</div>' +
    '<div class="rk-line"><span>' + t('common.current') + '</span><strong>' + current + '</strong></div>' +
    '<div class="rk-line"><span>' + t('common.previous') + '</span><strong>' + previous + '</strong></div>' +
    '<div class="rk-line"><span>' + t('common.difference') + '</span><strong>' + difference + '</strong></div>' +
    '<div class="rk-line"><span>' + t('common.growth') + '</span><strong>' + (isPoints ? difference : deltaText(growth)) + '</strong></div>' +
    '</div>';
}

function calcBlock(index, title, meaning, formula, substitution, interpretation) {
  return '<div class="calc-block">' +
    '<div class="calc-head"><span class="idx">' + index + '</span><h4>' + title + '</h4></div>' +
    '<div class="calc-grid">' +
    '<div class="calc-cell"><div class="k">' + t('rep.meaning') + '</div><div class="v">' + meaning + '</div></div>' +
    '<div class="calc-cell"><div class="k">' + t('rep.formula') + '</div><div class="v"><span class="formula">' + formula + '</span></div></div>' +
    '<div class="calc-cell"><div class="k">' + t('rep.result') + '</div><div class="v">' + substitution + '</div></div>' +
    '<div class="calc-cell"><div class="k">' + t('rep.interpretation') + '</div><div class="v">' + interpretation + '</div></div>' +
    '</div></div>';
}

function sectionTitle(eyebrow, title, sub) {
  return '<div class="eyebrow">' + eyebrow + '</div><h3>' + title + '</h3><div class="sub">' + sub + '</div>';
}

// ------------------------------------------------------------------ report

function buildReport() {
  var data = monthSummary(reportMonth);
  var cur = data.current;
  var prev = data.previous;
  var health = inventoryHealth(db.products);
  var customers = customerRowsOfMonth(data.sales);
  var products = productRowsOfMonth(data.sales);
  var purchasing = purchasingCustomers(data.sales);
  var previousPurchasing = purchasingCustomers(salesOfMonth(db, data.previousKey));

  var revenueGrowth = growthPercent(cur.revenue, prev.revenue);
  var ordersGrowth = growthPercent(cur.orders, prev.orders);
  var profitGrowth = growthPercent(cur.profit, prev.profit);
  var aovGrowth = growthPercent(cur.aov, prev.aov);
  var marginDifference = cur.margin - prev.margin;
  var marginGrowth = growthPercent(cur.margin, prev.margin);

  var revenuePerCustomer = purchasing.length ? cur.revenue / purchasing.length : 0;
  var previousRevenuePerCustomer = previousPurchasing.length ? prev.revenue / previousPurchasing.length : 0;
  var perCustomerGrowth = growthPercent(revenuePerCustomer, previousRevenuePerCustomer);

  var topCustomer = customers.length ? customers[0] : null;
  var topShare = topCustomer && cur.revenue ? (topCustomer.revenue / cur.revenue) * 100 : 0;

  var html = '';

  // ---- header
  html += '<div class="report-head">' +
    '<div style="display:flex;gap:12px;align-items:center">' +
    '<span class="brand-mark">' + ICONS.logo + '</span>' +
    '<div><h2>' + t('rep.headTitle') + '</h2><div class="sub">' + t('rep.headSub') + '</div></div>' +
    '</div>' +
    '<div class="report-period">' + t('rep.periodLabel') +
    '<strong>' + monthLabel(data.key) + '</strong>' +
    '<span style="display:block;margin-top:6px">' + t('rep.comparedWith') + ' ' + monthLabel(data.previousKey) + '</span>' +
    '</div></div>';

  html += '<div class="report-body">';

  // ---- executive overview
  html += '<div class="report-block">';
  html += '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
    '<div>' + sectionTitle(t('snapshot.eyebrow'), t('rep.execTitle'), t('rep.execSub')) + '</div>' +
    '<span class="pill pill-navy">' + t('rep.live') + '</span></div>';

  html += '<div class="narrative"><span class="n">01</span><div style="flex:1">' +
    '<p>' + tFill('rep.n1', { revenue: formatMoney(cur.revenue), profit: formatMoney(cur.profit), month: monthLabel(data.key) }) + '</p>' +
    '<div class="figures">' + figure(t('common.revenue'), formatMoney(cur.revenue)) +
    figure(t('common.profit'), formatMoney(cur.profit)) +
    figure(t('common.orders'), formatNumber(cur.orders)) + '</div></div></div>';

  html += '<div class="narrative"><span class="n">02</span><div style="flex:1">' +
    '<p>' + tFill('rep.n2', { growth: deltaText(revenueGrowth), previous: monthLabel(data.previousKey), orders: formatNumber(cur.orders) }) + '</p>' +
    '<div class="figures">' + figure(t('common.revenue'), deltaText(revenueGrowth)) +
    figure(t('common.orders'), deltaText(ordersGrowth)) +
    figure(t('kpi.aov'), deltaText(aovGrowth)) + '</div></div></div>';

  html += '<div class="narrative"><span class="n">03</span><div style="flex:1">' +
    '<p>' + tFill('rep.n3', { attention: formatPercent(health.attentionShare), low: health.low, out: health.out }) + '</p>' +
    '<div class="figures">' + figure(t('rep.attentionRate'), formatPercent(health.attentionShare)) +
    figure(t('products.low'), health.low + ' ' + t('common.products')) +
    figure(t('products.out'), health.out + ' ' + t('common.products')) + '</div></div></div>';

  html += '<div class="report-kpis">';
  html += kpiBlock(t('sales.totalRevenue'), formatMoney(cur.revenue), formatMoney(prev.revenue), signedMoney(cur.revenue - prev.revenue), revenueGrowth);
  html += kpiBlock(t('sales.totalOrders'), formatNumber(cur.orders) + ' ' + t('common.orders'), formatNumber(prev.orders) + ' ' + t('common.orders'), signedNumber(cur.orders - prev.orders), ordersGrowth);
  html += kpiBlock(t('sales.grossProfit'), formatMoney(cur.profit), formatMoney(prev.profit), signedMoney(cur.profit - prev.profit), profitGrowth);
  html += kpiBlock(t('sales.grossMargin'), formatPercent(cur.margin), formatPercent(prev.margin), signedPoints(marginDifference), marginGrowth);
  html += kpiBlock(t('sales.aov'), formatMoney(cur.aov), formatMoney(prev.aov), signedMoney(cur.aov - prev.aov), aovGrowth);
  html += '</div>';
  html += '</div>';

  // ---- calculation guide
  html += '<div class="report-block">';
  html += sectionTitle(t('rep.calcEyebrow'), t('rep.calcTitle'), t('rep.calcSub'));
  html += calcBlock('01', t('sales.totalRevenue'), t('rep.mRevenue'), 'Revenue = SUM(qty × unit price)',
    formatMoney(cur.revenue), tFill('rep.iRevenue', { growth: deltaText(revenueGrowth), previous: monthLabel(data.previousKey) }));
  html += calcBlock('02', t('sales.totalOrders'), t('rep.mOrders'), 'Total Orders = COUNT(sales)',
    formatNumber(cur.orders) + ' ' + t('common.orders'), tFill('rep.iOrders', { growth: deltaText(ordersGrowth), previous: monthLabel(data.previousKey) }));
  html += calcBlock('03', t('sales.grossProfit'), t('rep.mProfit'), 'Gross Profit = Revenue − Cost',
    formatMoney(cur.revenue) + ' − ' + formatMoney(cur.cost) + ' = ' + formatMoney(cur.profit),
    tFill('rep.iProfit', { growth: deltaText(profitGrowth) }));
  html += calcBlock('04', t('sales.grossMargin'), t('rep.mMargin'), 'Profit Margin = (Gross Profit ÷ Revenue) × 100',
    '(' + formatMoney(cur.profit) + ' ÷ ' + formatMoney(cur.revenue) + ') × 100 = ' + formatPercent(cur.margin),
    tFill('rep.iMargin', { margin: formatPercent(cur.margin), points: signedPoints(marginDifference) }));
  html += calcBlock('05', t('sales.aov'), t('rep.mAov'), 'Average Order Value = Revenue ÷ Total Orders',
    formatMoney(cur.revenue) + ' ÷ ' + formatNumber(cur.orders) + ' = ' + formatMoney(cur.aov),
    tFill('rep.iAov', { growth: deltaText(aovGrowth), previous: monthLabel(data.previousKey) }));
  html += '</div>';

  // ---- customers
  html += '<div class="report-block">';
  html += sectionTitle(t('customers.eyebrow'), t('rep.custTitle'), t('rep.custSub'));
  html += '<div class="report-kpis" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">';
  html += '<div class="report-kpi"><div class="rk-title">' + t('rep.purchasing') + '</div><div class="rk-value">' + purchasing.length + '</div>' +
    '<div class="rk-line"><span>' + t('common.previous') + '</span><strong>' + previousPurchasing.length + '</strong></div></div>';
  html += '<div class="report-kpi"><div class="rk-title">' + t('rep.revPerCustomer') + '</div><div class="rk-value">' + formatMoney(revenuePerCustomer) + '</div>' +
    '<div class="rk-line"><span>' + t('common.growth') + '</span><strong>' + deltaText(perCustomerGrowth) + '</strong></div></div>';
  html += '<div class="report-kpi"><div class="rk-title">' + t('rep.topContribution') + '</div><div class="rk-value">' +
    (topCustomer ? escapeHtml(topCustomer.name) : '-') + '</div>' +
    '<div class="rk-line"><span>' + t('common.revenue') + '</span><strong>' + (topCustomer ? formatMoney(topCustomer.revenue) : '-') + '</strong></div>' +
    '<div class="rk-line"><span>' + t('common.share') + '</span><strong>' + formatPercent(topShare) + '</strong></div></div>';
  html += '</div>';

  html += '<table class="table"><thead><tr><th>' + t('rep.rank') + '</th><th>' + t('common.customer') + '</th>' +
    '<th class="num">' + t('common.revenue') + '</th><th class="num">' + t('common.orders') + '</th>' +
    '<th class="num">' + t('rep.unitsSold') + '</th><th class="num">' + t('rep.revShare') + '</th></tr></thead><tbody>';

  for (var c = 0; c < Math.min(5, customers.length); c++) {
    var row = customers[c];
    html += '<tr><td>' + (c + 1) + '</td><td class="name-cell">' + escapeHtml(row.name) + '</td>' +
      '<td class="num">' + formatMoney(row.revenue) + '</td>' +
      '<td class="num">' + row.orders + '</td>' +
      '<td class="num">' + row.units + '</td>' +
      '<td class="num">' + formatPercent(cur.revenue ? (row.revenue / cur.revenue) * 100 : 0) + '</td></tr>';
  }
  if (!customers.length) {
    html += '<tr><td colspan="6"><div class="empty">' + t('rep.empty') + '</div></td></tr>';
  }
  html += '</tbody></table>';
  html += '</div>';

  // ---- products
  html += '<div class="report-block">';
  html += sectionTitle(t('products.eyebrow'), t('rep.prodTitle'), t('rep.prodSub'));
  html += '<div class="report-kpis" style="grid-template-columns:repeat(2,1fr);margin-bottom:12px">';
  html += '<div class="report-kpi"><div class="rk-title">' + t('rep.unitsSold') + '</div><div class="rk-value">' + formatNumber(cur.units) + '</div></div>';
  html += '<div class="report-kpi"><div class="rk-title">' + t('rep.contributing') + '</div><div class="rk-value">' + products.length + '</div></div>';
  html += '</div>';
  html += '<table class="table"><thead><tr><th>' + t('common.product') + '</th><th>' + t('common.category') + '</th>' +
    '<th class="num">' + t('rep.unitsSold') + '</th><th class="num">' + t('common.revenue') + '</th>' +
    '<th class="num">' + t('common.margin') + '</th><th style="width:140px">' + t('common.share') + '</th></tr></thead><tbody>';

  for (var p = 0; p < Math.min(8, products.length); p++) {
    var prod = products[p];
    var share = cur.revenue ? (prod.revenue / cur.revenue) * 100 : 0;
    html += '<tr><td class="name-cell">' + escapeHtml(prod.name) + '</td><td>' + escapeHtml(prod.category) + '</td>' +
      '<td class="num">' + prod.units + '</td>' +
      '<td class="num">' + formatMoney(prod.revenue) + '</td>' +
      '<td class="num">' + formatPercent(prod.margin) + '</td>' +
      '<td><div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, share).toFixed(1) + '%"></div></div></td></tr>';
  }
  if (!products.length) {
    html += '<tr><td colspan="6"><div class="empty">' + t('rep.empty') + '</div></td></tr>';
  }
  html += '</tbody></table>';
  html += '</div>';

  // ---- inventory
  html += '<div class="report-block">';
  html += sectionTitle(t('prod.eyebrow'), t('rep.invTitle'), t('rep.invSub'));
  html += '<div class="report-kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">';
  html += '<div class="report-kpi"><div class="rk-title">' + t('rep.healthyRate') + '</div><div class="rk-value">' + formatPercent(health.healthyShare) + '</div>' +
    '<div class="rk-line"><span class="formula">' + health.healthy + ' / ' + health.total + ' × 100</span></div></div>';
  html += '<div class="report-kpi"><div class="rk-title">' + t('rep.attentionRate') + '</div><div class="rk-value">' + formatPercent(health.attentionShare) + '</div>' +
    '<div class="rk-line"><span class="formula">(' + health.low + ' + ' + health.out + ') / ' + health.total + ' × 100</span></div></div>';
  html += '<div class="report-kpi"><div class="rk-title">' + t('rep.inventoryAtCost') + '</div><div class="rk-value">' + formatMoney(health.value) + '</div>' +
    '<div class="rk-line"><span>' + formatNumber(health.units) + ' ' + t('common.units') + '</span></div></div>';
  html += '<div class="report-kpi"><div class="rk-title">' + t('rep.healthyProducts') + '</div><div class="rk-value">' + health.healthy + '</div>' +
    '<div class="rk-line"><span>' + t('common.total') + ' ' + health.total + '</span></div></div>';
  html += '</div>';

  html += '<div class="card-sub" style="margin-bottom:6px">' + t('rep.threshold') + '</div>';
  html += '<table class="table"><thead><tr><th>' + t('common.product') + '</th><th>' + t('common.category') + '</th>' +
    '<th class="num">' + t('rep.stockUnits') + '</th><th>' + t('common.status') + '</th></tr></thead><tbody>';
  var attentionRows = 0;
  for (var q = 0; q < db.products.length; q++) {
    var item = db.products[q];
    if (stockStatus(item) === 'available') {
      continue;
    }
    attentionRows++;
    html += '<tr><td class="name-cell">' + escapeHtml(item.name) + '</td><td>' + escapeHtml(item.category) + '</td>' +
      '<td class="num">' + item.stock + '</td><td>' + statusPill(stockStatus(item)) + '</td></tr>';
  }
  if (!attentionRows) {
    html += '<tr><td colspan="4"><div class="empty">' + t('common.none') + '</div></td></tr>';
  }
  html += '</tbody></table>';
  html += '</div>';

  // ---- forecast (extra to the video, required by the report)
  var forecast = salesForecast(db, 3);
  if (forecast) {
    html += '<div class="report-block">';
    html += sectionTitle(t('forecast.eyebrow'), t('rep.forecastTitle'), t('rep.forecastSub'));
    html += '<table class="table"><thead><tr><th>' + t('rep.month') + '</th><th class="num">' + t('forecast.estimate') + '</th></tr></thead><tbody>';
    for (var f = 0; f < forecast.forecast.length; f++) {
      html += '<tr><td class="name-cell">' + monthLabel(forecast.forecast[f].key) + '</td>' +
        '<td class="num">' + formatMoney(forecast.forecast[f].value) + '</td></tr>';
    }
    html += '</tbody></table>';
    html += '<div class="note" style="margin-top:10px">' + t('forecast.method') + ': ' + t('forecast.methodValue') +
      ' · ' + t('forecast.error') + ': ' + formatPercent(forecast.error) + '<br>' + t('forecast.a1') + '</div>';
    html += '</div>';
  }

  // ---- recommendations
  var recos = inventoryRecommendations(db);
  html += '<div class="report-block">';
  html += sectionTitle(t('forecast.eyebrow'), t('rep.recoTitle'), t('rep.recoSub'));
  html += '<table class="table"><thead><tr><th>' + t('common.product') + '</th><th class="num">' + t('common.stock') + '</th>' +
    '<th class="num">' + t('prod.cover') + '</th><th class="num">' + t('prod.reorder') + '</th>' +
    '<th>' + t('prod.urgency') + '</th><th>' + t('prod.reason') + '</th></tr></thead><tbody>';
  var shownRecos = 0;
  for (var r = 0; r < recos.length; r++) {
    if (recos[r].urgency === 'ok' || recos[r].urgency === 'idle') {
      continue;
    }
    if (shownRecos >= 8) {
      break;
    }
    shownRecos++;
    html += '<tr><td class="name-cell">' + escapeHtml(recos[r].name) + '</td>' +
      '<td class="num">' + recos[r].stock + '</td>' +
      '<td class="num">' + coverText(recos[r].cover) + '</td>' +
      '<td class="num"><strong>' + recos[r].reorder + '</strong></td>' +
      '<td>' + urgencyPill(recos[r].urgency) + '</td>' +
      '<td class="reco-reason">' + recommendationReason(recos[r]) + '</td></tr>';
  }
  if (!shownRecos) {
    html += '<tr><td colspan="6"><div class="empty">' + t('common.none') + '</div></td></tr>';
  }
  html += '</tbody></table>';
  html += '<div class="note" style="margin-top:10px">' + t('prod.recoNote') + '</div>';
  html += '</div>';

  // ---- findings
  html += '<div class="report-block">';
  html += sectionTitle(t('rep.findEyebrow'), t('rep.findTitle'), t('rep.findSub'));
  html += '<div class="findings">';
  html += '<div class="finding"><h4><span>01</span>' + t('rep.f1') + '</h4>' +
    '<div class="mini">' + figure(t('common.revenue'), deltaText(revenueGrowth)) +
    figure(t('common.orders'), deltaText(ordersGrowth)) +
    figure(t('kpi.aov'), deltaText(aovGrowth)) + '</div>' +
    '<p>' + tFill('rep.f1text', { growth: deltaText(revenueGrowth), previous: monthLabel(data.previousKey) }) + '</p></div>';
  html += '<div class="finding"><h4><span>02</span>' + t('rep.f2') + '</h4>' +
    '<div class="mini">' + figure(t('common.profit'), deltaText(profitGrowth)) +
    figure(t('common.margin'), formatPercent(cur.margin)) +
    figure(t('common.difference'), signedPoints(marginDifference)) + '</div>' +
    '<p>' + tFill('rep.f2text', { margin: formatPercent(cur.margin), previous: formatPercent(prev.margin), points: signedPoints(marginDifference) }) + '</p></div>';
  html += '<div class="finding"><h4><span>03</span>' + t('rep.f3') + '</h4>' +
    '<div class="mini">' + figure(t('rep.purchasing'), String(purchasing.length)) +
    figure(t('common.share'), formatPercent(topShare)) + '</div>' +
    '<p>' + tFill('rep.f3text', { name: topCustomer ? escapeHtml(topCustomer.name) : '-', share: formatPercent(topShare) }) + '</p></div>';
  var topCategory = categoryTotals(db).length ? categoryTotals(db)[0] : null;
  html += '<div class="finding"><h4><span>04</span>' + t('rep.f4') + '</h4>' +
    '<div class="mini">' + figure(t('common.category'), topCategory ? escapeHtml(topCategory.category) : '-') +
    figure(t('common.share'), topCategory ? formatPercent(topCategory.share) : '-') + '</div>' +
    '<p>' + tFill('rep.f4text', { category: topCategory ? escapeHtml(topCategory.category) : '-', share: topCategory ? formatPercent(topCategory.share) : '-' }) + '</p></div>';
  html += '</div>';
  html += '</div>';

  html += '<div class="card-sub" style="border-top:1px solid #e5ebf3;padding-top:12px">' + t('rep.footer') + '</div>';
  html += '</div>';

  document.getElementById('reportDoc').innerHTML = html;
  wrapTables();
}

// ----------------------------------------------------------------- helpers

function signedMoney(value) {
  var sign = value > 0 ? '+' : (value < 0 ? '-' : '');
  return '\u2066' + sign + Math.round(Math.abs(value)).toLocaleString('en-US') + '\u2069 ' + t('common.egp');
}

function signedNumber(value) {
  var sign = value > 0 ? '+' : '';
  return '\u2066' + sign + formatNumber(value) + '\u2069';
}

function signedPoints(value) {
  var sign = value > 0 ? '+' : '';
  return '\u2066' + sign + value.toFixed(1) + ' pp\u2069';
}

function fillMonthSelect() {
  var select = document.getElementById('monthSelect');
  var months = recordedMonths(db);
  var html = '';
  for (var i = months.length - 1; i >= 0; i--) {
    html += '<option value="' + months[i] + '"' + (months[i] === reportMonth ? ' selected' : '') + '>' + monthLabel(months[i]) + '</option>';
  }
  select.innerHTML = html;
}

function renderPage() {
  pageTitle('page.title.reports');
  fillMonthSelect();
  buildReport();
}

window.renderPage = renderPage;

if (initShell('reports')) {
  renderPage();

  document.getElementById('monthSelect').onchange = function () {
    reportMonth = this.value;
    buildReport();
  };

  document.getElementById('generateBtn').onclick = function () {
    buildReport();
  };

  document.getElementById('printBtn').onclick = function () {
    window.print();
  };

  document.getElementById('resetBtn').onclick = function () {
    if (!confirm(t('rep.resetConfirm'))) {
      return;
    }
    resetDb();
    db = loadDb();
    reportMonth = latestMonth(db);
    renderPage();
  };

  // A backup is just the stored JSON, so exporting it is enough to keep one.
  document.getElementById('exportBtn').onclick = function () {
    var blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'company-data-backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  document.getElementById('importBtn').onclick = function () {
    document.getElementById('importFile').click();
  };

  document.getElementById('importFile').onchange = function () {
    var file = this.files[0];
    if (!file) {
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        if (!data.products || !data.customers || !data.sales) {
          throw new Error('missing tables');
        }
        saveDb(data);
        db = loadDb();
        reportMonth = latestMonth(db);
        renderPage();
      } catch (err) {
        alert(t('rep.importFailed'));
      }
    };
    reader.readAsText(file);
    this.value = '';
  };
}

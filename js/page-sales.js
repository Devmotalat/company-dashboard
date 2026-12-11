// Sales page: the totals, three short readings of the numbers, and the full
// list of transactions with a search box and a month filter.

var db = loadDb();
var searchText = '';
var monthFilter = 'all';

function renderKpis() {
  var totals = totalsOf(db.sales);
  var highest = 0;
  for (var i = 0; i < db.sales.length; i++) {
    var value = saleRevenue(db.sales[i]);
    if (value > highest) {
      highest = value;
    }
  }

  var cards = [
    { label: t('sales.totalRevenue'), sub: t('sales.totalRevenueSub'), value: formatNumber(totals.revenue), unit: t('common.egp'), icon: ICONS.money, accent: 'accent-navy' },
    { label: t('sales.grossProfit'), sub: t('sales.grossProfitSub'), value: formatNumber(totals.profit), unit: t('common.egp'), icon: ICONS.percent, accent: 'accent-teal' },
    { label: t('sales.grossMargin'), sub: t('sales.grossMarginSub'), value: formatPercent(totals.margin), icon: ICONS.chart, accent: 'accent-navy' },
    { label: t('sales.totalOrders'), sub: t('sales.totalOrdersSub'), value: formatNumber(totals.orders), icon: ICONS.cart, accent: 'accent-navy' },
    { label: t('sales.aov'), sub: t('sales.aovSub'), value: totals.aov.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), unit: t('common.egp'), icon: ICONS.tag, accent: 'accent-navy' },
    { label: t('sales.highest'), sub: t('sales.highestSub'), value: formatNumber(highest), unit: t('common.egp'), icon: ICONS.box, accent: 'accent-amber' }
  ];

  var html = '';
  for (var c = 0; c < cards.length; c++) {
    var card = cards[c];
    html += '<article class="kpi ' + card.accent + '">' +
      '<div class="kpi-top"><span class="kpi-label">' + card.label + '</span><span class="kpi-icon">' + card.icon + '</span></div>' +
      '<div class="kpi-value">' + card.value + (card.unit ? '<span class="unit">' + card.unit + '</span>' : '') + '</div>' +
      '<div class="kpi-foot">' + card.sub + '</div>' +
      '</article>';
  }
  document.getElementById('salesKpis').innerHTML = html;
}

function renderInsights() {
  var series = monthlySeries(db);
  var current = series.length ? series[series.length - 1] : null;
  var previous = series.length > 1 ? series[series.length - 2] : null;
  var growth = current && previous && previous.revenue ? ((current.revenue - previous.revenue) / previous.revenue) * 100 : null;

  var trendText = t('sales.steady');
  if (growth !== null && growth > 5) {
    trendText = t('sales.increasing');
  } else if (growth !== null && growth < -5) {
    trendText = t('sales.decreasing');
  }

  // the category that made the most profit in the latest month
  var categories = categoryTotals(db);
  var topCategory = categories.length ? categories[0] : null;
  var topProfit = 0;
  if (current) {
    var monthSales = salesOfMonth(db, current.key);
    for (var i = 0; i < monthSales.length; i++) {
      var product = productById(db, monthSales[i].productId);
      if (product && topCategory && product.category === topCategory.category) {
        topProfit += saleRevenue(monthSales[i]) - saleCost(monthSales[i]);
      }
    }
  }

  var share = topCategory ? topCategory.share : 0;
  var balanced = share < 45;

  var cards = [
    {
      eyebrow: t('sales.trend'),
      title: trendText,
      note: deltaText(growth) + ' ' + t('kpi.vsPrevious'),
      tone: growth !== null && growth < 0 ? 'pill-red' : 'pill-green'
    },
    {
      eyebrow: t('sales.opportunity'),
      title: topCategory ? categoryName(topCategory.category) : '-',
      note: formatMoney(topProfit) + ' ' + t('sales.opportunityText'),
      tone: 'pill-green'
    },
    {
      eyebrow: t('sales.risk'),
      title: balanced ? t('sales.riskBalanced') : t('sales.riskConcentrated'),
      note: (topCategory ? categoryName(topCategory.category) : '-') + ' ' + tFill('sales.riskText', { share: formatPercent(share) }),
      tone: balanced ? 'pill-amber' : 'pill-red'
    }
  ];

  var html = '';
  for (var c = 0; c < cards.length; c++) {
    html += '<div class="card"><div class="card-head" style="margin-bottom:6px">' +
      '<span class="eyebrow">' + cards[c].eyebrow + '</span></div>' +
      '<div style="font-size:17px;font-weight:700;color:#12294a">' + escapeHtml(cards[c].title) + '</div>' +
      '<div class="card-sub" style="margin-top:4px">' + cards[c].note + '</div></div>';
  }
  document.getElementById('insightCards').innerHTML = html;
}

function renderMonthFilter() {
  var select = document.getElementById('monthFilter');
  var months = recordedMonths(db);
  var html = '<option value="all">' + t('sales.allMonths') + '</option>';
  for (var i = months.length - 1; i >= 0; i--) {
    html += '<option value="' + months[i] + '">' + monthLabel(months[i]) + '</option>';
  }
  select.innerHTML = html;
  select.value = monthFilter;
}

function renderTable() {
  var rows = [];
  for (var i = 0; i < db.sales.length; i++) {
    var sale = db.sales[i];
    if (monthFilter !== 'all' && monthKeyOf(sale.date) !== monthFilter) {
      continue;
    }
    var customer = customerById(db, sale.customerId);
    var product = productById(db, sale.productId);
    var customerName = customer ? customer.name : sale.customerId;
    var productName = product ? product.name : sale.productId;

    if (searchText) {
      var haystack = (sale.id + ' ' + customerName + ' ' + productName + ' ' + sale.date).toLowerCase();
      if (haystack.indexOf(searchText) === -1) {
        continue;
      }
    }
    rows.push({ sale: sale, customerName: customerName, productName: productName });
  }

  rows.sort(function (a, b) {
    return a.sale.date < b.sale.date ? 1 : -1;
  });

  var html = '';
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r];
    var revenue = saleRevenue(row.sale);
    var margin = revenue ? ((row.sale.unitPrice - row.sale.unitCost) / row.sale.unitPrice) * 100 : 0;
    html += '<tr>' +
      '<td class="muted">' + row.sale.id + '</td>' +
      '<td>' + row.sale.date + '</td>' +
      '<td class="name-cell">' + escapeHtml(row.customerName) + '</td>' +
      '<td>' + escapeHtml(row.productName) + '</td>' +
      '<td class="num">' + row.sale.qty + '</td>' +
      '<td class="num">' + formatMoney(row.sale.unitPrice) + '</td>' +
      '<td class="num">' + formatMoney(revenue) + '</td>' +
      '<td class="num">' + formatMoney(row.sale.unitCost) + '</td>' +
      '<td class="num">' + formatPercent(margin) + '</td>' +
      '</tr>';
  }

  if (!html) {
    html = '<tr><td colspan="9"><div class="empty">' + t('sales.empty') + '</div></td></tr>';
  }
  document.getElementById('saleRows').innerHTML = html;
}

function renderPage() {
  pageTitle('page.title.sales');
  renderKpis();
  renderInsights();
  renderMonthFilter();
  renderTable();
  wrapTables();
}

window.renderPage = renderPage;

if (initShell('sales')) {
  renderPage();

  document.getElementById('searchBox').oninput = function () {
    searchText = this.value.trim().toLowerCase();
    renderTable();
  };

  document.getElementById('monthFilter').onchange = function () {
    monthFilter = this.value;
    renderTable();
  };
}

// Dashboard page: six headline numbers, the sales charts, the forecast and
// the two customer and product summaries. Everything is recalculated from the
// stored data every time the page draws, so a new order shows up at once.

var db = loadDb();
var trendMetric = 'revenue';

function renderKpis() {
  var k = headlineKpis(db);
  var footer = monthFooter(k.currentMonth, k.previousMonth);
  var activeShare = k.customerCount ? (k.activeCustomers / k.customerCount) * 100 : 0;
  var healthyShare = k.inventoryValue >= 0 && db.products.length
    ? (k.healthyProducts / db.products.length) * 100
    : 0;

  var html = '';

  html += kpiCard({
    accent: 'accent-navy',
    label: t('kpi.revenue'),
    icon: ICONS.money,
    value: formatNumber(k.revenue),
    unit: t('common.egp'),
    delta: deltaHtml(k.growth.revenue, t('kpi.vsPrevious')),
    foot: footer
  });

  html += kpiCard({
    accent: 'accent-teal',
    label: t('kpi.profit'),
    icon: ICONS.percent,
    value: formatNumber(k.profit),
    unit: t('common.egp'),
    delta: deltaHtml(k.growth.profit, t('kpi.vsPrevious')),
    foot: t('kpi.profitMargin') + ' ' + formatPercent(k.margin)
  });

  html += kpiCard({
    accent: 'accent-navy',
    label: t('kpi.orders'),
    icon: ICONS.cart,
    value: formatNumber(k.orders),
    delta: deltaHtml(k.growth.orders, t('kpi.vsPrevious')),
    foot: footer
  });

  html += kpiCard({
    accent: 'accent-navy',
    label: t('kpi.aov'),
    icon: ICONS.tag,
    value: k.aov.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    unit: t('common.egp'),
    delta: deltaHtml(k.growth.aov, t('kpi.vsPrevious')),
    foot: footer
  });

  html += kpiCard({
    accent: 'accent-teal',
    label: t('kpi.customers'),
    icon: ICONS.users,
    value: formatNumber(k.customerCount),
    delta: '<span class="delta up">' + formatPercent(activeShare) + ' ' + t('kpi.activeShare') + '</span>',
    foot: k.activeCustomers + ' ' + t('kpi.activeCustomers')
  });

  html += kpiCard({
    accent: 'accent-amber',
    label: t('kpi.inventory'),
    icon: ICONS.box,
    value: formatNumber(k.inventoryValue),
    unit: t('common.egp'),
    delta: '<span class="delta up">' + formatPercent(healthyShare) + ' ' + t('kpi.healthyShare') + '</span>',
    foot: formatNumber(k.healthyUnits) + ' ' + t('kpi.healthyUnits')
  });

  document.getElementById('kpiRow').innerHTML = html;
}

// The bar chart switches between money and order counts.
function renderTrend() {
  var series = monthlySeries(db);
  var switchBox = document.getElementById('metricSwitch');
  var options = [
    { key: 'revenue', label: 'perf.revenue' },
    { key: 'profit', label: 'perf.profit' },
    { key: 'orders', label: 'perf.transactions' }
  ];

  var buttons = '';
  for (var i = 0; i < options.length; i++) {
    buttons += '<button type="button" data-metric="' + options[i].key + '"' +
      (trendMetric === options[i].key ? ' class="active"' : '') + '>' + t(options[i].label) + '</button>';
  }
  switchBox.innerHTML = buttons;

  var buttons2 = switchBox.querySelectorAll('button');
  for (var b = 0; b < buttons2.length; b++) {
    buttons2[b].onclick = function () {
      trendMetric = this.getAttribute('data-metric');
      renderTrend();
    };
  }

  var data = [];
  for (var s = 0; s < series.length; s++) {
    data.push({
      label: series[s].label,
      value: series[s][trendMetric],
      tooltip: monthLabel(series[s].key) + ': ' +
        (trendMetric === 'orders' ? formatNumber(series[s].orders) + ' ' + t('common.orders') : formatMoney(series[s][trendMetric]))
    });
  }

  var axisLabels = { revenue: 'perf.revenue', profit: 'perf.profit', orders: 'perf.transactions' };
  document.getElementById('trendAxisLabel').textContent = t(axisLabels[trendMetric]);
  document.getElementById('trendUnit').textContent = trendMetric === 'orders' ? t('common.orders') : t('common.egp');

  renderBarChart(document.getElementById('trendChart'), data, {
    height: 235,
    tooltip: function (item) {
      return item.tooltip;
    }
  });
}

function renderCategory() {
  var rows = categoryTotals(db);
  var total = 0;
  for (var i = 0; i < rows.length; i++) {
    total += rows[i].revenue;
  }

  var segments = [];
  var legend = '';
  for (var r = 0; r < rows.length; r++) {
    var color = CHART_COLORS[r % CHART_COLORS.length];
    segments.push({ label: categoryName(rows[r].category), value: rows[r].revenue, color: color });
    legend += '<div class="legend-row"><span class="dot" style="background:' + color + '"></span><div>' +
      '<div class="legend-name">' + escapeHtml(categoryName(rows[r].category)) + '</div>' +
      '<div class="legend-value">' + formatMoney(rows[r].revenue) + '</div></div>' +
      '<span class="legend-share">' + formatPercent(rows[r].share) + '</span></div>';
  }

  renderDonut(document.getElementById('categoryDonut'), segments, {
    centerLabel: t('perf.totalRevenue'),
    centerValue: formatNumber(total),
    centerNote: t('common.egp')
  });
  document.getElementById('categoryLegend').innerHTML = legend;
}

function renderMomentum() {
  var series = monthlySeries(db);
  var data = [];
  var latest = null;

  for (var i = 0; i < series.length; i++) {
    var value = null;
    if (i > 0 && series[i - 1].revenue > 0) {
      value = ((series[i].revenue - series[i - 1].revenue) / series[i - 1].revenue) * 100;
    }
    data.push({
      label: series[i].label,
      value: value,
      tooltip: monthLabel(series[i].key) + ': ' + (value === null ? t('common.na') : value.toFixed(1) + '%')
    });
    latest = value;
  }

  renderLineChart(document.getElementById('momentumChart'), data, {
    height: 190,
    percentAxis: true
  });

  var monthName = series.length ? monthLabel(series[series.length - 1].key) : '';
  var growthClass = latest !== null && latest < 0 ? 'down' : '';
  document.getElementById('momentumLatest').innerHTML =
    '<div class="eyebrow">' + t('perf.latestGrowth') + '</div>' +
    '<div class="month">' + monthName + '</div>' +
    '<div class="value ' + growthClass + '">' + deltaText(latest) + '</div>';
}

function renderForecast() {
  var forecast = salesForecast(db, 3);
  if (!forecast) {
    return;
  }

  renderForecastChart(document.getElementById('forecastChart'), forecast.history, forecast.forecast, { height: 240 });

  document.getElementById('forecastLegend').innerHTML =
    '<div class="legend-row"><span class="dot" style="background:#2f6fb5"></span><span class="legend-name">' +
    t('forecast.history') + '</span></div>' +
    '<div class="legend-row"><span class="dot" style="background:#e0a13b"></span><span class="legend-name">' +
    t('forecast.estimate') + '</span></div>';

  var next = forecast.forecast[0];
  var facts = '';
  facts += '<div class="rk-line"><span>' + t('forecast.method') + '</span><strong>' + t('forecast.methodValue') + '</strong></div>';
  facts += '<div class="rk-line"><span>' + t('forecast.nextMonth') + ' (' + monthLabel(next.key) + ')</span><strong>' +
    formatMoney(next.value) + '</strong></div>';
  facts += '<div class="rk-line"><span>' + t('forecast.error') + '</span><strong>' + formatPercent(forecast.error) + '</strong></div>';
  facts += '<div class="rk-line"><span>' + t('forecast.monthsUsed') + '</span><strong>' + forecast.monthsUsed + '</strong></div>';
  document.getElementById('forecastFacts').innerHTML = facts;
}

function renderProductPerf() {
  var stats = productStats(db);
  if (!stats.length) {
    document.getElementById('productPerf').innerHTML = '<div class="empty">' + t('common.none') + '</div>';
    return;
  }

  var best = stats[0];
  var profitable = stats[0];
  var slow = null;

  for (var i = 0; i < stats.length; i++) {
    var s = stats[i];
    if (s.units > best.units) {
      best = s;
    }
    if (s.profit > profitable.profit) {
      profitable = s;
    }
    // slow moving means a product that is sitting in stock and barely selling,
    // so products already down to their last units are left out
    if (s.stock > LOW_STOCK_LIMIT) {
      if (slow === null || s.units < slow.units || (s.units === slow.units && s.stock > slow.stock)) {
        slow = s;
      }
    }
  }
  if (slow === null) {
    slow = stats[stats.length - 1];
  }

  var rows = [
    { n: '01', tag: 'products.bestSelling', product: best, left: ['products.unitsSold', formatNumber(best.units)], right: ['common.revenue', formatMoney(best.revenue)] },
    { n: '02', tag: 'products.mostProfitable', product: profitable, left: ['common.profit', formatMoney(profitable.profit)], right: ['products.unitsSold', formatNumber(profitable.units)] },
    { n: '03', tag: 'products.topRevenue', product: stats[0], left: ['common.revenue', formatMoney(stats[0].revenue)], right: ['products.unitsSold', formatNumber(stats[0].units)] },
    { n: '04', tag: 'products.slowMoving', product: slow, left: ['products.unitsSold', formatNumber(slow.units)], right: ['products.currentStock', formatNumber(slow.stock)] }
  ];

  var html = '';
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r];
    html += '<div class="perf-row">' +
      '<span class="perf-index">' + row.n + '</span>' +
      '<span class="thumb">' + categoryIcon(row.product.category) + '</span>' +
      '<div><div class="perf-name">' + escapeHtml(row.product.name) + '</div>' +
      '<div class="perf-tag">' + t(row.tag) + '</div></div>' +
      '<div class="perf-figures">' +
      '<div><div class="label">' + t(row.left[0]) + '</div><div class="value">' + row.left[1] + '</div></div>' +
      '<div><div class="label">' + t(row.right[0]) + '</div><div class="value">' + row.right[1] + '</div></div>' +
      '</div></div>';
  }
  document.getElementById('productPerf').innerHTML = html;
}

function renderInventoryHealth() {
  var health = inventoryHealth(db.products);

  renderDonut(document.getElementById('inventoryDonut'), [
    { label: t('products.healthy'), value: health.healthy, color: '#1aa79a' },
    { label: t('products.low'), value: health.low, color: '#e0a13b' },
    { label: t('products.out'), value: health.out, color: '#d9534f' }
  ], {
    centerLabel: t('products.totalProducts'),
    centerValue: String(health.total)
  });

  var rows = [
    { label: t('products.healthy'), count: health.healthy, color: '#1aa79a' },
    { label: t('products.low'), count: health.low, color: '#e0a13b' },
    { label: t('products.out'), count: health.out, color: '#d9534f' }
  ];

  var html = '';
  for (var i = 0; i < rows.length; i++) {
    var share = health.total ? (rows[i].count / health.total) * 100 : 0;
    html += '<div class="legend-row"><span class="dot" style="background:' + rows[i].color + '"></span><div>' +
      '<div class="legend-name">' + rows[i].label + '</div>' +
      '<div class="legend-value">' + rows[i].count + ' ' + t('common.products') + '</div></div>' +
      '<span class="legend-share">' + formatPercent(share) + '</span></div>';
  }
  document.getElementById('inventoryLegend').innerHTML = html;
}

function renderTopCustomers() {
  var top = topCustomers(db, 5);
  var html = '';

  for (var i = 0; i < top.length; i++) {
    var c = top[i];
    html += '<div class="top-customer">' +
      '<span class="rank">' + (i + 1) + '</span>' +
      '<div style="flex:1;min-width:0">' +
      '<div class="perf-name">' + escapeHtml(c.name) + ' <span class="muted small">' + t('common.customerId') + ' ' + c.id + '</span></div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, c.share).toFixed(1) + '%"></div></div>' +
      '</div>' +
      '<div class="perf-figures" style="gap:26px">' +
      '<div><div class="label">' + t('common.revenue') + '</div><div class="value">' + formatMoney(c.spent) + '</div></div>' +
      '<div><div class="label">' + t('cust.orders') + '</div><div class="value">' + c.orders + '</div></div>' +
      '<div><div class="label">' + t('customers.contribution') + '</div><div class="value">' + formatPercent(c.share) + '</div></div>' +
      '</div></div>';
  }
  document.getElementById('topCustomers').innerHTML = html;
}

function renderCustomerHealth() {
  var customers = customerStats(db);
  var active = 0;
  for (var i = 0; i < customers.length; i++) {
    if (customers[i].active) {
      active++;
    }
  }
  var total = customers.length;
  var inactive = total - active;

  document.getElementById('customerHealth').innerHTML =
    '<div class="tile"><div class="tile-value">' + active + '</div>' +
    '<div class="tile-label">' + t('customers.active') + '</div>' +
    '<div class="tile-sub">' + formatPercent(total ? (active / total) * 100 : 0) + ' ' + t('customers.ofTotal') + '</div></div>' +
    '<div class="tile"><div class="tile-value">' + inactive + '</div>' +
    '<div class="tile-label">' + t('customers.inactive') + '</div>' +
    '<div class="tile-sub">' + formatPercent(total ? (inactive / total) * 100 : 0) + ' ' + t('customers.ofTotal') + '</div></div>';
}

function renderPage() {
  pageTitle('page.title.dashboard');
  renderKpis();
  renderTrend();
  renderCategory();
  renderMomentum();
  renderForecast();
  renderProductPerf();
  renderInventoryHealth();
  renderTopCustomers();
  renderCustomerHealth();
}

window.renderPage = renderPage;

if (initShell('dashboard')) {
  renderPage();
}

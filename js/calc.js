// All the number work: formatting, the KPI calculations, the forecast and the
// inventory recommendations. Pages call these functions and print the result;
// nothing in this file touches the page itself.

// ---------------------------------------------------------------- formatting

function formatMoney(value) {
  return Math.round(value).toLocaleString('en-US') + ' ' + t('common.egp');
}

function formatMoney2(value) {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + t('common.egp');
}

function formatNumber(value) {
  return Math.round(value).toLocaleString('en-US');
}

function formatPercent(value, decimals) {
  var d = decimals === undefined ? 1 : decimals;
  return value.toFixed(d) + '%';
}

// Short form for chart axes: 1.3M, 982.6K, 350
function shortNumber(value) {
  var abs = Math.abs(value);
  if (abs >= 1000000) {
    return (value / 1000000).toFixed(1) + 'M';
  }
  if (abs >= 1000) {
    return (value / 1000).toFixed(1) + 'K';
  }
  return String(Math.round(value));
}

// --------------------------------------------------------------------- dates

function monthKeyOf(dateStr) {
  return dateStr.substring(0, 7);
}

var MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var MONTH_NAMES_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function monthShort(key) {
  var index = parseInt(key.substring(5, 7), 10) - 1;
  return getLang() === 'ar' ? MONTH_NAMES_AR[index] : MONTH_NAMES[index];
}

function monthLabel(key) {
  return monthShort(key) + ' ' + key.substring(0, 4);
}

function daysBetween(fromDate, toDate) {
  var a = Date.UTC(parseInt(fromDate.substring(0, 4), 10), parseInt(fromDate.substring(5, 7), 10) - 1, parseInt(fromDate.substring(8, 10), 10));
  var b = Date.UTC(parseInt(toDate.substring(0, 4), 10), parseInt(toDate.substring(5, 7), 10) - 1, parseInt(toDate.substring(8, 10), 10));
  return Math.round((b - a) / 86400000);
}

function addMonthsToKey(key, count) {
  var year = parseInt(key.substring(0, 4), 10);
  var month = parseInt(key.substring(5, 7), 10) - 1 + count;
  year += Math.floor(month / 12);
  month = ((month % 12) + 12) % 12;
  // month is zero based here, so test the number we are about to print
  return year + '-' + (month + 1 < 10 ? '0' : '') + (month + 1);
}

function previousMonthKey(key) {
  return addMonthsToKey(key, -1);
}

function monthRange(months) {
  // Every month between the first and the last recorded sale, so a month with
  // no sales still shows up in the chart as an empty bar.
  if (months.length === 0) {
    return [];
  }
  var first = months[0];
  var last = months[months.length - 1];
  var list = [first];
  var cursor = first;
  while (cursor < last) {
    cursor = addMonthsToKey(cursor, 1);
    list.push(cursor);
  }
  return list;
}

// ---------------------------------------------------------------- lookups

function productById(db, id) {
  for (var i = 0; i < db.products.length; i++) {
    if (db.products[i].id === id) {
      return db.products[i];
    }
  }
  return null;
}

function customerById(db, id) {
  for (var i = 0; i < db.customers.length; i++) {
    if (db.customers[i].id === id) {
      return db.customers[i];
    }
  }
  return null;
}

function saleRevenue(sale) {
  return sale.qty * sale.unitPrice;
}

function saleCost(sale) {
  return sale.qty * sale.unitCost;
}

// ------------------------------------------------------------------- totals

function totalsOf(sales) {
  var revenue = 0;
  var cost = 0;
  var units = 0;
  for (var i = 0; i < sales.length; i++) {
    revenue += saleRevenue(sales[i]);
    cost += saleCost(sales[i]);
    units += sales[i].qty;
  }
  var profit = revenue - cost;
  return {
    revenue: revenue,
    cost: cost,
    profit: profit,
    units: units,
    orders: sales.length,
    aov: sales.length ? revenue / sales.length : 0,
    margin: revenue ? (profit / revenue) * 100 : 0
  };
}

function salesOfMonth(db, key) {
  var list = [];
  for (var i = 0; i < db.sales.length; i++) {
    if (monthKeyOf(db.sales[i].date) === key) {
      list.push(db.sales[i]);
    }
  }
  return list;
}

function recordedMonths(db) {
  var seen = {};
  var list = [];
  for (var i = 0; i < db.sales.length; i++) {
    var key = monthKeyOf(db.sales[i].date);
    if (!seen[key]) {
      seen[key] = true;
      list.push(key);
    }
  }
  list.sort();
  return list;
}

function monthlySeries(db) {
  var keys = monthRange(recordedMonths(db));
  var rows = [];
  for (var i = 0; i < keys.length; i++) {
    var totals = totalsOf(salesOfMonth(db, keys[i]));
    rows.push({
      key: keys[i],
      label: monthShort(keys[i]),
      revenue: totals.revenue,
      cost: totals.cost,
      profit: totals.profit,
      orders: totals.orders,
      units: totals.units
    });
  }
  return rows;
}

// Change between two values, in percent. Returns null when there is nothing
// to compare with, so the page can print "N/A" instead of a fake 100%.
function growthPercent(current, previous) {
  if (!previous) {
    return null;
  }
  return ((current - previous) / previous) * 100;
}

function latestMonth(db) {
  var keys = recordedMonths(db);
  return keys.length ? keys[keys.length - 1] : null;
}

// The six headline numbers. Values cover everything recorded; the comparison
// underneath them is the latest month against the month before it.
function headlineKpis(db) {
  var all = totalsOf(db.sales);
  var current = latestMonth(db);
  var previous = current ? previousMonthKey(current) : null;
  var now = current ? totalsOf(salesOfMonth(db, current)) : totalsOf([]);
  var before = previous ? totalsOf(salesOfMonth(db, previous)) : totalsOf([]);

  var customers = customerStats(db);
  var active = 0;
  for (var i = 0; i < customers.length; i++) {
    if (customers[i].active) {
      active++;
    }
  }

  var stockValue = 0;
  var healthyUnits = 0;
  var healthyProducts = 0;
  for (var p = 0; p < db.products.length; p++) {
    var product = db.products[p];
    stockValue += product.stock * product.cost;
    if (product.stock > LOW_STOCK_LIMIT) {
      healthyUnits += product.stock;
      healthyProducts++;
    }
  }

  return {
    currentMonth: current,
    previousMonth: previous,
    revenue: all.revenue,
    profit: all.profit,
    orders: all.orders,
    aov: all.aov,
    margin: all.margin,
    inventoryValue: stockValue,
    healthyUnits: healthyUnits,
    healthyProducts: healthyProducts,
    customerCount: customers.length,
    activeCustomers: active,
    growth: {
      revenue: growthPercent(now.revenue, before.revenue),
      profit: growthPercent(now.profit, before.profit),
      orders: growthPercent(now.orders, before.orders),
      aov: growthPercent(now.aov, before.aov)
    }
  };
}

var LOW_STOCK_LIMIT = 5;
var ACTIVE_DAYS = 45;

// ---------------------------------------------------------------- customers

function customerStats(db) {
  var map = {};

  for (var i = 0; i < db.customers.length; i++) {
    var c = db.customers[i];
    map[c.id] = {
      id: c.id,
      name: c.name,
      phone: c.phone,
      city: c.city,
      orders: 0,
      units: 0,
      spent: 0,
      profit: 0,
      lastPurchase: null,
      active: false
    };
  }

  for (var s = 0; s < db.sales.length; s++) {
    var sale = db.sales[s];
    var row = map[sale.customerId];
    if (!row) {
      continue;
    }
    row.orders++;
    row.units += sale.qty;
    row.spent += saleRevenue(sale);
    row.profit += saleRevenue(sale) - saleCost(sale);
    if (!row.lastPurchase || sale.date > row.lastPurchase) {
      row.lastPurchase = sale.date;
    }
  }

  var list = [];
  for (var id in map) {
    if (map.hasOwnProperty(id)) {
      var item = map[id];
      // "Active" means the customer bought something in the last 45 days of
      // recorded activity. BUSINESS_TODAY is the day after the last seeded sale.
      item.daysSince = item.lastPurchase ? daysBetween(item.lastPurchase, BUSINESS_TODAY) : null;
      item.active = item.lastPurchase !== null && item.daysSince <= ACTIVE_DAYS;
      list.push(item);
    }
  }

  list.sort(function (a, b) {
    return b.spent - a.spent;
  });
  return list;
}

function purchaseHistory(db, customerId) {
  var rows = [];
  for (var i = 0; i < db.sales.length; i++) {
    var sale = db.sales[i];
    if (sale.customerId !== customerId) {
      continue;
    }
    var product = productById(db, sale.productId);
    rows.push({
      sale: sale,
      productName: product ? product.name : sale.productId,
      amount: saleRevenue(sale)
    });
  }
  rows.sort(function (a, b) {
    return a.sale.date < b.sale.date ? 1 : -1;
  });
  return rows;
}

function topCustomers(db, count) {
  var list = customerStats(db);
  var total = 0;
  for (var i = 0; i < list.length; i++) {
    total += list[i].spent;
  }
  var top = list.slice(0, count);
  for (var t = 0; t < top.length; t++) {
    top[t].share = total ? (top[t].spent / total) * 100 : 0;
  }
  return top;
}

// ----------------------------------------------------------------- products

function stockStatus(product) {
  if (product.stock <= 0) {
    return 'out';
  }
  if (product.stock <= LOW_STOCK_LIMIT) {
    return 'low';
  }
  return 'available';
}

function productStats(db) {
  var map = {};
  for (var i = 0; i < db.products.length; i++) {
    var p = db.products[i];
    map[p.id] = {
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      cost: p.cost,
      stock: p.stock,
      status: stockStatus(p),
      units: 0,
      orders: 0,
      revenue: 0,
      profit: 0,
      share: 0
    };
  }

  var totalRevenue = 0;
  for (var s = 0; s < db.sales.length; s++) {
    var sale = db.sales[s];
    var row = map[sale.productId];
    if (!row) {
      continue;
    }
    row.orders++;
    row.units += sale.qty;
    row.revenue += saleRevenue(sale);
    row.profit += saleRevenue(sale) - saleCost(sale);
    totalRevenue += saleRevenue(sale);
  }

  var list = [];
  for (var id in map) {
    if (map.hasOwnProperty(id)) {
      map[id].share = totalRevenue ? (map[id].revenue / totalRevenue) * 100 : 0;
      list.push(map[id]);
    }
  }
  list.sort(function (a, b) {
    return b.revenue - a.revenue;
  });
  return list;
}

function inventoryHealth(products) {
  var healthy = 0;
  var low = 0;
  var out = 0;
  var units = 0;
  var value = 0;

  for (var i = 0; i < products.length; i++) {
    var p = products[i];
    var status = stockStatus(p);
    if (status === 'out') {
      out++;
    } else if (status === 'low') {
      low++;
    } else {
      healthy++;
    }
    units += p.stock;
    value += p.stock * p.cost;
  }

  return {
    total: products.length,
    healthy: healthy,
    low: low,
    out: out,
    units: units,
    value: value,
    healthyShare: products.length ? (healthy / products.length) * 100 : 0,
    attentionShare: products.length ? ((low + out) / products.length) * 100 : 0
  };
}

function categoryTotals(db) {
  var map = {};
  var total = 0;

  for (var i = 0; i < db.sales.length; i++) {
    var sale = db.sales[i];
    var product = productById(db, sale.productId);
    var category = product ? product.category : 'Other';
    if (!map[category]) {
      map[category] = { category: category, revenue: 0, units: 0 };
    }
    map[category].revenue += saleRevenue(sale);
    map[category].units += sale.qty;
    total += saleRevenue(sale);
  }

  var list = [];
  for (var key in map) {
    if (map.hasOwnProperty(key)) {
      map[key].share = total ? (map[key].revenue / total) * 100 : 0;
      list.push(map[key]);
    }
  }
  list.sort(function (a, b) {
    return b.revenue - a.revenue;
  });
  return list;
}

function allCategories(db) {
  var seen = {};
  var list = [];
  for (var i = 0; i < db.products.length; i++) {
    var category = db.products[i].category;
    if (!seen[category]) {
      seen[category] = true;
      list.push(category);
    }
  }
  list.sort();
  return list;
}

// ---------------------------------------------------------------- forecasting

// Simple exponential smoothing. Each new month is blended into a running
// level: level = alpha * actual + (1 - alpha) * level. The next forecast is
// that level, which is why the three forecast months are the same number.
// Alpha 0.4 reacts to a big month without letting it take over completely.
var FORECAST_ALPHA = 0.4;

function salesForecast(db, monthsAhead) {
  var series = monthlySeries(db);
  if (series.length === 0) {
    return null;
  }

  var level = series[0].revenue;
  var fitted = [series[0].revenue];
  var errors = [];

  for (var i = 1; i < series.length; i++) {
    var actual = series[i].revenue;
    fitted.push(level);
    if (actual > 0) {
      errors.push(Math.abs(actual - level) / actual);
    }
    level = FORECAST_ALPHA * actual + (1 - FORECAST_ALPHA) * level;
  }

  var lastKey = series[series.length - 1].key;
  var forecast = [];
  for (var m = 1; m <= monthsAhead; m++) {
    var key = addMonthsToKey(lastKey, m);
    forecast.push({ key: key, label: monthShort(key), value: level });
  }

  var mape = 0;
  for (var e = 0; e < errors.length; e++) {
    mape += errors[e];
  }
  mape = errors.length ? (mape / errors.length) * 100 : 0;

  return {
    history: series,
    forecast: forecast,
    level: level,
    alpha: FORECAST_ALPHA,
    error: mape,
    monthsUsed: series.length
  };
}

// -------------------------------------------------------- stock advice

// How many units a product sold per day over the last three recorded months,
// how long the current stock lasts at that speed, and how much to reorder to
// cover the next 60 days.
var COVER_TARGET_DAYS = 60;
var RECO_WINDOW_MONTHS = 3;

function inventoryRecommendations(db) {
  var months = recordedMonths(db);
  var windowKeys = {};
  var days = 0;
  for (var i = Math.max(0, months.length - RECO_WINDOW_MONTHS); i < months.length; i++) {
    windowKeys[months[i]] = true;
  }
  days = months.length ? Math.max(1, RECO_WINDOW_MONTHS * 30) : 1;

  var sold = {};
  for (var s = 0; s < db.sales.length; s++) {
    var sale = db.sales[s];
    if (!windowKeys[monthKeyOf(sale.date)]) {
      continue;
    }
    sold[sale.productId] = (sold[sale.productId] || 0) + sale.qty;
  }

  var rows = [];
  for (var p = 0; p < db.products.length; p++) {
    var product = db.products[p];
    var units = sold[product.id] || 0;
    var perDay = units / days;
    var cover = perDay > 0 ? product.stock / perDay : null;
    var target = Math.ceil(perDay * COVER_TARGET_DAYS);
    var reorder = Math.max(0, target - product.stock);

    var urgency;
    if (perDay === 0 && product.stock > 0) {
      urgency = 'idle';
    } else if (product.stock === 0 && perDay > 0) {
      urgency = 'critical';
    } else if (cover !== null && cover < 15) {
      urgency = 'high';
    } else if (cover !== null && cover < 30) {
      urgency = 'medium';
    } else {
      urgency = 'ok';
    }

    rows.push({
      id: product.id,
      name: product.name,
      category: product.category,
      stock: product.stock,
      soldInWindow: units,
      perDay: perDay,
      cover: cover,
      reorder: reorder,
      urgency: urgency,
      status: stockStatus(product)
    });
  }

  var order = { critical: 0, high: 1, medium: 2, ok: 3, idle: 4 };
  rows.sort(function (a, b) {
    if (order[a.urgency] !== order[b.urgency]) {
      return order[a.urgency] - order[b.urgency];
    }
    return (a.cover === null ? 9999 : a.cover) - (b.cover === null ? 9999 : b.cover);
  });
  return rows;
}

// Small hand-written SVG charts. No chart library is used, so the app still
// works with no internet connection. Each function draws into a container
// element and returns nothing.

// Charts are drawn in a fixed coordinate space and then scaled by CSS. On a
// narrow screen that scaling would shrink the labels to nothing, so the
// drawing width follows the window instead.
function chartWidth() {
  return window.innerWidth < 720 ? Math.max(300, window.innerWidth - 92) : 720;
}

var CHART_COLORS = ['#1aa79a', '#e0a13b', '#d9534f', '#2f6fb5', '#7a8fa8', '#8e6fc4', '#3fa8d8', '#c98a3f'];

function niceStep(raw) {
  var power = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
  var n = raw / power;
  var step;
  if (n <= 1) {
    step = 1;
  } else if (n <= 2) {
    step = 2;
  } else if (n <= 2.5) {
    step = 2.5;
  } else if (n <= 5) {
    step = 5;
  } else {
    step = 10;
  }
  return step * power;
}

function svgText(x, y, text, options) {
  var o = options || {};
  return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 10) + '" fill="' + (o.fill || '#8d9aae') +
    '" text-anchor="' + (o.anchor || 'middle') + '"' + (o.weight ? ' font-weight="' + o.weight + '"' : '') + '>' + text + '</text>';
}

// --------------------------------------------------------------- bar chart

function renderBarChart(box, data, options) {
  var opts = options || {};
  var width = chartWidth();
  var height = opts.height || 250;
  var padLeft = 54;
  var padRight = 10;
  var padTop = 12;
  var padBottom = 26;
  var plotW = width - padLeft - padRight;
  var plotH = height - padTop - padBottom;

  var max = 0;
  for (var i = 0; i < data.length; i++) {
    if (data[i].value > max) {
      max = data[i].value;
    }
  }
  if (max <= 0) {
    max = 1;
  }

  var step = niceStep(max / 4);
  var top = step * 4;
  var svg = ['<svg viewBox="0 0 ' + width + ' ' + height + '" role="img">'];

  // horizontal gridlines and their labels
  for (var g = 0; g <= 4; g++) {
    var value = step * g;
    var y = padTop + plotH - (value / top) * plotH;
    svg.push('<line x1="' + padLeft + '" y1="' + y + '" x2="' + (width - padRight) + '" y2="' + y +
      '" stroke="#eef2f8" stroke-width="1"/>');
    svg.push(svgText(padLeft - 8, y + 3, shortNumber(value), { anchor: 'end' }));
  }

  var slot = plotW / data.length;
  var barW = Math.min(34, slot * 0.5);

  for (var d = 0; d < data.length; d++) {
    var item = data[d];
    var barH = top ? (item.value / top) * plotH : 0;
    var x = padLeft + slot * d + (slot - barW) / 2;
    var yBar = padTop + plotH - barH;
    svg.push('<rect x="' + x.toFixed(1) + '" y="' + yBar.toFixed(1) + '" width="' + barW.toFixed(1) +
      '" height="' + Math.max(barH, 1).toFixed(1) + '" rx="4" fill="#2f6fb5">' +
      '<title>' + item.label + ': ' + (opts.tooltip ? opts.tooltip(item) : shortNumber(item.value)) + '</title></rect>');
    svg.push(svgText(padLeft + slot * d + slot / 2, height - 8, item.label, { size: 10 }));
  }

  svg.push('</svg>');
  box.innerHTML = svg.join('');
}

// -------------------------------------------------------------- line chart

// values may be negative, so the zero line is drawn wherever it belongs and
// can be dashed (used for the growth chart baseline).
function renderLineChart(box, data, options) {
  var opts = options || {};
  var width = chartWidth();
  var height = opts.height || 220;
  var padLeft = 54;
  var padRight = 14;
  var padTop = 14;
  var padBottom = 26;
  var plotW = width - padLeft - padRight;
  var plotH = height - padTop - padBottom;

  var max = 0;
  var min = 0;
  for (var i = 0; i < data.length; i++) {
    if (data[i].value === null) {
      continue;
    }
    if (data[i].value > max) {
      max = data[i].value;
    }
    if (data[i].value < min) {
      min = data[i].value;
    }
  }
  if (max === min) {
    max = min + 1;
  }

  var step = niceStep((max - min) / 4);
  var top = Math.ceil(max / step) * step;
  var bottom = Math.floor(min / step) * step;

  function yOf(value) {
    return padTop + plotH - ((value - bottom) / (top - bottom)) * plotH;
  }

  var svg = ['<svg viewBox="0 0 ' + width + ' ' + height + '" role="img">'];

  for (var g = bottom; g <= top + 0.0001; g += step) {
    var y = yOf(g);
    svg.push('<line x1="' + padLeft + '" y1="' + y.toFixed(1) + '" x2="' + (width - padRight) + '" y2="' + y.toFixed(1) +
      '" stroke="#eef2f8" stroke-width="1"/>');
    var label = opts.percentAxis ? (g > 0 ? '+' : '') + Math.round(g) + '%' : shortNumber(g);
    svg.push(svgText(padLeft - 8, y + 3, label, { anchor: 'end' }));
  }

  if (bottom < 0 && top > 0) {
    var zeroY = yOf(0);
    svg.push('<line x1="' + padLeft + '" y1="' + zeroY.toFixed(1) + '" x2="' + (width - padRight) + '" y2="' + zeroY.toFixed(1) +
      '" stroke="#b9c6d8" stroke-width="1" stroke-dasharray="4 4"/>');
  }

  var slot = plotW / Math.max(1, data.length - 1);
  var points = [];
  for (var d = 0; d < data.length; d++) {
    var item = data[d];
    var px = padLeft + slot * d;
    var py = item.value === null ? null : yOf(item.value);
    points.push({ x: px, y: py, item: item });
    svg.push(svgText(px, height - 8, item.label, { size: 10 }));
  }

  // the line is split in two colours: above zero teal, below zero red
  var path = '';
  var started = false;
  for (var p = 0; p < points.length; p++) {
    if (points[p].y === null) {
      started = false;
      continue;
    }
    path += (started ? ' L' : ' M') + points[p].x.toFixed(1) + ' ' + points[p].y.toFixed(1);
    started = true;
  }
  svg.push('<path d="' + path + '" fill="none" stroke="' + (opts.lineColor || '#1aa79a') + '" stroke-width="2.2" stroke-linejoin="round"/>');

  for (var c = 0; c < points.length; c++) {
    if (points[c].y === null) {
      continue;
    }
    var value = points[c].item.value;
    var color = opts.percentAxis && value < 0 ? '#d9534f' : (opts.lineColor || '#1aa79a');
    svg.push('<circle cx="' + points[c].x.toFixed(1) + '" cy="' + points[c].y.toFixed(1) + '" r="3.4" fill="#fff" stroke="' +
      color + '" stroke-width="2"/>');
    if (points[c].item.tooltip) {
      svg.push('<title>' + points[c].item.tooltip + '</title>');
    }
  }

  svg.push('</svg>');
  box.innerHTML = svg.join('');
}

// ---------------------------------------------------------------- donut

function renderDonut(box, segments, options) {
  var opts = options || {};
  var size = 190;
  var radius = 66;
  var stroke = 22;
  var center = size / 2;
  var circumference = 2 * Math.PI * radius;
  var total = 0;

  for (var i = 0; i < segments.length; i++) {
    total += segments[i].value;
  }

  var svg = ['<svg viewBox="0 0 ' + size + ' ' + size + '" role="img">'];
  svg.push('<circle cx="' + center + '" cy="' + center + '" r="' + radius + '" fill="none" stroke="#f1f5fb" stroke-width="' + stroke + '"/>');

  var offset = 0;
  for (var s = 0; s < segments.length; s++) {
    var segment = segments[s];
    if (total <= 0 || segment.value <= 0) {
      continue;
    }
    var length = (segment.value / total) * circumference;
    svg.push('<circle cx="' + center + '" cy="' + center + '" r="' + radius + '" fill="none" stroke="' + segment.color +
      '" stroke-width="' + stroke + '" stroke-dasharray="' + length.toFixed(2) + ' ' + (circumference - length).toFixed(2) +
      '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + center + ' ' + center + ')"/>');
    offset += length;
  }

  if (opts.centerLabel) {
    svg.push(svgText(center, center - 6, opts.centerLabel, { size: 9.5, anchor: 'middle' }));
  }
  if (opts.centerValue) {
    svg.push(svgText(center, center + 11, opts.centerValue, { size: 14, fill: '#12294a', weight: '700' }));
  }
  if (opts.centerNote) {
    svg.push(svgText(center, center + 24, opts.centerNote, { size: 9, anchor: 'middle' }));
  }

  svg.push('</svg>');
  box.innerHTML = svg.join('');
}

// ------------------------------------------------------- forecast chart

// History as a solid line, the estimate as a dashed line that carries on from
// the last real month. Kept separate from renderLineChart because the two
// parts need different styles.
function renderForecastChart(box, history, forecast, options) {
  var opts = options || {};
  var width = chartWidth();
  var height = opts.height || 250;
  var padLeft = 54;
  var padRight = 14;
  var padTop = 14;
  var padBottom = 26;
  var plotW = width - padLeft - padRight;
  var plotH = height - padTop - padBottom;

  var all = [];
  for (var i = 0; i < history.length; i++) {
    all.push({ label: history[i].label, value: history[i].revenue, estimate: false });
  }
  // join the two lines: the first forecast point repeats the last real month
  all.push({ label: '', value: history[history.length - 1].revenue, estimate: true, hidden: true });
  for (var f = 0; f < forecast.length; f++) {
    all.push({ label: forecast[f].label, value: forecast[f].value, estimate: true });
  }

  var max = 0;
  for (var a = 0; a < all.length; a++) {
    if (all[a].value > max) {
      max = all[a].value;
    }
  }
  if (max <= 0) {
    max = 1;
  }
  var step = niceStep(max / 4);
  var top = step * 4;

  function yOf(value) {
    return padTop + plotH - (value / top) * plotH;
  }

  var svg = ['<svg viewBox="0 0 ' + width + ' ' + height + '" role="img">'];
  for (var g = 0; g <= 4; g++) {
    var y = yOf(step * g);
    svg.push('<line x1="' + padLeft + '" y1="' + y.toFixed(1) + '" x2="' + (width - padRight) + '" y2="' + y.toFixed(1) +
      '" stroke="#eef2f8" stroke-width="1"/>');
    svg.push(svgText(padLeft - 8, y + 3, shortNumber(step * g), { anchor: 'end' }));
  }

  var slot = plotW / (all.length - 1);
  var historyPath = '';
  var forecastPath = '';
  for (var p = 0; p < all.length; p++) {
    var x = padLeft + slot * p;
    var py = yOf(all[p].value);
    if (!all[p].estimate) {
      historyPath += (historyPath ? ' L' : ' M') + x.toFixed(1) + ' ' + py.toFixed(1);
      svg.push('<circle cx="' + x.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3.2" fill="#fff" stroke="#2f6fb5" stroke-width="2"/>');
    } else {
      forecastPath += (forecastPath ? ' L' : ' M') + x.toFixed(1) + ' ' + py.toFixed(1);
      if (!all[p].hidden) {
        svg.push('<circle cx="' + x.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3.2" fill="#fff" stroke="#e0a13b" stroke-width="2"/>');
      }
    }
    if (all[p].label) {
      svg.push(svgText(x, height - 8, all[p].label, { size: 10 }));
    }
  }

  // a light band behind the estimated months so it reads as "not actual"
  var startX = padLeft + slot * (history.length - 1);
  svg.push('<rect x="' + startX.toFixed(1) + '" y="' + padTop + '" width="' + (width - padRight - startX).toFixed(1) +
    '" height="' + plotH + '" fill="#fdf8ee" opacity="0.7"/>');
  svg.push('<line x1="' + startX.toFixed(1) + '" y1="' + padTop + '" x2="' + startX.toFixed(1) + '" y2="' + (padTop + plotH) +
    '" stroke="#e9d3a8" stroke-width="1" stroke-dasharray="4 3"/>');

  svg.push('<path d="' + historyPath + '" fill="none" stroke="#2f6fb5" stroke-width="2.2" stroke-linejoin="round"/>');
  svg.push('<path d="' + forecastPath + '" fill="none" stroke="#e0a13b" stroke-width="2.2" stroke-dasharray="5 4" stroke-linejoin="round"/>');

  svg.push('</svg>');
  box.innerHTML = svg.join('');
}

function drawLineChart(canvasId, page, points, options) {
  const ctx = wx.createCanvasContext(canvasId, page);
  const width = options && options.width ? options.width : 640;
  const height = options && options.height ? options.height : 280;
  const padding = { top: 24, right: 24, bottom: 40, left: 40 };

  ctx.setFillStyle('#ffffff');
  ctx.fillRect(0, 0, width, height);

  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;
  const max = 100;
  const min = 0;

  ctx.setStrokeStyle('#e2e8f0');
  ctx.setLineWidth(1);
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
  }

  if (!points || !points.length) {
    ctx.draw();
    return;
  }

  ctx.setStrokeStyle('#2563eb');
  ctx.setLineWidth(4);
  ctx.beginPath();
  points.forEach((item, index) => {
    const x = padding.left + (chartW / Math.max(points.length - 1, 1)) * index;
    const y = padding.top + chartH - ((item.value - min) / (max - min)) * chartH;
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();

  points.forEach((item, index) => {
    const x = padding.left + (chartW / Math.max(points.length - 1, 1)) * index;
    const y = padding.top + chartH - ((item.value - min) / (max - min)) * chartH;
    ctx.setFillStyle('#2563eb');
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.setFillStyle('#94a3b8');
    ctx.setFontSize(18);
    ctx.setTextAlign('center');
    if (index === 0 || index === points.length - 1 || index % 2 === 0) {
      ctx.fillText(item.label, x, height - 12);
    }
  });

  ctx.setFillStyle('#0f172a');
  ctx.setFontSize(20);
  ctx.setTextAlign('left');
  ctx.fillText('专注度', 20, 20);
  ctx.draw();
}

function drawBarChart(canvasId, page, items, options) {
  const ctx = wx.createCanvasContext(canvasId, page);
  const width = options && options.width ? options.width : 640;
  const height = options && options.height ? options.height : 280;
  const padding = { top: 28, right: 24, bottom: 40, left: 40 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;
  const max = Math.max.apply(null, items.map((item) => item.value).concat([1]));
  const barGap = 28;
  const barW = Math.min(80, (chartW - barGap * (items.length - 1)) / items.length);

  ctx.setFillStyle('#ffffff');
  ctx.fillRect(0, 0, width, height);

  items.forEach((item, index) => {
    const h = (item.value / max) * chartH;
    const x = padding.left + index * (barW + barGap);
    const y = padding.top + chartH - h;
    ctx.setFillStyle(item.color);
    ctx.fillRect(x, y, barW, h);

    ctx.setFillStyle('#0f172a');
    ctx.setFontSize(20);
    ctx.setTextAlign('center');
    ctx.fillText(String(item.value), x + barW / 2, y - 8);
    ctx.setFillStyle('#64748b');
    ctx.setFontSize(18);
    ctx.fillText(item.label, x + barW / 2, height - 12);
  });

  ctx.draw();
}

module.exports = {
  drawLineChart,
  drawBarChart
};

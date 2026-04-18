const chart = require('../../utils/chart');

Page({
  data: {
    report: null
  },
  onShow() {
    const app = getApp();
    let report = app.globalData.lastReport;
    if (!report && app.globalData.history && app.globalData.history.length) {
      report = app.globalData.history[0];
    }
    this.setData({ report }, () => {
      if (report) {
        this.renderCharts();
      }
    });
  },
  renderCharts() {
    const report = this.data.report;
    if (!report) return;
    chart.drawLineChart('reportLineCanvas', this, report.trend, { width: 640, height: 280 });
    chart.drawBarChart('reportBarCanvas', this, report.distribution, { width: 640, height: 280 });
  },
  goStudy() {
    wx.switchTab({ url: '/pages/study/index' });
  },
  goHistory() {
    wx.switchTab({ url: '/pages/history/index' });
  }
});

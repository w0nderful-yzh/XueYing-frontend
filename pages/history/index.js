const mock = require('../../utils/mock');

Page({
  data: {
    history: []
  },
  onShow() {
    const app = getApp();
    if (!app.globalData.history.length) {
      app.globalData.history = mock.buildSeedHistory();
      wx.setStorageSync('history', app.globalData.history);
    }
    this.setData({ history: app.globalData.history });
  },
  openReport(e) {
    const index = e.currentTarget.dataset.index;
    const app = getApp();
    app.globalData.lastReport = this.data.history[index];
    wx.navigateTo({ url: '/pages/report/index' });
  }
});

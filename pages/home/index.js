const mock = require('../../utils/mock');

Page({
  data: {
    summary: {
      connected: false,
      deviceName: '未连接设备',
      todayMinutes: 0,
      effectiveMinutes: 0,
      avgFocus: 0,
      currentSuggestion: '先连接设备，再开始一次学习 demo。'
    }
  },
  onShow() {
    const app = getApp();
    if (!app.globalData.history.length) {
      app.globalData.history = mock.buildSeedHistory();
      wx.setStorageSync('history', app.globalData.history);
    }
    this.setData({
      summary: mock.getHomeSummary(app.globalData.history, app.globalData.connection)
    });
  },
  goDevice() {
    wx.navigateTo({ url: '/pages/device/index' });
  },
  goStudy() {
    wx.switchTab({ url: '/pages/study/index' });
  }
});

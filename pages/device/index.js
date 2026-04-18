const mock = require('../../utils/mock');

Page({
  data: {
    devices: [],
    connection: {
      connected: false,
      deviceName: '未连接',
      mode: 'mock',
      battery: 0
    }
  },
  onShow() {
    const app = getApp();
    this.setData({
      devices: mock.getMockDevices(),
      connection: app.globalData.connection
    });
  },
  saveConnection(connection) {
    const app = getApp();
    app.globalData.connection = connection;
    wx.setStorageSync('connection', connection);
    this.setData({ connection });
  },
  connectMock() {
    const first = mock.getMockDevices()[0];
    this.saveConnection({
      connected: true,
      deviceName: first.name,
      mode: 'mock',
      battery: first.battery
    });
    wx.showToast({ title: '已进入模拟连接', icon: 'success' });
  },
  connectDevice(e) {
    const { name, battery } = e.currentTarget.dataset;
    this.saveConnection({
      connected: true,
      deviceName: name,
      mode: 'mock',
      battery
    });
    wx.showToast({ title: '连接成功', icon: 'success' });
  }
});

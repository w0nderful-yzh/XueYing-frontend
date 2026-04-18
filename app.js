App({
  globalData: {
    connection: {
      connected: false,
      deviceName: '未连接',
      mode: 'mock',
      battery: 0
    },
    currentSession: null,
    lastReport: null,
    history: []
  },
  onLaunch() {
    try {
      const history = wx.getStorageSync('history') || [];
      const connection = wx.getStorageSync('connection');
      if (Array.isArray(history)) {
        this.globalData.history = history;
      }
      if (connection && typeof connection === 'object') {
        this.globalData.connection = connection;
      }
    } catch (e) {}
  }
})

const mock = require('../../utils/mock');
const chart = require('../../utils/chart');

Page({
  timer: null,
  data: {
    connection: {
      connected: false,
      deviceName: '未连接'
    },
    taskOptions: ['高数复习', '英语阅读', '算法刷题', '期末冲刺'],
    currentTask: '高数复习',
    sessionActive: false,
    elapsedMinutes: 0,
    currentStatus: '待开始',
    statusClass: 'status-mid',
    suggestion: '连接后即可开始一次模拟学习。',
    metrics: {
      focus: 0,
      load: 0,
      fatigue: 0,
      arousal: 0
    },
    points: []
  },
  onShow() {
    const app = getApp();
    this.setData({ connection: app.globalData.connection });
  },
  onHide() {
    this.clearTimer();
  },
  onUnload() {
    this.clearTimer();
  },
  clearTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },
  getStatusClass(status) {
    if (status === '高效专注') return 'status-good';
    if (status === '一般学习') return 'status-mid';
    return 'status-bad';
  },
  goDevice() {
    wx.navigateTo({ url: '/pages/device/index' });
  },
  selectTask(e) {
    this.setData({ currentTask: e.currentTarget.dataset.task });
  },
  startSession() {
    const session = mock.createSession(this.data.currentTask);
    getApp().globalData.currentSession = session;
    this.setData({
      sessionActive: true,
      elapsedMinutes: 1,
      currentStatus: session.current.status,
      statusClass: this.getStatusClass(session.current.status),
      suggestion: session.current.suggestion,
      metrics: {
        focus: session.current.focus,
        load: session.current.load,
        fatigue: session.current.fatigue,
        arousal: session.current.arousal
      },
      points: session.points
    });
    this.renderChart();
    this.clearTimer();
    this.timer = setInterval(() => {
      this.simulateOnce();
    }, 2000);
  },
  simulateOnce() {
    const app = getApp();
    const session = app.globalData.currentSession;
    if (!session) return;
    const realtime = mock.nextRealtimePoint(session);
    this.setData({
      elapsedMinutes: realtime.elapsedMinutes,
      currentStatus: realtime.point.status,
      statusClass: this.getStatusClass(realtime.point.status),
      suggestion: realtime.point.suggestion,
      metrics: {
        focus: realtime.point.focus,
        load: realtime.point.load,
        fatigue: realtime.point.fatigue,
        arousal: realtime.point.arousal
      },
      points: realtime.points
    });
    this.renderChart();
  },
  renderChart() {
    chart.drawLineChart('focusCanvas', this, this.data.points, { width: 640, height: 280 });
  },
  endSession() {
    const app = getApp();
    const session = app.globalData.currentSession;
    if (!session) return;
    this.clearTimer();
    const report = mock.finishSession(session);
    app.globalData.lastReport = report;
    app.globalData.currentSession = null;
    app.globalData.history = [report].concat(app.globalData.history || []);
    wx.setStorageSync('history', app.globalData.history);

    this.setData({
      sessionActive: false,
      elapsedMinutes: 0,
      currentStatus: '已结束',
      statusClass: 'status-mid',
      suggestion: '已生成本次复盘报告。'
    });

    wx.navigateTo({ url: '/pages/report/index' });
  }
});

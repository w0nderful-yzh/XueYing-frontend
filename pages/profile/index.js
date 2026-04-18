Page({
  data: {
    user: {
      name: '学映体验用户',
      id: 'xueying-demo-001',
      avatarText: '学'
    },
    stats: [
      { label: '连续学习', value: '12天' },
      { label: '累计学习', value: '36小时' },
      { label: '已看报告', value: '18份' }
    ],
    quickActions: [
      { key: 'target', icon: '目', title: '学习目标' },
      { key: 'device', icon: '设', title: '设备管理' },
      { key: 'report', icon: '报', title: '我的报告' },
      { key: 'collect', icon: '藏', title: '我的收藏' }
    ],
    menus: [
      { key: 'notice', icon: '通', title: '消息通知' },
      { key: 'feedback', icon: '反', title: '意见反馈' },
      { key: 'help', icon: '帮', title: '帮助中心' },
      { key: 'about', icon: '关', title: '关于我们' }
    ]
  },
  onEditProfile() {
    wx.showToast({
      title: '资料编辑开发中',
      icon: 'none'
    });
  },
  onTapQuick(e) {
    const { title } = e.currentTarget.dataset;
    wx.showToast({
      title: `${title}开发中`,
      icon: 'none'
    });
  },
  onTapMenu(e) {
    const { title } = e.currentTarget.dataset;
    wx.showToast({
      title: `${title}开发中`,
      icon: 'none'
    });
  },
  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出当前账号吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '已退出（演示）',
            icon: 'none'
          });
        }
      }
    });
  }
});

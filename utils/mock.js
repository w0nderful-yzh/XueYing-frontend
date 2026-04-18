function pad(n) {
  return n < 10 ? '0' + n : '' + n;
}

function formatClock(date) {
  return pad(date.getHours()) + ':' + pad(date.getMinutes());
}

function formatDateTime(ts) {
  const d = new Date(ts);
  return (
    d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
    pad(d.getHours()) + ':' + pad(d.getMinutes())
  );
}

function randomBetween(min, max) {
  return Math.round(min + Math.random() * (max - min));
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function getStatusByFocus(focus, fatigue) {
  if (focus >= 80 && fatigue < 55) return '高效专注';
  if (focus >= 60 && fatigue < 70) return '一般学习';
  if (fatigue >= 75) return '疲劳累积';
  return '低效负荷';
}

function getSuggestion(focus, fatigue, load) {
  if (fatigue >= 75) return '疲劳持续上升，建议休息 3-5 分钟并补充饮水。';
  if (focus < 55) return '当前专注偏低，建议关闭高干扰应用并切回单任务。';
  if (load > 82) return '认知负荷偏高，建议拆小任务，先做一段短练习。';
  if (focus >= 80) return '当前处于高效专注区间，建议继续保持 15 分钟。';
  return '状态平稳，可以保持当前节奏。';
}

function createTimelineSample() {
  return [
    { label: '19:00', value: 68 },
    { label: '19:05', value: 75 },
    { label: '19:10', value: 82 },
    { label: '19:15', value: 78 },
    { label: '19:20', value: 85 },
    { label: '19:25', value: 73 }
  ];
}

function getMockDevices() {
  return [
    { id: 'mock-neusen-1', name: 'NeuSen W 模拟设备', battery: 86, signal: '稳定', mode: 'mock' },
    { id: 'mock-muse-2', name: 'Muse 模拟设备', battery: 63, signal: '良好', mode: 'mock' },
    { id: 'mock-headband-3', name: 'Headband Demo', battery: 47, signal: '一般', mode: 'mock' }
  ];
}

function getHomeSummary(history, connection) {
  const latest = history && history.length ? history[0] : null;
  return {
    connected: connection && connection.connected,
    deviceName: connection && connection.connected ? connection.deviceName : '未连接设备',
    todayMinutes: latest ? latest.totalMinutes : 0,
    effectiveMinutes: latest ? latest.effectiveMinutes : 0,
    avgFocus: latest ? latest.avgFocus : 0,
    currentSuggestion: latest ? latest.nextAdvice : '先连接设备，再开始一次学习 demo。'
  };
}

function createSession(taskName) {
  const startAt = Date.now();
  const seedFocus = randomBetween(62, 78);
  const seedLoad = randomBetween(50, 68);
  const seedFatigue = randomBetween(18, 36);
  const seedArousal = randomBetween(58, 76);
  const firstStatus = getStatusByFocus(seedFocus, seedFatigue);

  return {
    id: 'S' + startAt,
    taskName: taskName || '高数复习',
    startAt,
    points: [{ label: formatClock(new Date(startAt)), value: seedFocus }],
    logs: [{
      ts: startAt,
      focus: seedFocus,
      load: seedLoad,
      fatigue: seedFatigue,
      arousal: seedArousal,
      status: firstStatus,
      suggestion: getSuggestion(seedFocus, seedFatigue, seedLoad)
    }],
    current: {
      focus: seedFocus,
      load: seedLoad,
      fatigue: seedFatigue,
      arousal: seedArousal,
      status: firstStatus,
      suggestion: getSuggestion(seedFocus, seedFatigue, seedLoad)
    }
  };
}

function nextRealtimePoint(session) {
  const prev = session.current;
  const now = Date.now();

  const focus = clamp(prev.focus + randomBetween(-8, 10), 32, 96);
  const load = clamp(prev.load + randomBetween(-6, 8), 24, 95);
  const fatigue = clamp(prev.fatigue + randomBetween(-2, 7), 8, 95);
  const arousal = clamp(prev.arousal + randomBetween(-7, 9), 25, 96);
  const status = getStatusByFocus(focus, fatigue);
  const suggestion = getSuggestion(focus, fatigue, load);

  const point = {
    ts: now,
    focus,
    load,
    fatigue,
    arousal,
    status,
    suggestion
  };

  session.logs.push(point);
  session.current = { focus, load, fatigue, arousal, status, suggestion };
  session.points.push({ label: formatClock(new Date(now)), value: focus });
  if (session.points.length > 12) session.points.shift();

  return {
    elapsedMinutes: Math.max(1, Math.round((now - session.startAt) / 60000)),
    point,
    points: session.points.slice()
  };
}

function finishSession(session) {
  const totalMinutes = Math.max(12, session.logs.length * 3);
  const avgFocus = Math.round(session.logs.reduce((sum, item) => sum + item.focus, 0) / session.logs.length);
  const avgFatigue = Math.round(session.logs.reduce((sum, item) => sum + item.fatigue, 0) / session.logs.length);

  const stateCounter = {
    '高效专注': 0,
    '一般学习': 0,
    '低效负荷': 0,
    '疲劳累积': 0
  };

  let longestFocus = 0;
  let currentStreak = 0;
  session.logs.forEach((item) => {
    stateCounter[item.status] = (stateCounter[item.status] || 0) + 1;
    if (item.status === '高效专注') {
      currentStreak += 3;
      longestFocus = Math.max(longestFocus, currentStreak);
    } else {
      currentStreak = 0;
    }
  });

  const effectiveMinutes = Math.round(totalMinutes * (stateCounter['高效专注'] * 1 + stateCounter['一般学习'] * 0.7) / session.logs.length);
  const overloadSlots = session.logs.filter((item) => item.load > 82).length;
  const fatigueSlots = session.logs.filter((item) => item.fatigue > 72).length;

  const distribution = [
    { label: '高效专注', value: stateCounter['高效专注'], color: '#22c55e' },
    { label: '一般学习', value: stateCounter['一般学习'], color: '#f59e0b' },
    { label: '低效负荷', value: stateCounter['低效负荷'], color: '#ef4444' },
    { label: '疲劳累积', value: stateCounter['疲劳累积'], color: '#7c3aed' }
  ];

  let nextAdvice = '保持当前学习节奏即可。';
  if (avgFatigue > 68) {
    nextAdvice = '下次建议把单次学习时长控制在 25-30 分钟，并在中途安排一次短休息。';
  } else if (overloadSlots >= 3) {
    nextAdvice = '本次认知过载片段较多，下次建议拆小任务并减少连续高难题时段。';
  } else if (avgFocus >= 78) {
    nextAdvice = '本次整体表现较好，下次可以沿用同样的任务编排与环境设置。';
  }

  return {
    sessionId: session.id,
    taskName: session.taskName,
    startAtText: formatDateTime(session.startAt),
    totalMinutes,
    effectiveMinutes,
    avgFocus,
    avgFatigue,
    longestFocus,
    overloadSlots,
    fatigueSlots,
    distribution,
    trend: session.points.slice(),
    nextAdvice,
    summary: session.current.suggestion,
    endedAt: Date.now()
  };
}

function buildSeedHistory() {
  return [
    {
      sessionId: 'seed-1',
      taskName: '英语阅读',
      startAtText: '2026-04-17 20:10',
      totalMinutes: 42,
      effectiveMinutes: 31,
      avgFocus: 76,
      avgFatigue: 41,
      longestFocus: 18,
      overloadSlots: 2,
      fatigueSlots: 1,
      distribution: [
        { label: '高效专注', value: 6, color: '#22c55e' },
        { label: '一般学习', value: 5, color: '#f59e0b' },
        { label: '低效负荷', value: 2, color: '#ef4444' },
        { label: '疲劳累积', value: 1, color: '#7c3aed' }
      ],
      trend: createTimelineSample(),
      nextAdvice: '晚上学习表现较好，可以延续当前环境设置。',
      summary: '整体状态平稳，后段略有疲劳。',
      endedAt: Date.now() - 86400000
    },
    {
      sessionId: 'seed-2',
      taskName: '算法刷题',
      startAtText: '2026-04-16 15:30',
      totalMinutes: 35,
      effectiveMinutes: 22,
      avgFocus: 68,
      avgFatigue: 57,
      longestFocus: 12,
      overloadSlots: 4,
      fatigueSlots: 2,
      distribution: [
        { label: '高效专注', value: 4, color: '#22c55e' },
        { label: '一般学习', value: 4, color: '#f59e0b' },
        { label: '低效负荷', value: 3, color: '#ef4444' },
        { label: '疲劳累积', value: 2, color: '#7c3aed' }
      ],
      trend: [
        { label: '15:30', value: 72 },
        { label: '15:35', value: 74 },
        { label: '15:40', value: 66 },
        { label: '15:45', value: 61 },
        { label: '15:50', value: 69 },
        { label: '15:55', value: 65 }
      ],
      nextAdvice: '刷题中后段负荷偏高，下次建议把难题拆成两轮。',
      summary: '中段出现明显波动。',
      endedAt: Date.now() - 172800000
    }
  ];
}

module.exports = {
  getMockDevices,
  getHomeSummary,
  createSession,
  nextRealtimePoint,
  finishSession,
  buildSeedHistory
};

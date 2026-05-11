window.BerkeleyDomain = (() => {
  const parseTime = (str) => {
    if (!str || typeof str !== 'string') return null;
    const clean = str.trim();
    if (clean.length === 0) return null;
    let h, m;
    if (/^\d{4}$/.test(clean)) {
      h = parseInt(clean.substring(0, 2), 10);
      m = parseInt(clean.substring(2, 4), 10);
    } else {
      const parts = clean.split(':');
      if (parts.length !== 2) return null;
      h = parseInt(parts[0], 10);
      m = parseInt(parts[1], 10);
    }
    if (isNaN(h) || isNaN(m)) return null;
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  };

  const formatTime = (minutes) => {
    if (minutes < 0) minutes = 0;
    const total = Math.round(minutes);
    const h = Math.floor(total / 60) % 24;
    const m = total % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const createClient = (id, localTime, sendTime) => ({
    id, name: `P${id}`,
    localTime: localTime || 0,
    localTimeStr: formatTime(localTime || 0),
    sendTime: sendTime != null ? sendTime : (localTime || 0),
    sendTimeStr: formatTime(sendTime != null ? sendTime : (localTime || 0)),
    adjustment: 0,
    newTime: 0,
    newTimeStr: '00:00'
  });

  const calculateAverage = (values) => {
    if (values.length === 0) return { mean: 0, used: [], removed: [] };
    let working = [...values];
    const removed = [];
    if (values.length >= 4) {
      const sorted = [...values].sort((a, b) => a - b);
      const q1 = sorted[Math.floor(sorted.length * 0.25)];
      const q3 = sorted[Math.floor(sorted.length * 0.75)];
      const iqr = q3 - q1;
      const lower = q1 - 1.5 * iqr;
      const upper = q3 + 1.5 * iqr;
      const filtered = values.filter(v => v >= lower && v <= upper);
      const rejected = values.filter(v => v < lower || v > upper);
      if (rejected.length > 0 && filtered.length > 0) {
        working = filtered;
        removed.push(...rejected);
      }
    }
    const mean = working.reduce((a, b) => a + b, 0) / working.length;
    return { mean, used: working, removed };
  };

  const runAlgorithm = (serverTime, clients) => {
    const allTimes = [serverTime, ...clients.map(c => c.localTime)];
    const stats = calculateAverage(allTimes);
    const { mean } = stats;
    const serverAdjustment = mean - serverTime;
    const serverNewTime = serverTime + serverAdjustment;

    const clientResults = clients.map(client => {
      const adjustment = mean - client.localTime;
      const newTime = client.localTime + adjustment;
      return {
        id: client.id, name: client.name,
        localTime: client.localTime,
        localTimeStr: client.localTimeStr,
        sendTime: client.sendTime,
        sendTimeStr: client.sendTimeStr,
        adjustment,
        newTime,
        newTimeStr: formatTime(newTime)
      };
    });

    const originalOrder = [...clientResults]
      .sort((a, b) => a.sendTime - b.sendTime)
      .map((c, i) => ({ ...c, pos: i + 1 }));

    const syncedOrder = [...clientResults]
      .sort((a, b) => a.newTime - b.newTime)
      .map((c, i) => ({ ...c, pos: i + 1 }));

    return {
      mean,
      meanStr: formatTime(mean),
      serverTime,
      serverTimeStr: formatTime(serverTime),
      serverAdjustment,
      serverNewTime,
      serverNewTimeStr: formatTime(serverNewTime),
      clientResults,
      originalOrder,
      syncedOrder,
      outliers: stats.removed
    };
  };

  const generateRandomTimes = (count, baseMinutes) => {
    const clients = [];
    for (let i = 0; i < count; i++) {
      const offset = Math.floor(Math.random() * 20) - 10;
      const localTime = baseMinutes + offset;
      clients.push(createClient(i, localTime));
    }
    return { clients };
  };

  return { parseTime, formatTime, createClient, calculateAverage, runAlgorithm, generateRandomTimes };
})();

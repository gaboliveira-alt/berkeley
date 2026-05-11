window.createBerkeleyState = (() => {
  const Domain = window.BerkeleyDomain;

  return () => {
    let serverMinutes = 600;
    let clients = [];
    let nextClientId = 0;
    let lastResult = null;
    let onChange = null;

    const changed = () => { if (onChange) onChange(); };
    const getServerTime = () => serverMinutes;
    const getClients = () => clients;
    const getLastResult = () => lastResult;

    const setServerTime = (timeStr) => {
      const parsed = Domain.parseTime(timeStr);
      if (parsed === null) return;
      serverMinutes = parsed;
      lastResult = null;
      changed();
    };

    const addClient = () => {
      const offset = Math.floor(Math.random() * 20) - 10;
      const localTime = serverMinutes + offset;
      const client = Domain.createClient(nextClientId++, localTime);
      clients = [...clients, client];
      lastResult = null;
      changed();
    };

    const removeClient = (id) => {
      clients = clients.filter(c => c.id !== id);
      lastResult = null;
      changed();
    };

    const setClientLocalTime = (id, timeStr) => {
      const parsed = Domain.parseTime(timeStr);
      if (parsed === null) return;
      clients = clients.map(c => {
        if (c.id !== id) return c;
        return { ...c, localTime: parsed, localTimeStr: Domain.formatTime(parsed) };
      });
      lastResult = null;
      changed();
    };

    const setClientSendTime = (id, timeStr) => {
      const parsed = Domain.parseTime(timeStr);
      if (parsed === null) return;
      clients = clients.map(c => {
        if (c.id !== id) return c;
        return { ...c, sendTime: parsed, sendTimeStr: Domain.formatTime(parsed) };
      });
      lastResult = null;
      changed();
    };

    const run = () => {
      if (clients.length < 1) return;
      const result = Domain.runAlgorithm(serverMinutes, clients);
      if (!result) return;
      lastResult = result;
      changed();
    };

    const reset = () => {
      serverMinutes = 600;
      clients = [];
      nextClientId = 0;
      lastResult = null;
      changed();
    };

    const loadExample = () => {
      serverMinutes = 600;
      const defaultServerTimeStr = Domain.formatTime(serverMinutes);
      const data = Domain.generateRandomTimes(4, serverMinutes);
      clients = data.clients;
      nextClientId = clients.length;
      lastResult = null;
      changed();
    };

    const setChangeCallback = (cb) => { onChange = cb; };

    return {
      getServerTime, getClients, getLastResult,
      setServerTime, addClient, removeClient,
      setClientLocalTime, setClientSendTime,
      run, reset, loadExample, setChangeCallback
    };
  };
})();

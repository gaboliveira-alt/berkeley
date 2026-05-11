window.createBerkeleyUI = (() => (state) => {
  const serverHh = document.getElementById('server-hh');
  const serverMm = document.getElementById('server-mm');
  const clientListEl = document.getElementById('client-list');
  const clientCountEl = document.getElementById('client-count');
  const emptyEl = document.getElementById('vis-empty');
  const contentEl = document.getElementById('vis-content');

  const pad = (n) => String(n).padStart(2, '0');

  const formatMinutes = (m) => {
    if (m < 0) return '-';
    const h = Math.floor(m / 60) % 24;
    const min = m % 60;
    return `${pad(h)}:${pad(min)}`;
  };

  const splitTime = (str) => {
    const parts = str.split(':');
    return { hh: parts[0] || '00', mm: parts[1] || '00' };
  };

  const sign = (v) => v >= 0 ? '+' : '';

  const render = () => {
    const serverTime = state.getServerTime();
    const clients = state.getClients();
    const result = state.getLastResult();
    const st = splitTime(formatMinutes(serverTime));
    serverHh.value = st.hh;
    serverMm.value = st.mm;
    renderClientList(clients);
    if (clients.length === 0) {
      emptyEl.style.display = 'flex';
      contentEl.style.display = 'none';
      return;
    }
    emptyEl.style.display = 'none';
    contentEl.style.display = 'block';
    renderResults(result, clients);
  };

  const renderClientList = (clients) => {
    clientCountEl.textContent = `${clients.length} cliente${clients.length !== 1 ? 's' : ''}`;
    if (clients.length === 0) {
      clientListEl.innerHTML = '<div class="empty-state">Nenhum cliente adicionado. Clique em "Adicionar Cliente".</div>';
      return;
    }
    clientListEl.innerHTML = clients.map(c => {
      const lt = splitTime(c.localTimeStr);
      const st = splitTime(c.sendTimeStr);
      return `
      <div class="card">
        <div class="card-header">
          <span class="card-name client">${c.name}</span>
          <button class="btn btn-red btn-xs" data-action="remove-client" data-id="${c.id}" title="Remover cliente">X</button>
        </div>
        <div class="form-row">
          <label class="form-label">Horário local:</label>
          <div class="time-group" data-action="set-local" data-id="${c.id}">
            <input type="text" class="time-hh" value="${lt.hh}" maxlength="2" inputmode="numeric">
            <span class="time-sep">:</span>
            <input type="text" class="time-mm" value="${lt.mm}" maxlength="2" inputmode="numeric">
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">Horário de envio:</label>
          <div class="time-group" data-action="set-send" data-id="${c.id}">
            <input type="text" class="time-hh" value="${st.hh}" maxlength="2" inputmode="numeric">
            <span class="time-sep">:</span>
            <input type="text" class="time-mm" value="${st.mm}" maxlength="2" inputmode="numeric">
          </div>
        </div>
        <div class="form-hint">Opcional. Momento no relógio do cliente em que a resposta foi enviada.</div>
      </div>`;
    }).join('');
  };

  const renderResults = (result) => {
    if (!result) {
      contentEl.innerHTML = `
        <div class="empty-detail">
          <div class="text">Configure os clientes e clique em "Executar Algoritmo"</div>
          <div class="hint">O servidor (coordenador) calculará os ajustes de sincronização</div>
        </div>`;
      return;
    }

    contentEl.innerHTML = `
      <div class="vis-section">
        <div class="result-global">
          <div class="label">Novo Clock Lógico Global</div>
          <div class="value">${result.meanStr}</div>
        </div>
      </div>

      <div class="vis-section">
        <h2>Servidor (Coordenador)</h2>
        <table class="data-table">
          <thead><tr><th>Nome</th><th>Horário Original</th><th>Ajuste</th><th>Novo Horário</th></tr></thead>
          <tbody>
            <tr>
              <td>Servidor</td>
              <td class="mono">${result.serverTimeStr}</td>
              <td class="mono ${result.serverAdjustment > 0 ? 'adjust-inc' : result.serverAdjustment < 0 ? 'adjust-dec' : 'adjust-none'}">${sign(result.serverAdjustment)}${result.serverAdjustment.toFixed(0)} min</td>
              <td class="mono">${result.serverNewTimeStr}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="vis-section original">
        <h2>Ordem Original dos Envios <span class="count">${result.originalOrder.length} clientes</span></h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>#</th><th>Cliente</th><th>Horário Local</th><th>Horário de Envio</th></tr></thead>
            <tbody>
              ${result.originalOrder.map(c => `
                <tr><td>${c.pos}.</td><td>${c.name}</td><td class="mono">${c.localTimeStr}</td><td class="mono">${c.sendTimeStr}</td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="vis-section adjustments">
        <h2>Ajustes Aplicados</h2>
        <div class="adjust-grid">
          ${result.clientResults.map(c => {
            const cls = c.adjustment > 0 ? 'adjust-inc' : c.adjustment < 0 ? 'adjust-dec' : 'adjust-none';
            return `<div class="adjust-item">
              <div class="client-name">${c.name}</div>
              <div class="client-adjust ${cls}">${sign(c.adjustment)}${c.adjustment.toFixed(0)} min</div>
              <div class="client-to">para ${c.newTimeStr}</div>
            </div>`;
          }).join('')}
          ${result.outliers.length > 0 ? `<div style="font-size:.75rem;color:var(--text-dim);grid-column:1/-1;text-align:center;padding:8px">
            Outliers removidos (IQR): ${result.outliers.map(v => formatMinutes(v)).join(', ')}
          </div>` : ''}
        </div>
      </div>

      <div class="vis-section synced">
        <h2>Ordem Após Sincronização <span class="count">${result.syncedOrder.length} clientes</span></h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>#</th><th>Cliente</th><th>Novo Horário</th><th>Ajuste</th></tr></thead>
            <tbody>
              ${result.syncedOrder.map(c => {
                const adjCls = c.adjustment > 0 ? 'adjust-inc' : c.adjustment < 0 ? 'adjust-dec' : 'adjust-none';
                return `<tr><td>${c.pos}.</td><td>${c.name}</td><td class="mono">${c.newTimeStr}</td><td class="mono ${adjCls}">${sign(c.adjustment)}${c.adjustment.toFixed(0)} min</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="legend">
        <span class="legend-item"><span class="legend-dot before"></span> Ordem original (por horário de envio)</span>
        <span class="legend-item"><span class="legend-dot after"></span> Ordem sincronizada (por novo horário)</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--green)"></span> Ajuste positivo (adiantar relógio)</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--red)"></span> Ajuste negativo (atrasar relógio)</span>
      </div>
    `;
  };

  return { render };
})();

(() => {
  'use strict';
  const state = window.createBerkeleyState();
  const ui = window.createBerkeleyUI(state);
  state.setChangeCallback(() => ui.render());

  const getGroupTime = (group) => {
    const hh = group.querySelector('.time-hh').value.padStart(2, '0');
    const mm = group.querySelector('.time-mm').value.padStart(2, '0');
    return `${hh}:${mm}`;
  };

  document.getElementById('server-hh').addEventListener('change', () => {
    const group = document.querySelector('#server-hh').closest('.time-group');
    state.setServerTime(getGroupTime(group));
  });

  document.getElementById('server-mm').addEventListener('change', () => {
    const group = document.querySelector('#server-mm').closest('.time-group');
    state.setServerTime(getGroupTime(group));
  });

  document.getElementById('client-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const id = parseInt(btn.getAttribute('data-id'), 10);
    if (action === 'remove-client') state.removeClient(id);
  });

  document.getElementById('client-list').addEventListener('change', (e) => {
    const input = e.target;
    const group = input.closest('.time-group');
    if (!group) return;
    const action = group.getAttribute('data-action');
    const id = parseInt(group.getAttribute('data-id'), 10);
    const timeStr = getGroupTime(group);
    if (action === 'set-local') state.setClientLocalTime(id, timeStr);
    else if (action === 'set-send') state.setClientSendTime(id, timeStr);
  });

  document.getElementById('btn-add-client').addEventListener('click', () => state.addClient());
  document.getElementById('btn-run').addEventListener('click', () => {
    if (state.getClients().length < 1) state.addClient();
    state.run();
  });
  document.getElementById('btn-reset').addEventListener('click', () => state.reset());
  document.getElementById('btn-example').addEventListener('click', () => state.loadExample());

  ui.render();
})();

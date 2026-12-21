'use strict';

// Each tab has its own seat. A shared URL contains the room code only.
const FlipOnline = (() => {
  const storageKey = 'chyhab.word-flip.room';
  function save(auth) {
    try {
      if (auth) sessionStorage.setItem(storageKey, JSON.stringify({...auth, at:Date.now()}));
      else sessionStorage.removeItem(storageKey);
    } catch { /* Reconnection without a reload still works. */ }
  }
  function saved() {
    try {
      const auth = JSON.parse(sessionStorage.getItem(storageKey));
      if (auth && Date.now() - auth.at < 1800000 && /^[A-F0-9]{12}$/.test(auth.code) &&
          /^[0-9a-f-]{36}$/.test(auth.token)) return {code:auth.code, token:auth.token};
    } catch { /* Tab storage is optional. */ }
  }
  function open(action, code, ids, render, notice, error) {
    const auth = action === 'status' ? saved() : {
      code:code || crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase(),
      token:crypto.randomUUID()
    };
    const queue = [];
    let closed = false, busy = false, timer, offset = 0, failures = 0;
    function options(payload) {
      return {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...payload, ...auth}), redirect:'error', cache:'no-store'};
    }
    function close(leave = true) {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      save(null);
      if (leave) fetch('/word-room', {...options({action:'leave'}), keepalive:true}).catch(() => {});
    }
    function send(payload) {
      if (closed) return;
      if (payload) queue.push(payload);
      if (!busy) run();
    }
    async function run() {
      if (closed || busy) return;
      clearTimeout(timer);
      busy = true;
      const payload = queue.shift() || {action:'status'};
      let delay = 950;
      let data;
      try {
        const start = Date.now();
        const response = await fetch('/word-room', {...options(payload), signal:AbortSignal.timeout(6000)});
        if (closed) return;
        if (!response.ok && response.status < 500 && response.status !== 429) {
          close(false);
          error(({409:'This room is full.', 422:'No shared words. Choose a matching word set.'})[response.status] ||
            'Room unavailable. Check the code or start a new game.');
          return;
        }
        if (!response.ok) throw Error('Unavailable');
        data = await response.json();
        if (closed) return;
        offset = data.now - (start + Date.now()) / 2;
        failures = 0;
        if (data.closed) {
          close(false);
          error('The other player left. This room is closed.');
          return;
        }
        if (data.waiting) delay = 1300;
        if (data.result && !data.me.ready) delay = 2400;
        save(auth);
      } catch {
        if (closed) return;
        if (payload.action !== 'status') queue.unshift(payload);
        delay = Math.min(8000, 750 * 2 ** Math.min(4, failures++));
        notice('Reconnecting… The room clock is still running.');
      }
      if (data) render(data, auth.code, payload);
      busy = false;
      if (!closed) timer = setTimeout(run, queue.length && data ? 0 : delay);
    }
    send({action, ...(action === 'status' ? {} : {ids})});
    return {send, close, now:() => Date.now() + offset};
  }
  return {open, saved};
})();

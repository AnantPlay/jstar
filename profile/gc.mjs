// Forces a full JS garbage collection in the open page
const p = (await (await fetch('http://localhost:9333/json')).json()).find(p => p.type === 'page');
const ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const w = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); w.get(m.id)?.(m); };
const send = (method, params = {}) => new Promise(r => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
await send('HeapProfiler.collectGarbage'); await send('HeapProfiler.collectGarbage'); process.exit(0);

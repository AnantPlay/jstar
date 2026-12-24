// Usage: node memdump.mjs   Chromium's own memory breakdown per process (MB), from a memory-infra trace
const v = await (await fetch('http://localhost:9333/json/version')).json();
const ws = new WebSocket(v.webSocketDebuggerUrl); await new Promise((r, x) => { ws.onopen = r; ws.onerror = x; });
let id = 0; const w = new Map(), ev = []; let done; const end = new Promise(r => done = r);
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) w.get(m.id)?.(m); else if (m.method === 'Tracing.dataCollected') ev.push(...m.params.value); else if (m.method === 'Tracing.tracingComplete') done(); };
const send = (method, params = {}) => new Promise(r => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
setTimeout(() => { console.log('timeout', ev.length); process.exit(1); }, 28000);
const s = await send('Tracing.start', { traceConfig: { includedCategories: ['disabled-by-default-memory-infra'], excludedCategories: ['*'], memoryDumpConfig: { triggers: [] } } });
if (s.error) console.log(s.error);
const d = await send('Tracing.requestMemoryDump', { deterministic: false, levelOfDetail: 'detailed' }); console.log('dump', JSON.stringify(d.result || d.error));
await send('Tracing.end'); await end;
const names = {}; for (const e of ev) if (e.name === 'process_name') names[e.pid] = e.args.name;
for (const e of ev) if (e.ph === 'v' && e.args?.dumps?.allocators) {
  const a = e.args.dumps.allocators, val = k => parseInt(a[k]?.attrs?.size?.value || '0', 16) / 1048576;
  console.log('\n' + (names[e.pid] || e.pid), JSON.stringify(e.args.dumps.process_totals || {}));
  const rows = Object.keys(a).filter(k => !k.startsWith('global/') && k.split('/').length <= 3 && val(k) >= 1).map(k => [val(k), k]).sort((x, y) => y[0] - x[0]);
  for (const [m, k] of rows.slice(0, 34)) console.log(m.toFixed(1).padStart(6), k);
}
process.exit(0);

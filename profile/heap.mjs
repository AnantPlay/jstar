// Biggest raw buffers in the page's JS heap, each with the chain of things holding it
const p = (await (await fetch('http://localhost:9333/json')).json()).find(p => p.type === 'page');
const ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0, text = []; const w = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'HeapProfiler.addHeapSnapshotChunk') text.push(m.params.chunk); else w.get(m.id)?.(m); };
const send = (method, params = {}) => new Promise(r => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
setTimeout(() => { console.log('timeout', text.length); process.exit(1); }, 50000);
await send('HeapProfiler.takeHeapSnapshot', { reportProgress: false }); await new Promise(r => setTimeout(r, 300));
const s = JSON.parse(text.join('')), nf = s.snapshot.meta.node_fields, N = nf.length, ef = s.snapshot.meta.edge_fields, E = ef.length;
const T = nf.indexOf('type'), NM = nf.indexOf('name'), SZ = nf.indexOf('self_size'), EC = nf.indexOf('edge_count'), types = s.snapshot.meta.node_types[0], et = s.snapshot.meta.edge_types[0];
const count = s.nodes.length / N, parent = new Int32Array(count).fill(-1), via = new Array(count); let e = 0; const first = new Int32Array(count + 1);
for (let i = 0; i < count; i++) { first[i] = e; e += s.nodes[i * N + EC]; } first[count] = e;
const q = [0]; parent[0] = 0; for (let h = 0; h < q.length; h++) { const n = q[h]; for (let k = first[n]; k < first[n + 1]; k++) { const t = et[s.edges[k * E]], to = s.edges[k * E + 2] / N; if (t === 'weak' || parent[to] !== -1) continue; parent[to] = n; via[to] = t === 'element' || t === 'hidden' ? '[' + s.edges[k * E + 1] + ']' : s.strings[s.edges[k * E + 1]]; q.push(to); } }
const name = i => s.strings[s.nodes[i * N + NM]].slice(0, 28), size = i => s.nodes[i * N + SZ], by = {};
for (let i = 0; i < count; i++) { const k = types[s.nodes[i * N + T]]; by[k] = (by[k] || 0) + size(i); }
console.log('MB by kind', Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => k + ' ' + (v / 1048576).toFixed(1)).join(', '));
const big = [...Array(count).keys()].filter(i => size(i) > 200000).sort((a, b) => size(b) - size(a)); console.log('big things', big.length, (big.reduce((a, i) => a + size(i), 0) / 1048576).toFixed(1) + ' MB');
const groups = {}; for (const i of big) { const c = []; let n = i; while (n > 0 && c.length < 9) { c.push(name(n) + '<' + String(via[n]).slice(0, 22)); n = parent[n]; } const k = c.join(' '); (groups[k.replace(/\[\d+\]/g, '[]')] ||= []).push(size(i)); }
for (const [k, v] of Object.entries(groups).sort((a, b) => b[1].reduce((x, y) => x + y) - a[1].reduce((x, y) => x + y)).slice(0, 9)) console.log((v.reduce((x, y) => x + y) / 1048576).toFixed(1), 'MB x' + v.length, k.slice(0, 420));
process.exit(0);

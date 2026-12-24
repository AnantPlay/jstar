// Usage: node cdp.mjs <url|-> [js]   navigates (or not), waits for load to settle, prints the js result
const [url, js = '1'] = process.argv.slice(2);
const pages = await (await fetch('http://localhost:9333/json')).json();
const ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = bad; });
let id = 0; const waiting = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); };
const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true, userGesture: true })).result?.result?.value;
setTimeout(() => { console.log('timeout'); process.exit(1); }, 28000);
if (process.env.DUA) await send('Emulation.setUserAgentOverride', { userAgent: process.env.DUA, platform: 'Linux x86_64' });
if (url !== '-') {
  await send('Page.navigate', { url });
  let last = -1, same = 0; // settled = DOM size unchanged for 3 s
  for (let i = 0; i < 18 && same < 3; i++) {
    await new Promise(r => setTimeout(r, 1000));
    const n = await run('document.readyState=="complete"?document.querySelectorAll("*").length:-1');
    same = n > 0 && n === last ? same + 1 : 0; last = n;
  }
}
console.log(JSON.stringify(await run(js), null, 1));
// The UA override ends with this session, so profile before disconnecting.
if (process.env.SNAP) { const { execFileSync } = await import('node:child_process'); console.log(execFileSync('./snap.sh', ['emulator-5580', process.env.SNAP]).toString()); }
process.exit(0);

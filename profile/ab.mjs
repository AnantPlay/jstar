// Usage: node ab.mjs on|off <url>   on = let trailers autoplay (block disabled), off = app default
const [mode, url] = process.argv.slice(2);
const p = (await (await fetch('http://localhost:9333/json')).json()).find(p => p.type === 'page');
const ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const w = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); w.get(m.id)?.(m); };
const send = (method, params = {}) => new Promise(r => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
await send('Page.enable');
if (mode === 'on') await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__liteNoAuto=1' });
await send('Page.navigate', { url }); await new Promise(r => setTimeout(r, 15000));
const r = await send('Runtime.evaluate', { returnByValue: true, expression: `JSON.stringify({url:location.pathname,flag:window.__liteNoAuto,nodes:document.querySelectorAll('*').length,video:[...document.querySelectorAll('video')].map(v=>({t:v.currentTime,w:v.videoWidth,paused:v.paused,buffered:v.buffered.length?v.buffered.end(v.buffered.length-1):0}))})` });
console.log(mode, r.result.result.value); process.exit(0);

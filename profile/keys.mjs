// Usage: TV=<adb-serial> node keys.mjs KEY KEY ...   sends real remote keys over adb and prints where the ring lands
import { execFileSync } from 'node:child_process';
const D = process.env.TV;
if (!D) { console.error('Set TV=<adb-serial>'); process.exit(1); }
const p = (await (await fetch('http://localhost:9333/json')).json()).find(p => p.type === 'page');
const ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const w = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); w.get(m.id)?.(m.result?.result?.value); };
const at = () => new Promise(r => { w.set(++id, r); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { returnByValue: true, expression: `(()=>{const ring=[...document.documentElement.children].find(e=>e.style&&e.style.zIndex==='2147483647');if(!ring||ring.style.display==='none')return location.pathname+' | no ring '+[...document.querySelectorAll('video')].map(v=>v.currentTime.toFixed(1)+(v.paused?' paused':' playing'));const r=ring.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),a=e&&(e.closest('[data-testid=action],a,button')||e),i=a&&(a.querySelector('img')||e);return location.pathname+' | '+((a&&a.innerText)||(i&&i.alt)||(a&&a.getAttribute('aria-label'))||'?').trim().replace(/\\n+/g,'/').slice(0,40)+' @'+[r.left,r.top,r.width,r.height].map(Math.round)})()` } })); });
console.log('start', await at());
for (const k of process.argv.slice(2)) {
  if (/^\d/.test(k)) { await new Promise(r => setTimeout(r, +k)); console.log('wait', await at()); continue; }
  execFileSync('adb', ['-s', D, 'shell', 'input', 'keyevent', k]); await new Promise(r => setTimeout(r, 500)); console.log(k, await at());
}
process.exit(0);

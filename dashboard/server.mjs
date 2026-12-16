import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 4791;

let prevCpu = cpuSnapshot();
function cpuSnapshot() {
  let idle = 0, total = 0;
  for (const c of os.cpus()) {
    for (const k of Object.keys(c.times)) total += c.times[k];
    idle += c.times.idle;
  }
  return { idle, total };
}

function getStats() {
  const cur = cpuSnapshot();
  const dIdle = cur.idle - prevCpu.idle;
  const dTotal = Math.max(1, cur.total - prevCpu.total);
  prevCpu = cur;
  const cpuPct = Math.max(0, Math.min(100, Math.round((1 - dIdle / dTotal) * 100)));
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const ramPct = Math.round((usedMem / totalMem) * 100);
  return {
    cpuPct,
    ramPct,
    usedGb: (usedMem / 1073741824).toFixed(1),
    totalGb: (totalMem / 1073741824).toFixed(1),
    cores: os.cpus().length,
    uptimeMin: Math.floor(os.uptime() / 60),
  };
}

const server = http.createServer((req, res) => {
  if (req.url === '/api/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(getStats()));
    return;
  }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Obsidian Prism Mini Dashboard running at http://127.0.0.1:${PORT}`);
});

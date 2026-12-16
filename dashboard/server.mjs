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

function enhancePromptLocal(rawText) {
  let clean = String(rawText || '').trim();
  // Extract inner user prompt if wrapped by Prism's enhancer template
  const quoted = clean.match(/(?:original prompt|user prompt|prompt gốc|input)\s*[:：]\s*([\s\S]+)$/i);
  if (quoted && quoted[1]?.trim()) clean = quoted[1].trim();
  if (!clean) return 'Hãy nêu rõ mục tiêu, ngữ cảnh và kết quả mong muốn.';

  const isVi = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(clean);
  const low = clean.toLowerCase();

  const isBug = /\b(lỗi|fix|bug|sửa|hỏng|crash|error|exception|không chạy|fail)\b/i.test(low);
  const isBuild = /\b(tạo|viết|làm|thêm|xây|build|create|implement|add|code)\b/i.test(low);
  const isOpt = /\b(tối ưu|nhanh hơn|nhẹ hơn|giảm ram|optimize|refactor|clean)\b/i.test(low);
  const isAsk = /\b(tại sao|là gì|giải thích|so sánh|cách|why|what|how|explain)\b/i.test(low);

  if (isVi) {
    if (isBug) {
      return `Mục tiêu sửa lỗi: ${clean}\n\nYêu cầu:\n1. Xác định chính xác nguyên nhân gốc (root cause) trước khi sửa.\n2. Sửa trực tiếp đúng chỗ với thay đổi tối thiểu, không làm ảnh hưởng tính năng khác.\n3. Chạy kiểm tra lại để xác nhận hết lỗi và báo cáo ngắn gọn nguyên nhân + cách đã sửa.`;
    }
    if (isBuild) {
      return `Mục tiêu triển khai: ${clean}\n\nYêu cầu:\n1. Thiết kế gọn, dễ bảo trì và phù hợp cấu trúc hiện tại.\n2. Viết mã đầy đủ, chạy được ngay (không để khung rỗng hay TODO).\n3. Xử lý các trường hợp lỗi/biên cơ bản và xác minh kết quả sau khi hoàn thành.`;
    }
    if (isOpt) {
      return `Mục tiêu tối ưu: ${clean}\n\nYêu cầu:\n1. Chỉ ra đúng điểm nghẽn hiệu năng/tài nguyên thực tế.\n2. Tối ưu mà không làm thay đổi hành vi đúng hiện có.\n3. Nêu rõ sự thay đổi trước/sau và mọi đánh đổi (nếu có).`;
    }
    if (isAsk) {
      return `Câu hỏi: ${clean}\n\nYêu cầu trả lời:\n- Đi thẳng vào trọng tâm, ngắn gọn, dễ hiểu.\n- Kèm ví dụ thực tế hoặc lệnh minh họa cụ thể nếu liên quan.`;
    }
    return `Yêu cầu: ${clean}\n\nTiêu chí hoàn thành:\n- Thực hiện trực tiếp, đầy đủ, đúng trọng tâm.\n- Kiểm tra kết quả thực tế và tóm tắt ngắn gọn những thay đổi đã làm.`;
  }

  if (isBug) {
    return `Bug to fix: ${clean}\n\nRequirements:\n1. Identify the exact root cause before editing.\n2. Apply the minimal, clean fix without regressions.\n3. Verify the fix and briefly summarize root cause + change.`;
  }
  if (isBuild) {
    return `Task: ${clean}\n\nRequirements:\n1. Keep the design clean and aligned with existing code.\n2. Deliver complete, runnable code with no placeholders or TODOs.\n3. Handle edge cases and verify the output.`;
  }
  return `Goal: ${clean}\n\nRequirements:\n- Execute directly with minimal, complete changes.\n- Verify the result and report a concise summary.`;
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (req.url === '/api/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(getStats()));
    return;
  }

  if (req.url?.startsWith('/v1/models')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      object: 'list',
      data: [{ id: 'prism-local-enhancer', object: 'model', owned_by: 'local' }]
    }));
    return;
  }

  if (req.method === 'POST' && req.url?.startsWith('/v1/chat/completions')) {
    const raw = await readBody(req);
    let body = {};
    try { body = JSON.parse(raw); } catch {}
    const msgs = Array.isArray(body.messages) ? body.messages : [];
    const lastUser = [...msgs].reverse().find((m) => m.role === 'user')?.content || '';
    const enhanced = enhancePromptLocal(typeof lastUser === 'string' ? lastUser : JSON.stringify(lastUser));
    const id = 'chatcmpl-local-' + Date.now();
    const created = Math.floor(Date.now() / 1000);

    if (body.stream) {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      });
      const chunk = {
        id, object: 'chat.completion.chunk', created, model: 'prism-local-enhancer',
        choices: [{ index: 0, delta: { role: 'assistant', content: enhanced }, finish_reason: null }]
      };
      const doneChunk = {
        id, object: 'chat.completion.chunk', created, model: 'prism-local-enhancer',
        choices: [{ index: 0, delta: {}, finish_reason: 'stop' }]
      };
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      res.write(`data: ${JSON.stringify(doneChunk)}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      id, object: 'chat.completion', created, model: 'prism-local-enhancer',
      choices: [{ index: 0, message: { role: 'assistant', content: enhanced }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 10, completion_tokens: 40, total_tokens: 50 }
    }));
    return;
  }

  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Obsidian Prism Dashboard + Local Prompt Enhancer running at http://127.0.0.1:${PORT}`);
});

// buildDocx في الخلفية: خيطٌ واحد يُنشأ عند أول طلب ويبقى. وإن تعذّر الخيط بُني الملف هنا كما كان.
import { Worker } from 'node:worker_threads';
import { buildDocx } from './docx.js';

let worker = null;
let seq = 0;
const pending = new Map();
function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('./docx-worker.js', import.meta.url));
  worker.unref();
  worker.on('message', ({ id, bytes, err, status }) => {
    const p = pending.get(id);
    if (!p) return;
    pending.delete(id);
    if (err) p.reject(Object.assign(new Error(err), status ? { status } : {}));
    else p.resolve(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength));
  });
  const fail = (e) => {
    worker = null;
    for (const p of pending.values()) p.retry();
    pending.clear();
    if (e) console.error('[docx] الخيط:', e.message);
  };
  worker.on('error', fail);
  worker.on('exit', (code) => code && fail(new Error('exit ' + code)));
  return worker;
}

/** مثل buildDocx، وعدٌ بالملف */
export function buildDocxAsync(args) {
  return new Promise((resolve, reject) => {
    const local = () => {
      try {
        resolve(buildDocx(args));
      } catch (e) {
        reject(e);
      }
    };
    let w;
    try {
      w = getWorker();
    } catch {
      return local();
    }
    const id = ++seq;
    pending.set(id, { resolve, reject, retry: local });
    w.postMessage({ id, args });
  });
}

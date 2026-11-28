// بناء ملف Word في خيطٍ مستقل (worker_threads): الكتاب الكبير لا يجمّد الخادم ولا نوافذ البرنامج معه
import { parentPort } from 'node:worker_threads';
import { buildDocx } from './docx.js';

parentPort.on('message', ({ id, args }) => {
  try {
    const out = buildDocx(args);
    const bytes = new Uint8Array(out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength));
    parentPort.postMessage({ id, bytes }, [bytes.buffer]);
  } catch (e) {
    parentPort.postMessage({ id, err: String((e && e.message) || e), status: e && e.status });
  }
});

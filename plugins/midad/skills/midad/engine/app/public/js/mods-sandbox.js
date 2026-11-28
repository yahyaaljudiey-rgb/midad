import { pageNonce } from './csp.js';

// «الطِّراز»: المود المعزول. نصّه يعمل في إطارٍ مغلق (sandbox، أصلٌ مجهول):
// لا يرى جسر البرنامج (warraqDesktop) ولا صفحاته، ولا يصل إلى الإنترنت (سياسة المحتوى في الإطار).
// ويعمل في الصفحة بوسيطٍ وحيد: رسائل على قناةٍ خاصة، ينفّذها هنا «المضيف» بعد فحصها:
//   ما يضيفه من HTML يُنظَّف (لا نصوص ولا on* ولا روابط javascript: ولا روابط خارجية)،
//   وما يغيّره في عناصر البرنامج يُحفظ أصله ويُعاد حين يُطفأ.

/* ======================================================================= الضيف (داخل الإطار) */
// تُكتب هذه الدالة نصاً في الإطار؛ فلا تعتمد على شيءٍ خارجها.
function guest() {
  let port = null;
  let seq = 0;
  let lid = 0;
  const pend = new Map();
  const handlers = new Map();
  const appFns = { door: [], bench: [], night: [], settings: [] };
  const post = (m) => port && port.postMessage(m);
  const call = (op, ...args) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      pend.set(id, { resolve, reject });
      post({ t: 'call', id, op, args });
    });
  const fire = (op, ...args) => post({ t: 'call', id: 0, op, args });
  const report = (err) => fire('error', String((err && (err.stack || err.message)) || err).slice(0, 600));
  self.addEventListener('error', (e) => report(e.error || e.message));
  self.addEventListener('unhandledrejection', (e) => report(e.reason));

  /** مقبض عنصرٍ في الصفحة: كل ما يفعله رسالةٌ إلى المضيف */
  const El = (hid) =>
    hid == null
      ? null
      : {
          hid,
          on(ev, fn, opts = {}) {
            const l = ++lid;
            handlers.set(l, fn);
            fire('on', hid, String(ev), l, { prevent: !!opts.prevent, stop: !!opts.stop, passive: !!opts.passive });
            return () => (handlers.delete(l), fire('off', l));
          },
          attr: (n, v) => call('attr', hid, String(n), v === undefined ? undefined : v === null ? null : String(v)),
          addClass: (...c) => fire('cls', hid, 'add', c.map(String)),
          removeClass: (...c) => fire('cls', hid, 'remove', c.map(String)),
          toggleClass: (c, force) => fire('cls', hid, 'toggle', [String(c)], force),
          style: (p, v) => fire('style', hid, String(p), v == null ? null : String(v)),
          text: (v) => call('text', hid, v === undefined ? undefined : String(v)),
          html: (v) => fire('html', hid, String(v)),
          value: (v) => call('value', hid, v === undefined ? undefined : String(v)),
          rect: () => call('rect', hid),
          focus: () => fire('focus', hid),
          remove: () => fire('remove', hid),
          find: (sel) => call('query', hid, String(sel), false).then(El),
          findAll: (sel) => call('query', hid, String(sel), true).then((a) => a.map(El)),
          add: (markup, before) => call('add', String(markup), hid, before && before.hid != null ? before.hid : before == null ? null : String(before)).then(El),
        };

  const onMsg = (e) => {
    const m = e.data || {};
    if (m.t === 'ret') {
      const p = pend.get(m.id);
      if (!p) return;
      pend.delete(m.id);
      if (m.err) p.reject(new Error(m.err));
      else p.resolve(m.val);
    } else if (m.t === 'ev') {
      const fn = handlers.get(m.l);
      if (fn)
        try {
          fn(m.detail);
        } catch (err) {
          report(err);
        }
    } else if (m.t === 'app') {
      if (m.kind === 'settings') Object.assign(wq.settings, m.detail);
      for (const fn of appFns[m.kind] || [])
        try {
          fn(m.kind === 'settings' ? wq.settings : m.detail);
        } catch (err) {
          report(err);
        }
    } else if (m.t === 'state') Object.assign(state, m.detail);
  };

  const state = { night: false, door: null, doors: [] };
  let store = {};
  let wq = null;

  self.addEventListener('message', (e) => {
    if (port || !e.data || e.data.t !== 'init' || !e.ports || !e.ports[0]) return;
    port = e.ports[0];
    port.onmessage = onMsg;
    boot(e.data);
  });

  async function boot(d) {
    const info = d.info;
    store = d.store || {};
    Object.assign(state, d.state || {});
    const url = (rel = '') => new URL(String(rel).replace(/^\/+/, ''), d.base).href;
    let ctx = null;
    wq = {
      id: info.id,
      name: info.name,
      version: info.version,
      part: d.part,
      access: 'isolated',
      base: d.base,
      settings: { ...info.settings },
      url,
      /* ---- الصفحة */
      css: (text) => fire('css', String(text)),
      add: (markup, parent = 'body', before = null) => call('add', String(markup), parent && parent.hid != null ? parent.hid : String(parent), before && before.hid != null ? before.hid : before == null ? null : String(before)).then(El),
      find: (sel) => call('query', null, String(sel), false).then(El),
      findAll: (sel) => call('query', null, String(sel), true).then((a) => a.map(El)),
      /** كل عنصرٍ يطابق، الآن وكلما ظهر: fn(مقبضه) */
      each(sel, fn) {
        const l = ++lid;
        handlers.set(l, (hid) => fn(El(hid)));
        fire('each', String(sel), l);
      },
      /** أول عنصرٍ يطابق (الآن أو حين يظهر) */
      when: (sel) => call('when', String(sel)).then(El),
      /** تغيّرت الصفحة (عناصر أُضيفت أو حُذفت) تحت ما يطابق المحدِّد */
      observe(sel, fn) {
        const l = ++lid;
        handlers.set(l, () => fn());
        fire('observe', sel && sel.hid != null ? sel.hid : String(sel || 'html'), l);
      },
      root: El('html'),
      body: El('body'),
      on(a, b, c, opts) {
        if (typeof a === 'string' && appFns[a]) {
          appFns[a].push(b);
          if (a === 'settings') fire('wantsSettings');
          return () => appFns[a].splice(appFns[a].indexOf(b), 1);
        }
        const el = typeof a === 'string' ? El(a === 'document' || a === 'window' ? a : a) : a;
        return el.on(b, c, opts);
      },
      onSettings(fn) {
        appFns.settings.push(fn);
        fire('wantsSettings');
      },
      /* ---- الوقت والرسم والصوت (داخل الإطار) */
      timeout: (fn, ms) => setTimeout(fn, ms),
      interval: (fn, ms) => setInterval(fn, ms),
      frame(fn) {
        let on = true;
        let last = performance.now();
        const step = (t) => {
          if (!on) return;
          const r = fn(t, t - last);
          last = t;
          if (r === false) on = false;
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        return () => (on = false);
      },
      sound(rel, opts = {}) {
        const a = new Audio(url(rel));
        a.volume = Math.max(0, Math.min(1, opts.volume == null ? 1 : +opts.volume));
        a.loop = !!opts.loop;
        if (opts.rate) a.playbackRate = +opts.rate;
        if (opts.play !== false) a.play().catch(() => {});
        return a;
      },
      get audio() {
        if (!ctx) ctx = new AudioContext();
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return ctx;
      },
      async buffer(rel) {
        return wq.audio.decodeAudioData(await (await fetch(url(rel))).arrayBuffer());
      },
      play(buf, { volume = 1, rate = 1, loop = false } = {}) {
        const ac = wq.audio;
        const src = ac.createBufferSource();
        src.buffer = buf;
        src.loop = loop;
        src.playbackRate.value = rate;
        const g = ac.createGain();
        g.gain.value = volume;
        src.connect(g).connect(ac.destination);
        src.start();
        return src;
      },
      /* ---- الحفظ */
      store: {
        get: (k, def) => (store[k] === undefined ? def : store[k]),
        set: (k, v) => {
          store[k] = v;
          fire('store', store);
        },
        remove: (k) => {
          delete store[k];
          fire('store', store);
        },
      },
      /* ---- البرنامج */
      toast: (msg, ms) => fire('toast', String(msg), ms),
      get door() {
        return state.door;
      },
      get doors() {
        return state.doors;
      },
      go: (door) => fire('go', String(door)),
      get night() {
        return state.night;
      },
      setNight: (on) => fire('setNight', !!on),
      command(c) {
        const l = ++lid;
        handlers.set(l, () => c.run && c.run());
        fire('command', { title: String(c.title || c.t || ''), hint: String(c.hint || ''), keys: String(c.keys || c.k || '') }, l);
      },
      /** طلب قراءةٍ من الخادم الداخلي (GET لما ليس من الإدارة) */
      api: (p) => call('api', String(p)),
      cleanup() {}, // كل شيءٍ يزول وحده بزوال الإطار
      log: (...a) => console.log(`[${info.id}]`, ...a),
      error: (msg) => fire('error', String(msg)),
      disposed: false,
    };
    for (const js of info.js) {
      try {
        const mod = await import(url(js) + '?v=' + encodeURIComponent(info.rev));
        const fn = typeof mod.default === 'function' ? mod.default : typeof mod.activate === 'function' ? mod.activate : null;
        if (fn) await fn(wq);
      } catch (err) {
        report(`${js}: ${(err && err.message) || err}`);
      }
    }
  }
}

/* ======================================================================= المضيف (في الصفحة) */
const BAD_TAGS = new Set(['SCRIPT', 'IFRAME', 'FRAME', 'FRAMESET', 'OBJECT', 'EMBED', 'APPLET', 'LINK', 'META', 'BASE', 'FORM', 'PORTAL', 'NOSCRIPT', 'TEMPLATE', 'ANIMATE', 'SET', 'ANIMATEMOTION', 'ANIMATETRANSFORM', 'FOREIGNOBJECT', 'HANDLER', 'LISTENER']);
const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster', 'background', 'data', 'srcset', 'ping', 'cite', 'longdesc', 'manifest', 'codebase']);
/** رابطٌ مقبول: من البرنامج نفسه، أو صورةٌ مضمّنة (لا javascript: ولا مواقع خارجية) */
function safeUrl(v) {
  const s = String(v || '').trim().replace(/[\u0000-\u001f\s]+/g, '');
  if (s.includes('\\')) return false; // (تهريب CSS: \68ttps يُقرأ https)
  if (!s || s.startsWith('#')) return true;
  if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml);/i.test(s)) return true;
  try {
    const u = new URL(s, location.href);
    return u.origin === location.origin;
  } catch {
    return false;
  }
}
/** CSS بلا روابط خارجية ولا @import (فلا يُسرَّب بها شيءٌ من الصفحة) */
export function safeCss(text, base = '') {
  return String(text)
    .replace(/@import[^;]*;?/gi, '')
    .replace(/url\(\s*(['"]?)(.*?)\1\s*\)/gi, (m, q, u) => {
      // (ملف أنماطٍ مضمَّن في الصفحة: روابطه النسبية تُحسب من موضع ملفه)
      const abs = base && !/^(data:|#|[a-z][a-z0-9+.-]*:|\/)/i.test(u.trim()) ? new URL(u.trim(), base).href : u;
      if (!safeUrl(abs)) return 'none';
      return /^data:/i.test(String(abs).trim()) ? m : `url("${String(abs).replace(/["\\\n]/g, '')}")`;
    })
    .replace(/expression\s*\(/gi, '')
    .replace(/-moz-binding/gi, '');
}
function cleanAttr(el, name, value) {
  const n = name.toLowerCase();
  if (n.startsWith('on') || n === 'srcdoc' || n === 'is' || n === 'formtarget' || n === 'target') return false;
  if (URL_ATTRS.has(n) && !(n === 'srcset' ? String(value).split(',').every((x) => safeUrl(x.trim().split(/\s+/)[0])) : safeUrl(value))) return false;
  if (n === 'style') return safeCss(value);
  return true;
}
/** HTML من المود ← عناصر نظيفة (التحليل في <template> خامل: لا يُحمَّل فيه شيء ولا يعمل) */
function cleanHtml(markup) {
  const t = document.createElement('template');
  t.innerHTML = String(markup);
  const walk = (root) => {
    for (const el of [...root.querySelectorAll('*')]) {
      if (BAD_TAGS.has(el.tagName.toUpperCase())) {
        el.remove();
        continue;
      }
      for (const a of [...el.attributes]) {
        const ok = cleanAttr(el, a.name, a.value);
        if (ok === false) el.removeAttribute(a.name);
        else if (typeof ok === 'string') el.setAttribute(a.name, ok);
      }
    }
  };
  walk(t.content);
  for (const s of t.content.querySelectorAll('style')) s.textContent = safeCss(s.textContent);
  return t.content;
}
const EV_KEYS = ['type', 'key', 'code', 'ctrlKey', 'shiftKey', 'altKey', 'metaKey', 'button', 'buttons', 'clientX', 'clientY', 'deltaX', 'deltaY', 'repeat'];

/**
 * يشغّل مودًا معزولاً في هذه الصفحة.
 * host: أدوات المضيف (من makeScope في mods-runtime.js): toast و command و on(أحداث البرنامج) و store و shell
 * ← { dispose, settings(values), wantsSettings }
 */
export function startIsolated(info, { part, host, report }) {
  const reg = new Map(); // رقم ← عنصر
  const ids = new WeakMap(); // عنصر ← رقم
  const mine = new WeakSet(); // ما أضافه المود (يُحذف حين يُطفأ)
  const added = [];
  const restore = []; // ما غيّره في عناصر البرنامج: يُعاد أصله حين يُطفأ
  const touched = new Set();
  const listeners = new Map();
  const observers = [];
  let next = 0;
  let dead = false;
  let wants = false;
  const hidOf = (el) => {
    if (!el || el.nodeType !== 1) return null;
    let h = ids.get(el);
    if (!h) {
      h = ++next;
      ids.set(el, h);
      reg.set(h, el);
    }
    return h;
  };
  const elOf = (h, base = document) => {
    if (h == null) return base;
    if (typeof h === 'number') return reg.get(h) || null;
    if (h === 'html') return document.documentElement;
    if (h === 'document') return document;
    if (h === 'window') return window;
    if (h === 'body') return document.body;
    return base.querySelector(String(h));
  };
  /** يحفظ أصل ما سيتغيّر في عنصرٍ ليس من المود (مرةً واحدة لكل عنصرٍ وخاصية) */
  const remember = (el, key, get, set) => {
    if (mine.has(el)) return;
    const k = hidOf(el) + '|' + key;
    if (touched.has(k)) return;
    touched.add(k);
    const old = get();
    restore.push(() => set(old));
  };
  const own = (frag) => {
    const nodes = [...frag.childNodes];
    for (const n of nodes) if (n.nodeType === 1) mine.add(n), n.querySelectorAll('*').forEach((x) => mine.add(x));
    return nodes;
  };

  const ops = {
    css(text) {
      const s = document.createElement('style');
      s.dataset.mod = info.id;
      s.textContent = safeCss(text);
      document.head.appendChild(s);
      added.push(s);
    },
    add(markup, parent, before) {
      const p = elOf(parent);
      if (!p || p === document || p === window) throw new Error('المكان غير موجود: ' + parent);
      const nodes = own(cleanHtml(markup));
      const b = before == null ? null : elOf(before, p);
      for (const n of nodes) p.insertBefore(n, b && b.parentNode === p ? b : null), added.push(n);
      return hidOf(nodes.find((n) => n.nodeType === 1));
    },
    query(scope, sel, all) {
      const root = scope == null ? document : elOf(scope);
      if (!root) return all ? [] : null;
      return all ? [...root.querySelectorAll(sel)].slice(0, 2000).map(hidOf) : hidOf(root.querySelector(sel));
    },
    when(sel) {
      const now = document.querySelector(sel);
      if (now) return hidOf(now);
      return new Promise((resolve) => {
        const mo = new MutationObserver(() => {
          const el = document.querySelector(sel);
          if (el) mo.disconnect(), resolve(hidOf(el));
        });
        mo.observe(document.documentElement, { childList: true, subtree: true });
        observers.push(mo);
      });
    },
    each(sel, l) {
      const seen = new WeakSet();
      const run = () => {
        for (const el of document.querySelectorAll(sel)) {
          if (seen.has(el)) continue;
          seen.add(el);
          port.postMessage({ t: 'ev', l, detail: hidOf(el) });
        }
      };
      run();
      const mo = new MutationObserver(run);
      mo.observe(document.documentElement, { childList: true, subtree: true });
      observers.push(mo);
    },
    observe(target, l) {
      const el = elOf(target);
      if (!el) return;
      let t = 0;
      const mo = new MutationObserver(() => {
        if (t) return;
        t = requestAnimationFrame(() => ((t = 0), port.postMessage({ t: 'ev', l })));
      });
      mo.observe(el === document ? document.documentElement : el, { childList: true, subtree: true });
      observers.push(mo);
    },
    attr(h, name, value) {
      const el = elOf(h);
      if (!el) return null;
      if (value === undefined) return el.getAttribute(name);
      const ok = value === null ? true : cleanAttr(el, name, value);
      if (ok === false) throw new Error('صفةٌ غير مسموحة: ' + name);
      remember(el, 'a:' + name, () => el.getAttribute(name), (v) => (v == null ? el.removeAttribute(name) : el.setAttribute(name, v)));
      if (value === null) el.removeAttribute(name);
      else el.setAttribute(name, typeof ok === 'string' ? ok : value);
      return true;
    },
    cls(h, how, names, force) {
      const el = elOf(h);
      if (!el || !el.classList) return;
      for (const c of names) {
        remember(el, 'c:' + c, () => el.classList.contains(c), (had) => el.classList.toggle(c, had));
        if (how === 'add') el.classList.add(c);
        else if (how === 'remove') el.classList.remove(c);
        else el.classList.toggle(c, force);
      }
    },
    style(h, prop, value) {
      const el = elOf(h);
      if (!el || !el.style) return;
      const v = value == null ? null : safeCss(value);
      remember(el, 's:' + prop, () => [el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)], ([v0, pr]) => el.style.setProperty(prop, v0, pr));
      if (v == null) el.style.removeProperty(prop);
      else el.style.setProperty(prop, v);
    },
    text(h, value) {
      const el = elOf(h);
      if (!el) return null;
      if (value === undefined) return (el.textContent || '').slice(0, 200000);
      remember(el, 'children', () => [...el.childNodes], (kids) => el.replaceChildren(...kids));
      el.textContent = value;
      return true;
    },
    html(h, markup) {
      const el = elOf(h);
      if (!el || !mine.has(el)) throw new Error('html() لما أضافه المود وحده؛ ولغيره text() و attr() و style()');
      el.replaceChildren(...own(cleanHtml(markup)));
    },
    value(h, v) {
      const el = elOf(h);
      if (!el || !('value' in el)) return null;
      if (v !== undefined) {
        el.value = v;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return String(el.value);
    },
    rect(h) {
      const el = elOf(h);
      const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      return r ? { x: r.x, y: r.y, width: r.width, height: r.height, top: r.top, left: r.left, right: r.right, bottom: r.bottom, vw: innerWidth, vh: innerHeight } : null;
    },
    focus(h) {
      const el = elOf(h);
      if (el && el.focus) el.focus();
    },
    remove(h) {
      const el = elOf(h);
      if (!el || el === document.documentElement || el === document.body) return;
      if (mine.has(el)) return el.remove();
      // عنصرٌ من البرنامج: يُخفى (ويعود حين يُطفأ المود)، فلا تنكسر صفحةٌ تنتظره
      ops.style(h, 'display', 'none');
    },
    on(h, type, l, o) {
      const el = elOf(h);
      if (!el) return;
      const fn = (e) => {
        if (o.prevent) e.preventDefault();
        if (o.stop) e.stopPropagation();
        const d = {};
        for (const k of EV_KEYS) if (e[k] !== undefined) d[k] = e[k];
        d.target = hidOf(e.target);
        if (e.target && 'value' in e.target && typeof e.target.value === 'string') d.value = e.target.value.slice(0, 20000);
        port.postMessage({ t: 'ev', l, detail: d });
      };
      el.addEventListener(type, fn, { passive: !!o.passive && !o.prevent });
      listeners.set(l, () => el.removeEventListener(type, fn));
    },
    off(l) {
      const f = listeners.get(l);
      if (f) f(), listeners.delete(l);
    },
    toast: (msg, ms) => host.toast(msg, ms),
    go: (door) => host.go(door),
    setNight: (on) => host.setNight(on),
    command(c, l) {
      host.command({ title: c.title, hint: c.hint || info.name, keys: c.keys, run: () => port.postMessage({ t: 'ev', l }) });
    },
    store: (obj) => host.store.replace(obj),
    async api(p) {
      const u = new URL(p, location.origin);
      if (u.origin !== location.origin || !u.pathname.startsWith('/api/') || /^\/api\/(admin|mods)(\/|$)/.test(u.pathname)) throw new Error('طلبٌ غير مسموح للمود المعزول: ' + u.pathname);
      const r = await fetch(u.pathname + u.search, { credentials: 'omit' });
      const t = await r.text();
      try {
        return JSON.parse(t);
      } catch {
        return t;
      }
    },
    wantsSettings: () => (wants = true),
    error: (msg) => report(info.id, msg),
  };

  /* ---- الإطار والقناة */
  const ch = new MessageChannel();
  const port = ch.port1;
  port.onmessage = async (e) => {
    if (dead) return;
    const { id, op, args } = e.data || {};
    const fn = Object.prototype.hasOwnProperty.call(ops, op) ? ops[op] : null;
    try {
      if (!fn) throw new Error('عملية غير معروفة: ' + op);
      const val = await fn(...(Array.isArray(args) ? args : []));
      if (id) port.postMessage({ t: 'ret', id, val: val === undefined ? null : val });
    } catch (err) {
      if (id) port.postMessage({ t: 'ret', id, err: String((err && err.message) || err) });
      else report(info.id, `${op}: ${(err && err.message) || err}`);
    }
  };
  // (رمز الصفحة إن كان لها سياسة: الإطار يرثها، فلا يعمل نصّه إلا به)
  const nonce = pageNonce() || Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
  const O = location.origin;
  const csp = `default-src 'none'; script-src 'nonce-${nonce}' ${O}/mods/; connect-src ${O}/mods/; media-src ${O}/mods/; img-src ${O}/mods/ data:; style-src 'none'; frame-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none'`;
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.setAttribute('aria-hidden', 'true');
  frame.dataset.modFrame = info.id;
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none;inset:auto';
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><script type="module" nonce="${nonce}">(${guest.toString()})()<\/script>`;
  frame.addEventListener(
    'load',
    () => {
      if (dead) return;
      frame.contentWindow.postMessage(
        { t: 'init', info: { id: info.id, name: info.name, version: info.version, js: info.js, settings: info.settings, rev: info.rev }, base: new URL(info.base, O).href, part, store: host.store.all(), state: host.state() },
        '*',
        [ch.port2],
      );
    },
    { once: true },
  );
  (document.body || document.documentElement).appendChild(frame);
  const offState = host.onState((kind, detail) => port.postMessage({ t: 'app', kind, detail }));

  return {
    get wantsSettings() {
      return wants;
    },
    settings(values) {
      port.postMessage({ t: 'app', kind: 'settings', detail: values });
    },
    dispose() {
      dead = true;
      offState();
      try {
        port.close();
      } catch {}
      frame.remove();
      for (const mo of observers.splice(0)) mo.disconnect();
      for (const f of listeners.values()) f();
      listeners.clear();
      for (const n of added.splice(0).reverse()) n.remove();
      for (const r of restore.splice(0).reverse())
        try {
          r();
        } catch {}
    },
  };
}

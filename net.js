'use strict';
/* Liaison télé ↔ téléphone ↔ joueurs : relais MQTT public, messages chiffrés avec le code du salon.
   Partagé par l'appli (télécommande), tv.html (télé) et play.html (joueurs).
   Sujets : h = écran (gardé par le relais), css = style (gardé), s = sons, c = messages vers le téléphone. */
const ALNet = (() => {
  const WEB = 'https://bembabrrr.github.io/alif/';
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const te = new TextEncoder(), td = new TextDecoder();
  const codeOk = c => /^[A-Z]{5}[1-9]$/.test(c) && !!BROKERS[+c[5] - 1];

  const LIVE = new Set();
  let hiddenAt = 0;
  const resume = force => { const away = force ? 1e9 : hiddenAt ? Date.now() - hiddenAt : 0; hiddenAt = 0; if (away) LIVE.forEach(x => x.wake(away)); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = hiddenAt || Date.now(); else resume(); });
  addEventListener('pageshow', e => { if (e.persisted) resume(true); });
  addEventListener('online', () => resume(true));
  function mqtt(url, cid, subs, onMsg, onUp, onDown) {
    const m = {ws: null, closed: false, up: false, buf: new Uint8Array(0), pid: 1, ping: null, seen: Date.now(), fails: 0, rt: null, wd: null};
    const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let k = 0; a.forEach(x => { o.set(x, k); k += x.length; }); return o; };
    const str = s => { const b = te.encode(s); return cat(new Uint8Array([b.length >> 8, b.length & 255]), b); };
    const vlen = n => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return new Uint8Array(o); };
    const pkt = (h, body) => cat(new Uint8Array([h]), vlen(body.length), body);
    const send = b => { try { if (m.ws && m.ws.readyState === 1) m.ws.send(b); } catch (e) {} };
    m.pub = (topic, payload, retain) => { if (m.up) send(pkt(0x30 | (retain ? 1 : 0), cat(str(topic), payload))); };
    const sub = t => { send(pkt(0x82, cat(new Uint8Array([m.pid >> 8 & 255, m.pid & 255]), str(t), new Uint8Array([0])))); m.pid = m.pid % 60000 + 1; };
    function parse() {
      for (;;) {
        const b = m.buf; if (b.length < 2) return; let mul = 1, n = 0, i = 1, d;
        do { if (i >= b.length) return; d = b[i++]; n += (d & 127) * mul; mul *= 128; } while (d & 128);
        if (b.length < i + n) return;
        const h = b[0], type = h >> 4, body = b.slice(i, i + n); m.buf = b.slice(i + n);
        if (type === 2) { if (body[1] !== 0) continue; m.up = true; m.fails = 0; m.seen = Date.now(); subs.forEach(sub); clearInterval(m.ping); m.ping = setInterval(() => send(new Uint8Array([0xC0, 0])), 20000); if (onUp) onUp(); }
        else if (type === 3) { const qos = (h >> 1) & 3, tl = (body[0] << 8) | body[1], topic = td.decode(body.slice(2, 2 + tl)); let k = 2 + tl; if (qos) k += 2; try { onMsg(topic, body.slice(k)); } catch (e) {} }
      }
    }
    function open() {
      if (m.closed) return; let ws; clearTimeout(m.rt);
      try { ws = new WebSocket(url, ['mqtt']); } catch (e) { m.rt = setTimeout(open, 3000); return; }
      m.ws = ws; ws.binaryType = 'arraybuffer'; m.buf = new Uint8Array(0);
      ws.onopen = () => send(pkt(0x10, cat(str('MQTT'), new Uint8Array([4, 2, 1, 44]), str(cid))));
      ws.onmessage = e => { m.seen = Date.now(); m.buf = cat(m.buf, new Uint8Array(e.data)); parse(); };
      m.seen = Date.now();
      ws.onclose = ws.onerror = () => { if (m.ws !== ws) return; m.ws = null; const was = m.up; m.up = false; clearInterval(m.ping); try { ws.close(); } catch (e) {} if (was && onDown) onDown(); if (!m.closed) { clearTimeout(m.rt); m.rt = setTimeout(open, m.fails++ < 4 ? 500 : 2500); } };
    }
    // coupe la liaison actuelle (probablement morte) et en rouvre une tout de suite
    m.reconnect = () => {
      if (m.closed) return; const ws = m.ws, was = m.up; m.ws = null; m.up = false; clearInterval(m.ping); clearTimeout(m.rt);
      if (ws) { ws.onclose = ws.onerror = ws.onmessage = null; try { ws.close(); } catch (e) {} }
      if (was && onDown) onDown(); open();
    };
    // retour dans l'appli après une absence : on repart sur une liaison neuve, sans rien demander à l'utilisateur
    m.wake = away => { if (!m.closed && (!m.up || away > 2000)) m.reconnect(); };
    // liaison silencieuse (téléphone en veille, réseau coupé sans fermeture) : on la refait
    m.wd = setInterval(() => { if (m.closed) return; if (m.up ? Date.now() - m.seen > 45000 : m.ws && m.ws.readyState === 0 && Date.now() - m.seen > 9000) m.reconnect(); }, 4000);
    LIVE.add(m);
    m.close = () => { m.closed = true; LIVE.delete(m); clearInterval(m.wd); clearTimeout(m.rt); clearInterval(m.ping); try { send(new Uint8Array([0xE0, 0])); if (m.ws) m.ws.close(); } catch (e) {} m.ws = null; m.up = false; };
    open();
    return m;
  }

  const sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(s)));

  // Ouvre le salon `code` ; subs = sujets écoutés ; renvoie le salon, ou null si le relais est injoignable
  async function join(code, subs, onMsg, onUp, onDown) {
    if (!codeOk(code)) return null;
    const key = await crypto.subtle.importKey('raw', await sha('alk|' + code), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const base = 'alif1/' + Array.from((await sha('alt|' + code)).slice(0, 12), x => x.toString(16).padStart(2, '0')).join('') + '/';
    const room = {code, mq: null};
    const unseal = async u => {
      try { return JSON.parse(td.decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: u.slice(0, 12)}, key, u.slice(12)))); } catch (e) { return null; }
    };
    let queue = Promise.resolve(); // garde l'ordre des envois
    room.send = (topic, obj, retain) => (queue = queue.then(async () => {
      let out = new Uint8Array(0);
      if (obj !== null) {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, te.encode(JSON.stringify(obj))));
        out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
      }
      room.mq.pub(base + topic, out, retain);
    }).catch(() => {}));
    let inbox = Promise.resolve();
    return new Promise(res => {
      let done = false;
      const to = setTimeout(() => { if (!done) { done = true; room.mq.close(); res(null); } }, 15000);
      room.mq = mqtt(BROKERS[+code[5] - 1], 'al' + Math.random().toString(36).slice(2, 12), subs.map(s => base + s),
        (t, p) => { inbox = inbox.then(async () => { const m = await unseal(p); if (m) onMsg(t.slice(base.length), m); }).catch(() => {}); },
        () => { if (!done) { done = true; clearTimeout(to); res(room); } if (onUp) onUp(room); },
        onDown);
    });
  }

  const newCode = broker => Array.from({length: 5}, () => ABC[Math.floor(Math.random() * ABC.length)]).join('') + (broker + 1);

  // Nettoie le HTML reçu avant de l'afficher
  function clean(html) {
    const d = new DOMParser().parseFromString(String(html || ''), 'text/html');
    d.querySelectorAll('script,iframe,object,embed,link,meta,base,form').forEach(e => e.remove());
    d.body.querySelectorAll('*').forEach(e => [...e.attributes].forEach(a => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) e.removeAttribute(a.name); }));
    return d.body.innerHTML;
  }

  return {WEB, BROKERS, codeOk, newCode, join, clean};
})();

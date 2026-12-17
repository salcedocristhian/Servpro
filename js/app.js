{
/* ÓNIX for Ismel. One story: meet, connect, read the 5660 inbox, show what changed, plan it, close the loops.
   Every figure comes from the 5660 emails, the Coastal IEC report (Dec 9, revised) and Servpro's Xactimate estimates. */
const PF = window.ONIX_PROFILE || { id:"ismel" }, DG = PF.id === "douglas";
const THEME = PF.theme || { orb:"#FF6600", mesh:"#43C05A", accent:"#FFB27A", glow:"#17361F" };
const NAME = PF.name || "Ismel";
const ACC = PF.accentHex || "#FFB27A", MAINHEX = PF.mainHex || "#FF6600";
const OR = PF.rgb ? PF.rgb[0] : "255,102,0", OR2 = PF.rgb ? PF.rgb[1] : "255,178,122", GR = PF.rgb ? PF.rgb[2] : "67,192,90", GR2 = PF.rgb ? PF.rgb[3] : "140,230,150", WH = "242,244,246", RD = "255,72,40", GY = "150,160,170";
const root = document.getElementById("stage");
const eng = OnixEngine.mount(root, { theme:THEME, data:{ tower:TOWER } });
const ui = root.querySelector(".onx-ui");
const RM = eng.calm;

/* ---------- glow layer ---------- */
const fx = document.createElement("canvas"); fx.className = "fx"; fx.setAttribute("aria-hidden", "true");
root.querySelector(".onx-labels").before(fx);
const g = fx.getContext("2d");
let W = 0, H = 0, dpr = 1;
function size(){ dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; fx.width = W*dpr; fx.height = H*dpr; }
size(); addEventListener("resize", size);
let layers = [];
const add = fn => { const L = { fn, t0:performance.now(), dead:false }; layers.push(L); return L; };
const kill = L => { if(L) L.dead = true; };
const clearFx = () => layers.forEach(L => L.dead = true);
(function loop(now){
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = "lighter";
  layers = layers.filter(L => !L.dead);
  for(const L of layers){ g.save(); if(L.fn((now - L.t0)/1000) === false) L.dead = true; g.restore(); }
  if(window.__dust){ g.save(); window.__dust(now/1000); g.restore(); }
  g.globalCompositeOperation = "source-over";
  requestAnimationFrame(loop);
})(performance.now());
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = k => k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3)/2;
const out3 = k => 1 - Math.pow(1 - clamp(k), 3);
const prog = (t, start, dur) => RM ? 1 : clamp((t - start)/dur);
const ORB = () => ({ x:W/2, y:H*.195 });
function glowLine(x0, y0, x1, y1, rgb, a, w = 1.5, blur = 12){ g.strokeStyle = `rgba(${rgb},${a})`; g.lineWidth = w; g.shadowColor = `rgba(${rgb},${a})`; g.shadowBlur = blur; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.shadowBlur = 0; }
function text(t, x, y, { size = 13, rgb = WH, a = 1, align = "left", weight = 600, font = "Space Grotesk" } = {}){
  g.font = `${weight} ${size}px "${font}", system-ui, sans-serif`; g.textAlign = align; g.textBaseline = "middle";
  g.globalCompositeOperation = "source-over"; g.fillStyle = `rgba(${rgb},${a})`; g.shadowColor = "rgba(0,0,0,.9)"; g.shadowBlur = 8; g.fillText(t, x, y); g.shadowBlur = 0;
  g.globalCompositeOperation = "lighter";
}
function rrect(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function panel(x, y, w, h, rgb = OR2, a = .7, r = 10){ g.globalCompositeOperation = "source-over"; g.fillStyle = "rgba(6,10,9,.55)"; rrect(x, y, w, h, r); g.fill(); g.globalCompositeOperation = "lighter";
  g.fillStyle = `rgba(${OR},${a*.9})`; const per = 2*(w + h), n = Math.floor(per/5); for(let i = 0; i < n; i++){ let d = i*per/n, px, py; if(d < w){ px = x + d; py = y; } else if((d -= w) < h){ px = x + w; py = y + d; } else if((d -= h) < w){ px = x + w - d; py = y + h; } else { d -= w; px = x; py = y + h - d; } g.fillRect(px - .7, py - .7, 1.4, 1.4); } }


/* =========================================================
   DUST — the orb's space dust. It drifts, follows your finger,
   and it is what builds the numbers and the words.
   ========================================================= */
const busy = () => layers.length > 0;
function makePool({ n, rgb, ambient }){
  const P = [];
  for(let i = 0; i < n; i++) P.push({ x:Math.random()*innerWidth, y:Math.random()*innerHeight, vx:0, vy:0, tx:0, ty:0, on:false, d0:0, a:0, s:.8 + Math.random()*.9, ph:Math.random()*6.28 });
  const off = document.createElement("canvas"), oc = off.getContext("2d", { willReadFrequently:true });
  let num = [], shp = [], job = 0, calm = 1;
  function sampleLines(lines, { x, y, size, weight = 700, align = "center", step, lh = 1.3 }){
    const f = `${weight} ${size}px 'Space Grotesk', system-ui, sans-serif`; oc.font = f;
    const w = Math.ceil(Math.max(...lines.map(l => oc.measureText(l).width))) + 8, h = Math.ceil(size*lh*lines.length + size*.3);
    off.width = w; off.height = h; oc.font = f; oc.fillStyle = "#fff"; oc.textBaseline = "middle"; oc.textAlign = align === "center" ? "center" : align;
    const ax = align === "center" ? w/2 : align === "right" ? w - 4 : 4;
    lines.forEach((l, i) => oc.fillText(l, ax, size*.15 + size*lh*(i + .5)));
    const d = oc.getImageData(0, 0, w, h).data, out = [], st = step || Math.max(2, Math.round(size/16));
    const x0 = align === "center" ? x - w/2 : align === "right" ? x - w : x, y0 = y - h/2;
    for(let xx = 0; xx < w; xx += st) for(let yy = 0; yy < h; yy += st) if(d[(yy*w + xx)*4 + 3] > 130) out.push([x0 + xx, y0 + yy]);
    return out;
  }
  function fit(T, max){ if(T.length <= max) return T; const k = T.length/max; return Array.from({ length:max }, (_, i) => T[Math.floor(i*k)]); }
  function assign(sweep){
    const T = fit(num.concat(shp), P.length), now = performance.now();
    let mn = Infinity, mx = -Infinity; if(sweep) for(const t of T){ mn = Math.min(mn, t[0]); mx = Math.max(mx, t[0]); }
    for(let i = 0; i < P.length; i++){ const p = P[i];
      if(i < T.length){ p.tx = T[i][0]; p.ty = T[i][1];
        if(sweep && !RM){ p.d0 = now + (mx > mn ? (p.tx - mn)/(mx - mn) : 0)*380 + Math.random()*90; if(!p.on){ p.x = p.tx + (Math.random() - .5)*60; p.y = p.ty + 18 + Math.random()*26; p.a = 0; } else { p.vx += (Math.random() - .5)*3; p.vy -= Math.random()*2.5; } }
        p.on = true; }
      else { if(p.on){ p.vx += (Math.random() - .5)*1.6; p.vy -= Math.random()*1.4; } p.on = false; } }
  }
  const api = {
    text(lines, o){ job++; num = sampleLines(lines, o); assign(o.sweep); },
    form(str, o){ api.text([str], o); },
    async count(value, o){
      const my = ++job, dur = RM ? 0 : (o.dur || 1700), t0 = performance.now(), dec = o.decimals || 0, pre = o.prefix || "", suf = o.suffix || "";
      const fmt = v => pre + v.toLocaleString("en-US", { minimumFractionDigits:dec, maximumFractionDigits:dec }) + suf;
      while(my === job){ const k = dur ? Math.min(1, (performance.now() - t0)/dur) : 1, e = 1 - Math.pow(1 - k, 3);
        num = sampleLines([fmt(value*e)], o); assign(false); if(k >= 1) break; await new Promise(r => setTimeout(r, 90)); }
    },
    shape(T){ shp = T; assign(false); },
    clearShape(){ shp = []; assign(false); },
    clearText(){ job++; num = []; assign(false); },
    release(){ job++; num = []; shp = []; assign(false); },
    rise(T){ job++; shp = []; num = []; P.forEach((p, i) => { if(i < T.length){ p.x = Math.random()*W; p.y = H*(.62 + Math.random()*.36); p.vx = 0; p.vy = 0; p.tx = T[i][0]; p.ty = T[i][1]; p.on = true; p.a = .2; } else p.on = false; }); },
    get count_(){ return P.length; },
    step(t, ptr){
      const now = performance.now(), want = busy() || num.length || shp.length ? .2 : 1; calm += (want - calm)*.05;
      for(const p of P){
        const waiting = p.on && now < p.d0;
        if(p.on && !waiting){ p.vx += (p.tx - p.x)*.13; p.vy += (p.ty - p.y)*.13; p.vx *= .66; p.vy *= .66; p.a += (1 - p.a)*.12; }
        else {
          const fx = Math.sin(p.y*.01 + t*.18 + p.ph) + Math.cos(p.x*.008 - t*.12), fy = Math.cos(p.x*.009 + t*.15 + p.ph) - Math.sin(p.y*.007 + t*.1);
          p.vx += fx*.012; p.vy += fy*.012 - (ambient ? 0 : .02); p.vx *= .97; p.vy *= .97;
          p.a += ((ambient ? (.1 + .14*Math.sin(t*.9 + p.ph*3))*calm : 0) - p.a)*(ambient ? .05 : .08);
          if(p.x < -20) p.x = W + 20; if(p.x > W + 20) p.x = -20; if(p.y < -20) p.y = H + 20; if(p.y > H + 20) p.y = -20;
        }
        if(ptr.k > .05){ const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx*dx + dy*dy; if(d2 < 6400){ const d = Math.sqrt(d2) + 1, f = ptr.k*(1 - d/80)*.7; p.vx += (dx/d - dy/d*.6)*f; p.vy += (dy/d + dx/d*.6)*f; } }
        p.x += p.vx; p.y += p.vy;
        if(p.a < .01) continue;
        const sz = p.on ? 1.9 : p.s;
        g.fillStyle = `rgba(${rgb},${Math.min(1, p.a)})`; g.fillRect(p.x - sz/2, p.y - sz/2, sz, sz);
      }
    }
  };
  return api;
}
const ptr = { x:-999, y:-999, k:0 };
addEventListener("pointermove", e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.k = .8; }, { passive:true });
addEventListener("pointerdown", e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.k = 1.2; }, { passive:true });
/* orange: the orb's dust, which becomes the information. white: ÓNIX's words. */
const Dust = makePool({ n:RM ? 0 : 1500, rgb:OR, ambient:true });
const Voice = makePool({ n:RM ? 0 : 1600, rgb:WH, ambient:false });
const VOICE_Y = () => H - 150;
function wrap(t, max){ const words = t.split(" "), lines = []; let cur = "";
  g.font = "600 19px 'Space Grotesk', system-ui, sans-serif";
  for(const w of words){ const tryL = cur ? cur + " " + w : w; if(g.measureText(tryL).width > max && cur){ lines.push(cur); cur = w; } else cur = tryL; }
  if(cur) lines.push(cur); return lines; }
function speak(t){ return; const lines = wrap(t, Math.min(W - 44, 420)); const lh = 19*1.32;
  Voice.text(lines, { x:W/2, y:VOICE_Y() - (lines.length - 1)*lh/2, size:19, weight:600, step:2, sweep:true }); }
window.__dust = t => { ptr.k *= .95; if(window.__model) window.__model(t); Dust.step(t, ptr); Voice.step(t, { k:0 }); drawDock(t); };
/* polyline helper: points every `gap` px along segments */
function along(pts, gap = 6){ const out = []; for(let i = 0; i < pts.length - 1; i++){ const [a, b] = [pts[i], pts[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(d/gap)); for(let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0])*k/n, a[1] + (b[1] - a[1])*k/n]); } return out; }
function ring(x, y, r, n = 14){ return Array.from({ length:n }, (_, i) => [x + Math.cos(i/n*6.283)*r, y + Math.sin(i/n*6.283)*r]); }

/* ---------- chapter rail ---------- */
const CH = PF.chapters || ["Meet", "Your thumb", "Connect", "Projects", "Read", "Permits", "What changed", "Your scope", "Schedule", "Money", "Next"];
const rail = document.createElement("div"); rail.className = "rail"; rail.setAttribute("aria-hidden", "true");
CH.forEach(() => { const s = document.createElement("span"); rail.append(s); });
const chip = document.createElement("div"); chip.className = "chapter"; chip.setAttribute("aria-live", "polite");
root.append(rail, chip);
function chapter(i){
  if(typeof i === "string") i = Math.max(0, CH.indexOf(i));
  [...rail.children].forEach((s, k) => s.className = k < i ? "done" : k === i ? "on" : "");
  rail.classList.remove("idle"); chip.style.opacity = "";
  chip.textContent = `${String(i + 1).padStart(2, "0")} · ${CH[i]}`;
  chip.animate([{ opacity:0, transform:"translate(-50%,-6px)" }, { opacity:1, transform:"translate(-50%,0)" }], { duration:RM ? 0 : 450, fill:"forwards" });
}

/* ---------- numbers that roll in ---------- */
function counter({ x, y, value, prefix = "", suffix = "", decimals = 0, size = 44, color = "#FF6600", label = "", align = "center", dur = 1600 }){
  const box = document.createElement("div"); box.className = "cnt"; box.style.left = x + "px"; box.style.top = y + "px"; box.style.fontSize = size + "px"; box.style.color = color;
  box.style.transform = align === "center" ? "translate(-50%,-50%)" : align === "right" ? "translate(-100%,-50%)" : "translate(0,-50%)";
  if(align !== "center") box.style.textAlign = align;
  const str = prefix + Number(value).toLocaleString("en-US", { minimumFractionDigits:decimals, maximumFractionDigits:decimals }) + suffix;
  const row = document.createElement("div"); row.className = "cnt-row"; row.style.justifyContent = align === "right" ? "flex-end" : align === "left" ? "flex-start" : "center";
  row.setAttribute("role", "img"); row.setAttribute("aria-label", str + (label ? ", " + label : ""));
  const digits = [...str].filter(c => /\d/.test(c)).length; let k = 0;
  for(const ch of str){
    if(/\d/.test(ch)){
      const col = document.createElement("span"); col.className = "dg"; col.setAttribute("aria-hidden", "true");
      const strip = document.createElement("span"); strip.className = "strip";
      for(let q = 0; q < 20; q++){ const d = document.createElement("span"); d.textContent = q % 10; strip.append(d); }
      col.append(strip); row.append(col);
      const target = 10 + Number(ch), my = k++, d = RM ? 0 : dur*(.55 + .45*(digits - my)/digits);
      strip.animate([{ transform:"translateY(0)" }, { transform:`translateY(-${target}em)` }], { duration:d, easing:"cubic-bezier(.15,.75,.15,1)", fill:"forwards" });
    } else { const s = document.createElement("span"); s.className = "sep"; s.textContent = ch; s.setAttribute("aria-hidden", "true"); row.append(s); }
  }
  box.append(row);
  if(label){ const l = document.createElement("div"); l.className = "cnt-label"; l.textContent = label; box.append(l); }
  ui.append(box);
  box.animate([{ opacity:0, filter:"blur(6px)" }, { opacity:1, filter:"blur(0)" }], { duration:RM ? 0 : 350, fill:"forwards" });
  setTimeout(() => box.classList.add("lit"), RM ? 0 : dur);
  return { el:box, remove(){ box.animate([{ opacity:1 }, { opacity:0 }], { duration:250, fill:"forwards" }).finished.then(() => box.remove()); } };
}
const counters = [];
const C = o => {
  if(!RM && o.size >= 28){
        Dust.count(o.value, { x:o.x, y:o.y, size:o.size*1.15, prefix:o.prefix, suffix:o.suffix, decimals:o.decimals, align:o.align || "center", dur:o.dur });
    let lab = null;
    if(o.label){ lab = document.createElement("div"); lab.className = "cnt-label dustlab"; lab.textContent = o.label; lab.style.left = o.x + "px"; lab.style.top = (o.y + o.size*.75) + "px"; ui.append(lab);
      lab.animate([{ opacity:0 }, { opacity:1 }], { duration:500, delay:600, fill:"forwards" }); }
    const sr = document.createElement("span"); sr.className = "sr"; sr.textContent = (o.prefix || "") + Number(o.value).toLocaleString("en-US") + (o.suffix || "") + (o.label ? ", " + o.label : ""); ui.append(sr);
    const c = { remove(){ Dust.clearText(); lab && lab.remove(); sr.remove(); } }; counters.push(c); return c;
  }
  const c = counter(o); counters.push(c); return c;
};
const clearCounters = () => counters.splice(0).forEach(c => c.remove());


/* ---------- voice: recorded files first, then the owner's ElevenLabs voice live. The key stays in this browser only. ---------- */
const Vox = (() => {
  let cfg = {}; try { cfg = JSON.parse(localStorage.getItem("onix_voice")) || {}; } catch {}
  const DEFAULT_VOICE = "T2sZgOl8ol4kf4u6yM2z";
  if(!cfg.voice) cfg.voice = DEFAULT_VOICE;
  const FILES = window.ONIX_AUDIO || {}, mem = new Map(), pend = new Map(); let au = null, unlocked = false, fails = 0;
  const save = () => { try { localStorage.setItem("onix_voice", JSON.stringify(cfg)); } catch {} };
  const live = () => !!(cfg.key && cfg.voice), has = t => !!FILES[t] || live();
  const on = () => cfg.on !== false && (Object.keys(FILES).length > 0 || live()) && fails < 4;
  const model = () => cfg.model || "eleven_multilingual_v2";
  async function get(t){
    if(mem.has(t)) return mem.get(t); if(pend.has(t)) return pend.get(t);
    const job = (async () => {
      if(FILES[t]) return "./audio/" + FILES[t];
      if(!live()) return null;
      const ck = "https://onix.voice/" + encodeURIComponent(cfg.voice + "|" + model() + "|" + t); let cache = null, blob = null;
      try { cache = await caches.open("onix-voice-v1"); const hit = await cache.match(ck); if(hit) blob = await hit.blob(); } catch {}
      if(!blob){
        const r = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(cfg.voice) + "?output_format=mp3_44100_128",
          { method:"POST", headers:{ "xi-api-key":cfg.key, "Content-Type":"application/json", "Accept":"audio/mpeg" }, body:JSON.stringify({ text:t, model_id:model() }) });
        if(!r.ok){ fails++; throw new Error("ElevenLabs " + r.status); }
        blob = await r.blob(); fails = 0; try { if(cache) await cache.put(ck, new Response(blob, { headers:{ "Content-Type":"audio/mpeg" } })); } catch {}
      }
      return URL.createObjectURL(blob);
    })().then(u => { mem.set(t, u); pend.delete(t); return u; }, () => { pend.delete(t); return null; });
    pend.set(t, job); return job;
  }
  function unlock(){ if(unlocked) return; unlocked = true; au = new Audio(); au.preload = "auto";
    au.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; const p = au.play(); if(p) p.catch(() => {}); }
  addEventListener("pointerdown", unlock, { once:true, capture:true });
  async function play(t){
    if(!on() || !has(t)) return;
    const u = await Promise.race([get(t), new Promise(r => setTimeout(() => r(null), 6000))]); if(!u || !on()) return;
    if(!au) au = new Audio();
    return new Promise(res => { let done = false; const end = () => { if(done) return; done = true; au.onended = au.onerror = null; res(); };
      au.onended = end; au.onerror = end; au.src = u; const p = au.play(); if(p) p.catch(end); setTimeout(end, 15000); });
  }
  function stop(){ try { if(au) au.pause(); } catch {} }
  async function prefetch(lines){ if(!on()) return; const q = lines.filter(t => !mem.has(t)); let i = 0;
    const worker = async () => { while(i < q.length && on()){ const t = q[i++]; await get(t); } }; await Promise.all([worker(), worker()]); }
  function wire(el){ const st = el.querySelector("#voxst"), b = el.querySelector("#voxon"), k = el.querySelector("#voxkey"), v = el.querySelector("#voxvoice"), tb = el.querySelector("#voxtest"); if(!b) return;
    const paint = () => { const ready = Object.keys(FILES).length > 0 || live(); b.textContent = !ready ? "Not connected" : cfg.on === false ? "Off" : "On"; b.disabled = !ready; b.setAttribute("aria-pressed", String(ready && cfg.on !== false));
      st.textContent = Object.keys(FILES).length ? "Recorded ElevenLabs lines are available." : live() ? "ElevenLabs voice configured. Test it to confirm playback." : "ÓNIX voice selected. Recorded audio or a private device key is still required."; };
    k.value = cfg.key || ""; v.value = cfg.voice || ""; paint();
    b.addEventListener("click", () => { cfg.on = cfg.on === false; if(cfg.on === false) stop(); save(); paint(); });
    k.addEventListener("change", () => { cfg.key = k.value.trim(); fails = 0; mem.clear(); save(); paint(); });
    v.addEventListener("change", () => { cfg.voice = v.value.trim() || DEFAULT_VOICE; v.value = cfg.voice; fails = 0; mem.clear(); save(); paint(); });
    tb.addEventListener("click", async () => { unlock(); const line = `Hi ${NAME}. This is how I sound.`;
      if(!has(line)){ st.textContent = "No recorded test line or live ElevenLabs key is available."; return; } st.textContent = FILES[line] ? "Loading recorded voice…" : "Asking ElevenLabs…";
      const u = await get(line); if(!u){ st.textContent = "ElevenLabs did not answer. Check the key and the voice ID."; return; } cfg.on = true; save(); paint(); play(line); });
  }
  return { on, play, stop, prefetch, wire, unlock };
})();
const say = async (t, hold = 450) => { speak(t); const v = Vox.play(t); await eng.say(t); await Promise.race([v, eng.sleep(16000)]); await eng.sleep(hold + (Vox.on() ? 150 : 500)); };
const clearSubs = async () => { Voice.clearText(); await eng.clearSubs(); };
const wait = ms => eng.sleep(ms);
const out = async (...Ls) => { Ls.forEach(kill); clearCounters(); await clearSubs(); };

/* =========================================================
   01 · MEET
   ========================================================= */
async function meet(){
  chapter("Meet");
  eng.become("scatter", null, 0);
  eng.tween(k => eng.meshIn = k, 2200, eng.ease);
  eng.tween(k => eng.scan = k, 2200);
  await wait(2300); eng.scan = -1;
  const hy = H*.62, sparks = Array.from({ length:110 }, () => ({ x:W*(.08 + .84*Math.random()), d:.1 + Math.random()*1.1, v:.6 + Math.random()*.8 }));
  const L = add(t => { for(const s of sparks){ const k = clamp((t - s.d)/s.v); if(k <= 0 || k >= 1) continue;
    const e = out3(k), x = s.x + (W/2 - s.x)*e, y = hy + (H*.2 - hy)*e; g.fillStyle = `rgba(${OR},${1 - k})`; g.shadowColor = `rgba(${OR},1)`; g.shadowBlur = 10; g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }
    g.shadowBlur = 0; return t < 2.4; });
  await eng.nameplate(NAME.toUpperCase(), "");
  await say(`Hi ${NAME}. I'm ÓNIX.`, 500);
  kill(L); eng.hideName(); await clearSubs();
  await eng.become("orb", null, 900);
  await say("Your agent. Your partner.", 200);
  await say("The one on this job who actually reads every email.", 700);
  await clearSubs();
}

/* =========================================================
   02 · CONNECT
   ========================================================= */
if(PF.tools) PF.tools.forEach(([n, r]) => { CONNECTORS[n] = Object.assign(CONNECTORS[n] || { name:n, live:false }, { reads:r }); });
const TOOLS = PF.tools ? PF.tools.map(t => t[0]) : Object.keys(CONNECTORS).filter(k => k !== "DASH").concat("DASH");
function pickTools(){
  return new Promise(resolve => {
    const box = document.createElement("div"); box.className = "picks"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Tools you use");
    const chosen = new Set();
    TOOLS.forEach(name => { const b = document.createElement("button"); b.type = "button"; b.className = "pick"; b.textContent = name; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => { const on = !chosen.has(name); on ? chosen.add(name) : chosen.delete(name); b.setAttribute("aria-pressed", String(on)); done.disabled = !chosen.size; }); box.append(b); });
    const done = document.createElement("button"); done.type = "button"; done.className = "pick go"; done.textContent = "Connect these"; done.disabled = true;
    done.addEventListener("click", () => {
      box.querySelectorAll("button").forEach(x => x.disabled = true);
      const rects = [...box.querySelectorAll(".pick[aria-pressed='true']")].map(b => ({ name:b.textContent, r:b.getBoundingClientRect() }));
      box.animate([{ opacity:1 }, { opacity:0 }], { duration:250, fill:"forwards" }).finished.then(() => { box.remove(); resolve(rects); });
    });
    box.append(done); ui.append(box);
    box.animate([{ opacity:0, transform:"translate(-50%,16px)" }, { opacity:1, transform:"translate(-50%,0)" }], { duration:400, fill:"forwards" });
  });
}
async function connect(){
  chapter("Connect");
  await say("First things first. What do you work with?", 200);
  const picked = await pickTools();
  store.connected = picked.map(p => p.name); persist(); logIt('Connected ' + store.connected.join(', '), 'Read only'); syncConn();
  await clearSubs();
  const o = ORB();
  const P = picked.map((p, i) => ({ ...p, x:p.r.left + p.r.width/2, y:p.r.top + p.r.height/2, d:i*.18 }));
  const L = add(t => {
    for(const p of P){
      const k = out3(prog(t, p.d, .9)), x = p.x + (o.x - p.x)*k, y = p.y + (o.y - p.y)*k;
      if(k < 1){ glowLine(p.x, p.y, x, y, OR, .5*(1 - k) + .1, 1.2, 10);
        panel(x - 46, y - 14, 92, 28, OR2, .8, 14); text(p.name, x, y, { size:12.5, align:"center", a:1 - k*.6 }); }
      else if(t - p.d < 2){ const r = 30 + (t - p.d - .9)*80; g.strokeStyle = `rgba(${GR},${clamp(1 - (r - 30)/80)})`; g.lineWidth = 2; g.beginPath(); g.arc(o.x, o.y, r, 0, 7); g.stroke(); }
    }
    const done = P.filter(p => t > p.d + .9).length;
    text(`${done} / ${P.length} connected`, W/2, H*.40, { size:13, rgb:GR2, align:"center", a:clamp(t*2) });
    return t < P.length*.18 + 3;
  });
  eng.kick = .8;
  await wait(P.length*180 + 1300);
  await say("Connected. That was the boring part.", 900);
  kill(L); await clearSubs();
}

/* =========================================================
   03 · READ — the inbox becomes a story
   ========================================================= */
const MAIL = PF.mail || [
  ["Sep 2", "MTD", "5660 Collins: contract signed"],
  ["Oct 9", "Fire Marshal", "Fire watch: 2 to 3 floors at a time"],
  ["Nov 6", "Permit", "BC2628687 issued, hallways 2 to PH"],
  ["Nov 20", "You", "Change orders: demo 2-6, 7-11, 12-PH, recon"],
  ["Nov 20", "Management", "Temporary power, floors 4 to 6"],
  ["Nov 23", "You", "80 to 90% of surfaces affected"],
  ["Nov 30", "Residents", "Carpet removal schedule, concerns"],
  ["Dec 4", "MTD", "Coastal will run clearance per containment"],
  ["Dec 7", "Coastal", "Samples taken, floors 2 to 21"],
  ["Dec 8", "You", "Desiccant past due, $35,000"],
  ["Dec 8", "MTD", "AirMD visit cancelled"],
  ["Dec 9", "Coastal", "Report + revised clearance criteria"],
  ["Dec 9", "Pancho", "A few questions"],
  ["Dec 9", "MTD", "Draft subcontract to Coastal"],
];
async function read(){
  chapter("Read");
  await say("I read your inbox. All of 5660. You were cc'd on a lot.", 200);
  const o = ORB(), rowH = 30, x0 = 18, y0 = H*.36;
  const L = add(t => {
    MAIL.forEach(([d, who, subj], i) => {
      const t0 = i*.32, k = prog(t, t0, .5), suck = prog(t, t0 + 1.6, .7);
      if(k <= 0 || suck >= 1) return;
      const yy = y0 + (i % 9)*rowH - Math.floor(i/9)*0, e = out3(suck);
      const x = x0 + (o.x - 20 - x0)*e, y = yy + (o.y - yy)*e, a = k*(1 - e);
      g.globalAlpha = a;
      panel(x, y - 12, W - 36 - (W - 36)*e*.8, 24, who === "You" ? OR : GY, .55, 6);
      text(d, x + 8, y, { size:11, rgb:OR2, weight:500, font:"Inter" });
      text(who, x + 56, y, { size:11.5, rgb:who === "You" ? OR2 : WH, weight:600 });
      if(e < .3) text(subj.length > 34 ? subj.slice(0, 33) + "…" : subj, x + 140, y, { size:11, rgb:"190,198,206", weight:500, font:"Inter" });
      g.globalAlpha = 1;
      if(suck > 0 && suck < 1){ g.fillStyle = `rgba(${OR},.9)`; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
    });
  });
  C({ x:W/2, y:H*.32, value:PF.mailDays || 98, size:30, color:ACC, label:PF.mailLabel || "days of email · Sep 2 → Dec 9", dur:2200 });
  await wait(MAIL.length*320 + 2300);
  eng.kick = 1;
  await out(L);

  /* who's who */
  await say(PF.playersLine || "Six players. One hallway. Let me untangle it.", 200);
  const N = PF.players ? PF.players.map(n => ({ ...n, c:n.c === "main" ? OR : n.c === "ok" ? GR : WH })) : [
    { k:"you", t:"YOU", s:"Servpro", a:-90, c:OR },
    { k:"mtd", t:"MTD", s:"Cristhian · GC", a:-30, c:WH },
    { k:"board", t:"BOARD", s:"Pancho", a:30, c:WH },
    { k:"mgmt", t:"MGMT", s:"Yerlys", a:90, c:WH },
    { k:"coastal", t:"COASTAL", s:"Kim · Lesley", a:150, c:GR },
    { k:"airmd", t:"AirMD", s:"previous assessor", a:210, c:GY },
  ];
  const E = PF.edges || [["you", "mtd"], ["mtd", "board"], ["mtd", "mgmt"], ["board", "mgmt"], ["mtd", "coastal"], ["you", "coastal"], ["mtd", "airmd"]];
  let swap = 0;
  const cx = W/2, cy = H*.50, R = Math.min(W*.34, 150);
  const pos = n => ({ x:cx + Math.cos(n.a*Math.PI/180)*R, y:cy + Math.sin(n.a*Math.PI/180)*R*.95 });
  const by = Object.fromEntries(N.map(n => [n.k, pos(n)]));
  const net = swapped => { const T = [];
    N.forEach(n => { if(swapped && n.k === "airmd") return; const p = by[n.k]; T.push(...ring(p.x, p.y, n.k === "you" ? 9 : 6, n.k === "you" ? 18 : 12)); T.push([p.x, p.y]); });
    E.forEach(([a, b]) => { const dead = a === "airmd" || b === "airmd", live = a === (PF.liveNode || "coastal") || b === (PF.liveNode || "coastal"); if(swapped && dead) return;
      T.push(...along([[by[a].x, by[a].y], [by[b].x, by[b].y]], live && swapped ? 3.5 : 7)); });
    return T; };
  Dust.shape(net(false));
  const L2 = add(t => {
    N.forEach((n, i) => { const k = out3(prog(t, .6 + i*.1, .5)); if(k <= 0) return; const p = by[n.k];
      const isA = n.k === "airmd", a = isA ? 1 - swap*.75 : 1, below = p.y > cy - 10;
      text(n.t, p.x, p.y + (below ? 22 : -28), { size:12.5, rgb:isA ? GY : WH, a:a*k, align:"center" });
      text(n.s, p.x, p.y + (below ? 37 : -14), { size:10.5, rgb:"160,170,180", a:a*k, align:"center", weight:500, font:"Inter" });
    });
  });
  await wait(2000);
  swap = 1; Dust.shape(net(true)); eng.kick = .6;
  await wait(600);
  for(const l of (PF.readLines || ["AirMD is out. Coastal is in.", "And Coastal is pickier."])) await say(l, 650);
  Dust.clearShape(); await out(L2);
}

/* =========================================================
   04 · WHAT CHANGED
   ========================================================= */
const FL = TOWER.floors.map(f => f[0]);
const AIR = { "Piso 5":1893, "Piso 17":867, "Piso 7":840, "Piso 20":787, "Piso 19":173, "Piso 3":120, "Piso 6":107 };
const SURF = { "Piso 4":1, "Piso 7":1, "Piso 17":1 }, PEND = { "Piso 2":1, "Piso 11":1, "Piso 21":1 };
const short = n => n === "PH" ? "PH" : n === "Lobby" ? "L" : n.replace("Piso ", "");
/* draw a floor on its real outline (from the condo model), not a bar */
function drawFloor(name, { rgb = OR, a = .8, w = 1.6, blur = 12, fill = 0, dash = null, prog = 1 } = {}){
  const o = eng.floorOutline(name); if(!o || o.length < 3) return null;
  let x0 = Infinity, x1 = -Infinity, y = 0; for(const [px, py] of o){ x0 = Math.min(x0, px); x1 = Math.max(x1, px); y += py; } y /= o.length;
  const n = Math.max(2, Math.floor(o.length*clamp(prog)));
  if(fill > 0 && prog >= 1){ g.beginPath(); o.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fillStyle = `rgba(${rgb},${fill})`; g.fill(); }
  g.beginPath(); for(let i = 0; i < n; i++){ const [px, py] = o[i]; i ? g.lineTo(px, py) : g.moveTo(px, py); } if(prog >= 1) g.closePath();
  if(dash) g.setLineDash(dash); g.strokeStyle = `rgba(${rgb},${a})`; g.lineWidth = w; g.shadowColor = `rgba(${rgb},${a})`; g.shadowBlur = blur; g.stroke(); g.shadowBlur = 0; g.setLineDash([]);
  return { x0, x1, y };
}
function towerLayer(mode){
  let lit = new Set();
  return add(t => {
    const fs = FL.map(n => [n, eng.floorScreen(n)]).filter(x => x[1]); if(fs.length < 2) return;
    const yTop = fs[fs.length - 1][1].y, yBot = fs[0][1].y, laser = RM ? 1 : clamp(t/2.8), ly = yBot + (yTop - yBot)*laser - 8;
    if(mode === "scan" && laser < 1){ const x0 = Math.min(...fs.map(f => f[1].x0)) - 20, x1 = Math.max(...fs.map(f => f[1].x1)) + 20;
      const gr = g.createLinearGradient(0, ly - 30, 0, ly + 4); gr.addColorStop(0, `rgba(${OR},0)`); gr.addColorStop(1, `rgba(${OR},.14)`); g.fillStyle = gr; g.fillRect(x0, ly - 30, x1 - x0, 34);
      glowLine(x0, ly, x1, ly, OR2, .9, 1.5, 18); }
    for(const [n, f] of fs){
      if(n === "Lobby") continue;
      if(f.y < ly + 2) lit.add(n); if(!lit.has(n)) continue;
      const hot = AIR[n] || SURF[n], pen = PEND[n], ph = n === "PH";
      const r = hot ? drawFloor(n, { rgb:RD, a:.75 + .25*Math.sin(t*4 + f.y*.05), w:2, blur:16, fill:.10 })
        : drawFloor(n, { rgb:ph ? WH : pen ? "255,190,80" : OR, a:ph ? .55 : pen ? .7 : .22, w:1.2, blur:ph || pen ? 8 : 0, dash:ph || pen ? [4, 4] : null });
      if(r && hot && AIR[n] && t > 3) text(short(n), r.x1 + 12, r.y, { size:12, rgb:OR2, a:clamp((t - 3)*2) });
    }
    if(t > 3){ const o = eng.floorOutline("PH"); if(o){ const x1 = Math.max(...o.map(p => p[0])), y = o.reduce((s, p) => s + p[1], 0)/o.length; text("PH · not inspected yet", Math.min(x1 + 12, W - 140), y - 14, { size:11.5, rgb:WH, a:clamp((t - 3)*2)*.85, weight:500, font:"Inter" }); } }
  });
}

/* The green mesh turns orange, lifts off the floor as dust, and that dust becomes the building. */
const MESH_OR = { ...THEME, mesh:"#FF6600" };
async function meshToTower(){
  eng.setTheme(MESH_OR); eng.kick = 1;
  await wait(350);
  eng.tween(k => eng.meshIn = 1 - k, 1300, eng.ease);
  const forming = eng.tower("none", {});
  await wait(250);
  // dust rises from the floor to every floor line of the tower
  const T = [];
  for(const n of FL){ const f = eng.floorScreen(n); if(!f) continue; for(let x = f.x0; x <= f.x1; x += 5) T.push([x, f.y]); }
  if(T.length) Dust.rise(T);
  await forming;
  await wait(500); Dust.release();
}
async function towerToMesh(){
  Dust.release();
  eng.setTheme(THEME);
  await eng.tween(k => eng.meshIn = k, 1100, eng.ease);
}

async function changed(){
  chapter("What changed");
  await meshToTower();
  const T = towerLayer("scan");
  await say("Coastal walked floors 2 to 21 on Dec 7.", 1200);
  await say("Mold on every floor they saw. Seven with bad air.", 1400);
  kill(T); await clearSubs(); await eng.clearScene(); await towerToMesh();

  /* the swab */
  await eng.become("orb", null, 700);
  const S = Array.from({ length:900 }, (_, i) => ({ x:Math.random(), y:Math.random(), d:Math.pow(i/900, .5)*2.2 }));
  const L = add(t => {
    const w = Math.min(280, W*.7), h = 280, x = W/2 - w/2, y = H*.30, open = out3(prog(t, .4, .9))*w*.5;
    for(const s of S){ const k = clamp((t - 1 - s.d)*3); if(k <= 0) continue; g.fillStyle = `rgba(${s.d > 1.6 ? RD : OR},${.8*k})`; g.fillRect(x + s.x*w, y + s.y*h, 1.6, 1.6); }
    g.globalCompositeOperation = "source-over";
    for(const side of [-1, 1]){ const px = side < 0 ? x - open : x + w/2 + open;
      g.fillStyle = "rgba(28,32,36,.94)"; g.fillRect(px, y, w/2, h); g.strokeStyle = `rgba(${OR2},.5)`; g.lineWidth = 1; g.strokeRect(px + .5, y + .5, w/2 - 1, h - 1); }
    g.globalCompositeOperation = "lighter";
    text("FLOOR 7 · BEHIND THE DRYWALL", W/2, y - 16, { size:12, rgb:OR2, align:"center", weight:500 });
  });
  await wait(1000);
  C({ x:W/2, y:H*.30 + 140, value:12717000, size:Math.min(46, W*.11), label:"spores per cm² · one swab" });
  await wait(1500);
  C({ x:W/2, y:H*.30 + 222, value:1000, size:18, color:"#9AA6B2", label:"the limit" });
  await say("One swab. 12.7 million. The limit is 1,000.", 300);
  await say("Not a typo.", 900);
  await out(L);

  /* the bar moved */
  const D = [["5", 1893], ["17", 867], ["7", 840], ["20", 787], ["19", 173, 1], ["3", 120, 1], ["6", 107, 1]];
  const base = H*.66, top = H*.28, max = 2000, val = v => base - (base - top)*v/max;
  let plane = 1000;
  const n = D.length, gap = Math.min(46, (W - 60)/n), x0 = W/2 - gap*(n - 1)/2, cols = [];
  D.forEach(([, v], i) => { const x = x0 + i*gap; for(let y = base; y >= val(v); y -= 3.4) for(let dx = -7; dx <= 7; dx += 3.5) cols.push([x + dx, y]); });
  Dust.shape(cols);
  const L2 = add(t => {
    D.forEach(([fl, v, m], i) => {
      const x = x0 + i*gap, k = out3(prog(t, .4, .9)), y = val(v), fail = (v > plane || (m && t > 4.2)) && k > .98;
      text(fl, x, base + 14, { size:12, align:"center" });
      if(k > .98) text(v.toLocaleString(), x, y - 10, { size:11, rgb:fail ? "255,120,90" : OR2, align:"center", weight:fail ? 700 : 500 });
      if(m && t > 4.2){ g.strokeStyle = `rgba(${OR2},${clamp((t - 4.2)*2)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - 26, 6, 0, 7); g.stroke(); }
    });
    const py = val(plane), xa = 18, xb = W - 18;
    g.fillStyle = `rgba(${GR},.10)`; g.beginPath(); g.moveTo(xa + 20, py - 10); g.lineTo(xb, py - 10); g.lineTo(xb - 20, py + 10); g.lineTo(xa, py + 10); g.fill();
    glowLine(xa, py, xb, py, GR, .9, 1.5, 14);
    text(`air clearance ${Math.round(plane).toLocaleString()} /m³`, xb, py - 20, { size:12, rgb:GR2, align:"right" });
    if(t > 4.2) text("ringed: Chaetomium or Stachybotrys found · limit is 2", W/2, base + 36, { size:11, rgb:OR2, a:clamp((t - 4.2)*2), align:"center", weight:500, font:"Inter" });
  });
  await wait(1300);
  await say("The first report said 1,000.", 200);
  await eng.tween(k => plane = 1000 - 500*ease(k), 1400);
  await say("The revised one says 500.", 500);
  await say("Water-damage molds: two spores and you fail.", 1100);
  Dust.clearShape(); await out(L2);
}

/* =========================================================
   05 · YOUR SCOPE — Xactimate + DocuSketch vs the protocol
   ========================================================= */
async function scope(){
  chapter("Your scope");
  await say("Now your numbers. I opened your Xactimates.", 200);
  const L = add(t => {
    const a = out3(prog(t, 0, .5)), w = (W - 48)/2;
    g.globalAlpha = a;
    panel(16, H*.30, w, 92, OR2, .7); panel(32 + w, H*.30, w, 92, OR2, .7);
    text("MOLD DEMO · 2 → PH", 16 + 12, H*.30 + 16, { size:10.5, rgb:OR2, weight:600 });
    text("3 estimates · Nov 20", 16 + 12, H*.30 + 78, { size:10.5, rgb:"160,170,180", weight:500, font:"Inter" });
    text("RECON · 2 → PH", 32 + w + 12, H*.30 + 16, { size:10.5, rgb:OR2, weight:600 });
    text("drywall + paint", 32 + w + 12, H*.30 + 78, { size:10.5, rgb:"160,170,180", weight:500, font:"Inter" });
    g.globalAlpha = 1;
  });
  const w = (W - 48)/2;
  C({ x:16 + 12, y:H*.30 + 46, value:161514.73, prefix:"$", decimals:2, size:Math.min(24, w*.13), color:"#FF6600", align:"left" });
  C({ x:32 + w + 12, y:H*.30 + 46, value:387041.60, prefix:"$", decimals:2, size:Math.min(24, w*.13), color:"#FF6600", align:"left" });
  await wait(1800);
  C({ x:W/2, y:H*.30 + 140, value:29565, suffix:" SF", size:28, color:"#FFB27A", label:"drywall tear-out in your demo estimates" });
  await say("Drywall, priced floor by floor.", 1200);
  await out(L);

  /* DocuSketch plan, drawn as light */
  await say("Here's your DocuSketch hallway. Same on every floor.", 200);
  const cx = W*.56, cy = H*.47, s = Math.min(W, 420)/420;
  const arm = (ang, len) => [cx + Math.cos(ang)*len*s, cy + Math.sin(ang)*len*s];
  const ARMS = [[-2.1, 170], [2.1, 170], [0, 92]];
  const LAY = ["+ Framing and baseboards", "+ Insulation and studs", "+ Ceiling cavities opened", "+ HVAC cleaned, licensed", "+ 2 ft past visible mold"];
  const spots = Array.from({ length:160 }, () => ({ a:Math.floor(Math.random()*3), u:Math.random(), side:Math.random() < .5 ? -1 : 1 }));
  const walls = extra => { const T = [];
    ARMS.forEach(([ang, len]) => { const nx = -Math.sin(ang)*9*s, ny = Math.cos(ang)*9*s, [ex, ey] = arm(ang, len);
      T.push(...along([[cx + nx, cy + ny], [ex + nx, ey + ny]], 4), ...along([[cx - nx, cy - ny], [ex - nx, ey - ny]], 4)); });
    T.push(...ring(cx, cy, 14*s, 20));
    if(extra) for(const p of spots){ const [ang, len] = ARMS[p.a], al = 20 + p.u*(len - 24);
      T.push([cx + Math.cos(ang)*al*s - Math.sin(ang)*(9 + 3*Math.random())*s*p.side, cy + Math.sin(ang)*al*s + Math.cos(ang)*(9 + 3*Math.random())*s*p.side]); }
    return T; };
  Dust.shape(walls(false));
  setTimeout(() => Dust.shape(walls(true)), RM ? 0 : 1800);
  const L2 = add(t => {
    const dw = out3(prog(t, 0, 1.6));
    text("elevators", ...arm(0, 112), { size:10, rgb:OR2, a:dw, weight:500, font:"Inter" });
    if(t > 2.4) text("80–90% of surfaces · your Nov 23 email", W/2, H*.27, { size:12, rgb:OR2, a:clamp((t - 2.4)*2), align:"center", weight:500, font:"Inter" });
    LAY.forEach((l, i) => { const k = out3(prog(t, 3.6 + i*.55, .5)); if(k <= 0) return; const y = H*.62 + i*26, x = 18 + (1 - k)*-40;
      g.globalAlpha = k; panel(x, y - 11, 210, 22, OR, .6, 11); text(l, x + 10, y, { size:12, rgb:WH, weight:500, font:"Inter" }); g.globalAlpha = 1; });
  });
  await wait(2600);
  await say("You called it on Nov 23. Coastal agrees.", 1400);
  await say("Their protocol goes deeper. Check it line by line.", 1800);
  Dust.clearShape(); await out(L2);
  /* the sketch becomes the building: what Xactimate can't show */
  await say("Xactimate stops at the sketch. I don't.", 200);
  eng.kick = 1;
  if(await Eng3D.open("17", { story:true })){
    await wait(2400);
    await say("Your hallway, the way it's really built.", 900);
    await say("Coastal's sample, pinned where they took it.", 1300);
    Eng3D.stage(1); await say("Their protocol, in order. Containment first.", 700);
    Eng3D.stage(2); await say("Then the carpet comes out.", 1300);
    Eng3D.stage(3);
    { const pct = Math.round(PROJECT.xactWalls[17]/PROJECT.sketch.wallsSF*100); await say(`Your estimate removes ${pct}% of the wall in your own sketch.`, 1300); }
    await say("You told Cristhian 80 to 90% is affected.", 1500);
    Eng3D.stage(4); await say("Plywood, air, clearance. None of it priced yet.", 1700);
  }
  await say("Re-price before you mobilize. Future you says thanks.", 1000);
  Model.close(); await clearSubs(); await wait(700);
}

/* =========================================================
   06 · SCHEDULE — three floors at a time
   ========================================================= */
const WAVES = PROJECT.waves.map(w => w.map(f => f === "PH" ? "PH" : "Piso " + f));
async function schedule(){
  chapter("Schedule");
  await meshToTower();
  await say("The Fire Marshal says three floors at a time.", 300);
  await say("I don't argue with fire.", 700);
  let wave = -1; const started = [];
  const RULES = PROJECT.rules;
  const L = add(t => {
    RULES.forEach((r, i) => { const k = out3(prog(t, i*.4, .5)); g.globalAlpha = k; panel(14, H*.70 + i*30 - 11, Math.min(W - 28, 300), 22, GR, .55, 11); text(r, 24, H*.70 + i*30, { size:11.5, rgb:GR2, weight:500, font:"Inter" }); g.globalAlpha = 1; });
    WAVES.forEach((fl, i) => {
      if(i > wave) return;
      const active = i === wave, doneW = i < wave, t0 = started[i] || 0; let mid = null;
      fl.forEach((n, j) => {
        const p = RM ? 1 : clamp((t - t0 - j*.22)/.55);
        const r = active ? drawFloor(n, { rgb:OR, a:.95, w:2.6, blur:22, fill:p >= 1 ? .16 + .08*Math.sin(t*5) : 0, prog:p })
                         : drawFloor(n, { rgb:GR, a:.7, w:1.6, blur:8, fill:.08 });
        if(r){ if(j === Math.floor(fl.length/2)) mid = r; if(doneW) text("✓", r.x1 + 12, r.y, { size:12, rgb:GR2 }); }
      });
      if(active && mid){ const k = clamp((t - t0)*2); text(`CREW 1 · STEP ${i + 1}`, mid.x0 - 14, mid.y - 7, { size:13, rgb:OR2, align:"right", a:k });
        text(fl.map(short).join(" · "), mid.x0 - 14, mid.y + 9, { size:10.5, rgb:"190,198,206", align:"right", a:k, weight:500, font:"Inter" }); }
    });
  });
  await wait(1200);
  for(let i = 0; i < WAVES.length; i++){ wave = i; started[i] = (performance.now() - L.t0)/1000; eng.kick = .3; await wait(i === 0 ? 1700 : 1150); }
  wave = WAVES.length;
  await say("Crew 1 starts on 2, 3 and 4, then climbs to the Penthouse.", 900);
  await say("Crew 2 cleans the four priority hallways: 5, 7, 17 and 20.", 900);
  await say("Cristhian took it to the Board on December 10. It's a proposal.", 900);
  await out(L); await eng.clearScene(); await towerToMesh();
}

/* =========================================================
   07 · MONEY
   ========================================================= */
async function money(){
  chapter("Money");
  await eng.become("orb", null, 600);
  let dupe = 0;
  const L = add(t => {
    const xa = 30, xb = W - 30, y2 = H*.40, gate = W*.62, pul = .5 + .5*Math.sin(t*5);
    glowLine(xa, y2, gate, y2, OR, .35, 6, 8); g.setLineDash([4, 6]); glowLine(gate, y2, xb, y2, OR, .2, 2, 0); g.setLineDash([]);
    for(let i = 0; i < 40; i++){ const k = ((t*.6 + i*.025) % 1), x = xa + (gate - 10 - xa)*k; g.fillStyle = `rgba(${OR},.9)`; g.fillRect(x, y2 - 1.5, 3, 3); }
    for(let i = -2; i <= 2; i++) glowLine(gate + i*5, y2 - 22, gate + i*5, y2 + 22, OR, .5 + .5*pul, 2, 14);
    text("CONDO", xa, y2 - 18, { size:12, weight:500 }); text("YOU", xb, y2 - 18, { size:12, align:"right", weight:500 });
    text("desiccant rental · past due", gate, y2 - 34, { size:11, rgb:OR2, align:"center", weight:500, font:"Inter" });
    if(t > 2.2){ const a = clamp((t - 2.2)*2); g.globalAlpha = a; panel(18, H*.585, W - 36, 44, GR, .6);
      text("Pancho, Dec 8: cover it from the mold contingency", 30, H*.585 + 14, { size:11.5, rgb:GR2, weight:500, font:"Inter" });
      text("in the pay application?  ·  Pay App #5 is at the notary", 30, H*.585 + 30, { size:11.5, rgb:GR2, weight:500, font:"Inter" }); g.globalAlpha = 1; }
    if(dupe > 0){ const k = out3(dupe), yy = H*.72, w = 128, h = 46;
      for(const [side, lab, sub] of [[-1, "Inv 4960639", "Oct 24 · $17,500"], [1, "MTD bill line", "30 days · $17,500"]]){
        const x = W/2 + side*(W*.4)*(1 - k) - w/2 + side*(w/2 + 6)*k;
        panel(x, yy - h/2, w, h, OR2, .8, 8); text(lab, x + 10, yy - 8, { size:12 }); text(sub, x + 10, yy + 10, { size:11, rgb:"170,180,190", weight:500, font:"Inter" }); }
      if(k > .95){ const r = 80 + (t*60 % 30); g.strokeStyle = `rgba(${RD},${.9 - (t*60 % 30)/40})`; g.lineWidth = 2; g.beginPath(); g.ellipse(W/2, yy, r*1.2, r*.45, 0, 0, 7); g.stroke();
        text("Month 1, billed twice?", W/2, yy + 46, { size:14, rgb:"255,140,120", align:"center" }); }
    }
  });
  C({ x:W*.5, y:H*.40 + 70, value:35000, prefix:"$", size:34, label:"two invoices · stuck" });
  await say("$35,000 for the desiccant. Past due.", 600);
  await say("Pancho asked the right question. Let's answer it.", 600);
  await eng.tween(k => dupe = k, 900);
  await say("But check month one first. It looks billed twice.", 1200);
  await out(L);
  await say("One more thing. MTD proposed a guaranteed maximum price.", 500);
  C({ x:W*.5, y:H*.44, value:289801.60, prefix:"$", decimals:2, size:30, label:"reconstruction · presented to the Board, Dec 10" });
  await say("Fixed unit prices. Verified quantities. It can only go down.", 900);
  await say("Your Nov 20 estimate says $387,041.60. Worth one call.", 1200);
  clearCounters(); await clearSubs();
}

/* =========================================================
   08 · NEXT — loose ends and the reply
   ========================================================= */
async function next(){
  chapter("Next");
  await say("Five loose ends. I'll chase them. Politely. Repeatedly.", 200);
  const ITEMS = [
    ["Coastal back for PH + 9 locked rooms", "they offered tomorrow", OR],
    ["3 lab results pending", "about a week", "255,190,80"],
    ["Re-price to Coastal's protocol", "you · before mobilizing", RD],
    ["Gym: Genset done?", "then request inspection", OR],
    ["Unit 17D", "inspect when residents return", GY],
  ];
  const L = add(t => {
    ITEMS.forEach(([a, b, c], i) => { const k = out3(prog(t, .2 + i*.35, .5)); if(k <= 0) return; const y = H*.30 + i*54, x = 18 + (1 - k)*30;
      g.globalAlpha = k; panel(x, y, W - 36, 44, c, .6);
      g.fillStyle = `rgba(${c},1)`; g.shadowColor = `rgba(${c},1)`; g.shadowBlur = 10 + 6*Math.sin(t*4 + i); g.beginPath(); g.arc(x + 16, y + 22, 4, 0, 7); g.fill(); g.shadowBlur = 0;
      text(a, x + 30, y + 15, { size:13 }); text(b, x + 30, y + 31, { size:11, rgb:"160,170,180", weight:500, font:"Inter" }); g.globalAlpha = 1; });
  });
  await wait(2600);
  await say("And Cristhian wants a plan. I drafted your reply.", 300);
  kill(L); await clearSubs();

  const c = document.createElement("div"); c.className = "draftcard";
  const to = document.createElement("p"); to.className = "to"; to.textContent = "To: Cristhian Salcedo · Re: Coastal report";
  const b = document.createElement("p"); b.className = "body";
  b.textContent = "Hi Cristhian, I went through Coastal's revised report. Before we mobilize I'll send a revised price for the protocol scope: framing, insulation, ceiling cavities and HVAC. Proposed sequence: Crew 1 on floors 2, 3 and 4, then up toward the Penthouse; Crew 2 on the priority hallways; Coastal clearing each containment. Can we meet this week? Ismel";
  c.append(to, b); ui.append(c);
  { const r = c.getBoundingClientRect(), sr = root.getBoundingClientRect(), x = r.left - sr.left, y = r.top - sr.top;
    Dust.shape(along([[x, y], [x + r.width, y], [x + r.width, y + r.height], [x, y + r.height], [x, y]], 3.5));
    c.style.opacity = 0; await wait(RM ? 0 : 700); setTimeout(() => Dust.clearShape(), 900); }
  c.animate([{ opacity:0, transform:"translate(-50%,16px)" }, { opacity:1, transform:"translate(-50%,0)" }], { duration:450, fill:"forwards" });
  await wait(900);
  await eng.confirmButton({ text:"Approve reply", status:"Checking it's you", done:"Approved", secondary:"", onTap:() => eng.sleep(900) });
  if(store.approvals.some(x => x.id === "APP-01")){ store.approvals = store.approvals.filter(x => x.id !== "APP-01"); logIt("Approved: Reply: plan before mobilizing", "To Cristhian Salcedo · MTD"); persist(); badge(); }
  await c.animate([{ opacity:1, transform:"translate(-50%,0) scale(1)" }, { opacity:1, transform:"translate(-50%,0) scale(.35,.2)", offset:.45 }, { opacity:0, transform:"translate(40vw,-40vh) scale(.1) rotate(-20deg)" }],
    { duration:RM ? 0 : 1100, easing:"cubic-bezier(.5,0,.3,1)", fill:"forwards" }).finished;
  c.remove(); await clearSubs();
  await say("Nothing leaves without your yes.", 800);
  await clearSubs();
}


/* =========================================================
   APP SHELL — dock under the thumb, menu from the Servpro ops app, settings
   ========================================================= */
const IC = {
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-9h6v9"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  settings:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l-1.8 1.8a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6H9a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-1.8-1.8a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1V10a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l1.8-1.8a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 9 4h6a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l1.8 1.8a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1v4a1.7 1.7 0 0 0-1.6 1Z"/>',
  layers:'<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  sparkle:'<path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z"/>',
  plug:'<path d="M7 2v6m10-6v6M5 8h14v3a7 7 0 0 1-14 0V8Zm7 10v4"/>',
  activity:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  dollar:'<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  replay:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  file:'<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7M8 14h8M8 18h6"/>',
  cube:'<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
};
const svg = (k, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

const dock = document.createElement("nav"); dock.className = "dock"; dock.setAttribute("aria-label", "ÓNIX");
dock.innerHTML = `<button type="button" class="dk" data-k="menu" aria-label="Menu"><i class="badge">1</i></button>
<button type="button" class="dk home" data-k="home" aria-label="Home"></button>
<button type="button" class="dk" data-k="settings" aria-label="Settings"></button>`;
root.append(dock);
/* the dock is drawn with dots: ⋮ menu, a tiny orb for home, ⋯ settings */
const MINI = Array.from({ length:54 }, (_, i) => { const y = 1 - (i/53)*2, r = Math.sqrt(1 - y*y), th = i*2.39996; return [Math.cos(th)*r, y, Math.sin(th)*r]; });
const dcv = document.createElement("canvas"); dcv.className = "dockcv"; dcv.setAttribute("aria-hidden", "true"); dock.prepend(dcv);
const dg = dcv.getContext("2d");
function drawDock(t){
  if(!dock.classList.contains("on")) return;
  const dr = dock.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  if(dcv.width !== Math.round(dr.width*d) || dcv.height !== Math.round(dr.height*d)){ dcv.width = Math.round(dr.width*d); dcv.height = Math.round(dr.height*d); }
  dg.setTransform(d, 0, 0, d, 0, 0); dg.clearRect(0, 0, dr.width, dr.height); dg.globalCompositeOperation = "lighter";
  dock.querySelectorAll(".dk").forEach(b => {
    const r = b.getBoundingClientRect(), x = r.left - dr.left + r.width/2, y = r.top - dr.top + r.height/2, k = b.dataset.k, hint = b.classList.contains("hint"), dim = b.disabled ? .45 : 1;
    if(k === "home"){
      const R = 14 + (hint ? 2*Math.sin(t*6) : .6*Math.sin(t*1.4)), a = t*.6;
      for(const [px, py, pz] of MINI){ const X = px*Math.cos(a) - pz*Math.sin(a), Z = px*Math.sin(a) + pz*Math.cos(a), f = .55 + .45*(Z + 1)/2;
        dg.fillStyle = `rgba(${OR},${f*dim})`; const s = 1.2 + f; dg.fillRect(x + X*R - s/2, y + py*R - s/2, s, s); }
    } else {
      for(let i = -1; i <= 1; i++){ const wob = Math.sin(t*2 + i*1.3)*.8, dx = k === "settings" ? i*8 : wob*.6, dy = k === "menu" ? i*8 : wob*.6;
        dg.fillStyle = `rgba(${OR},${.95*dim})`; dg.beginPath(); dg.arc(x + dx, y + dy, 2.6, 0, 7); dg.fill();
        for(let j = 0; j < 5; j++){ const an = t*1.2 + j*1.256 + i, rr2 = 5 + Math.sin(t*2 + j)*1.2; dg.fillStyle = `rgba(${OR},${.25*dim})`; dg.fillRect(x + dx + Math.cos(an)*rr2 - .6, y + dy + Math.sin(an)*rr2 - .6, 1.2, 1.2); } }
    }
    if(hint){ const ph = (t*1.2) % 1, R = 18 + ph*14; dg.fillStyle = `rgba(${OR},${.8*(1 - ph)})`; for(let j = 0; j < 24; j++){ const an = j/24*6.283; dg.fillRect(x + Math.cos(an)*R - .8, y + Math.sin(an)*R - .8, 1.6, 1.6); } }
  });
}

const scrim = document.createElement("div"); scrim.className = "scrim"; root.append(scrim);
function sheet(title, sub){
  const el = document.createElement("section"); el.className = "sheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", title);
  el.innerHTML = `<div class="grab" aria-hidden="true"></div><header><div><p class="eyebrow">${sub}</p><h2>${title}</h2></div><button type="button" class="close" aria-label="Close">${svg("x", 20)}</button></header><div class="body"></div>`;
  el.querySelector(".close").addEventListener("click", closeSheets);
  root.append(el); return el;
}
let openEl = null;
function openSheet(el){ closeSheets(); openEl = el; root.classList.add("sheet-on"); el.classList.add("on"); scrim.classList.add("on"); el.querySelector(".close").focus({ preventScroll:true }); }
function closeSheets(){ if(!openEl) return; openEl.classList.remove("on"); scrim.classList.remove("on"); root.classList.remove("sheet-on"); openEl = null; }
scrim.addEventListener("click", closeSheets);
addEventListener("keydown", e => { if(e.key === "Escape") closeSheets(); });

/* the menu: same sections as the Servpro ops app, filled with 5660 */

/* =========================================================
   PAGES — the Servpro operations app, inside ÓNIX, with the real 5660 job
   ========================================================= */
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const KEY = PF.key || "onix_ismel_v4";
const SEED = {
  approvals:PF.approvals || [
    { id:"APP-01", job:"J-01", to:"Cristhian Salcedo · MTD", title:"Reply: plan before mobilizing", type:"Email reply",
      body:"Hi Cristhian, I went through Coastal's revised report. Before we mobilize I'll send a revised price for the protocol scope: framing, insulation, ceiling cavities and HVAC. Proposed sequence: Crew 1 on floors 2, 3 and 4, then up toward the Penthouse; Crew 2 on the priority hallways; Coastal clearing each containment. Can we meet this week? Ismel" },
    { id:"APP-02", job:"J-03", to:"Kim Dunn · Coastal IEC", title:"Coordinate the PH revisit", type:"Email reply",
      body:"Hi Kim, when you come back for the Penthouse and the locked meter rooms, could we also walk floors 4 to 6 together? I'd like to plan the first containments with your clearance process in mind. Thank you, Ismel" },
  ],
  log:[], settings:{ alerts:true, drafts:true, auto:false }, connected:[], pk:{}, sent:{}
};
let store; try { store = JSON.parse(localStorage.getItem(KEY)) || null; } catch { store = null; }
if(!store || !store.approvals) store = JSON.parse(JSON.stringify(SEED));
store.pk = store.pk || {}; store.sent = store.sent || {};
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
const logIt = (title, note) => { store.log.unshift({ title, note, when:new Date().toLocaleTimeString("en-US", { hour:"numeric", minute:"2-digit" }) }); store.log = store.log.slice(0, 40); persist(); };

const JOBS = PF.jobs ? PF.jobs.map(j => ({ ...j, show:j.showKey ? () => DW[j.showKey]() : undefined })) : [
  { id:"J-01", floor:"7", pr:"high", title:"Re-price to Coastal's protocol", where:"5660 Collins · hallways 2 → PH", src:"Coastal report · Dec 9",
    detail:"Coastal's revised protocol asks for framing and baseboards, insulation and studs, ceiling cavities, licensed HVAC cleaning and 2 ft past visible mold. Your Nov 20 estimates priced drywall tear-out: $161,514.73 demo and $387,041.60 recon. On Dec 10 MTD presented reconstruction to the Board at $289,801.60 under a guaranteed maximum price: fixed unit prices, verified quantities, never above the cap.", show:() => scope() },
  { id:"J-02", pr:"high", title:"Desiccant: $35,000 past due", where:"Two invoices · condo", src:"Your email · Dec 8",
    detail:"You asked Pancho for help on two invoices. Pancho asked MTD if the mold contingency can cover it through the pay application. Pay App #5 is at the notary. Check first: month 1 looks billed twice (Inv 4960639, Oct 24, and MTD's 30-day line, both $17,500).", show:() => money() },
  { id:"J-03", floor:"17", pr:"med", title:"Coastal back for PH + 9 locked rooms", where:"PH · meter rooms 3, 4, 6, 8, 9, 10, 15, 17, 18", src:"Lesley · Dec 9",
    detail:"Coastal left out the Penthouse and couldn't open 9 meter rooms or closets. Lesley offered to come back tomorrow. You coordinate clearances with Kim.", draft:"APP-02" },
  { id:"J-04", floor:"21", pr:"med", title:"3 lab results pending", where:"Floors 2, 11 and 21", src:"Coastal report",
    detail:"Surface samples from the 21st floor, the 11th floor sub-flooring and the 2nd floor are still at the lab. The report says about a week.", show:() => changed() },
  { id:"J-05", pr:"med", title:"Gym: did Genset finish?", where:"Gym · fire alarm", src:"Pancho · Dec 9",
    detail:"Pancho asked if Genset completed their work in the gym so Servpro can request the inspection." },
  { id:"J-06", pr:"low", title:"Unit 17D", where:"Floor 17", src:"Pancho · Dec 9",
    detail:"Inspect when the residents are back in the building." },
];
const pageEl = document.createElement("div"); pageEl.className = "page"; pageEl.setAttribute("role", "region"); pageEl.setAttribute("aria-live", "polite"); root.append(pageEl);
let pageNow = null;
const hdr = (eyebrow, title, sub) => `<header class="ph"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</header>`;
const tag = p => `<span class="tag ${p}">${p === "high" ? "High" : p === "med" ? "Medium" : "Low"}</span>`;
const hour = new Date().getHours(), hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
const PAGES = {
  overview:() => `${hdr("Operations", `${hello}, ${NAME}`, "Everything on the 5660 job, read and sorted.")}
    <div class="stats">
      <div class="stat"><b>${JOBS.length}</b><span>Open items</span></div>
      <div class="stat hot"><b>${JOBS.filter(j => j.pr === "high").length}</b><span>Need you first</span></div>
      <div class="stat"><b>${store.approvals.length}</b><span>Waiting for your yes</span></div>
      <div class="stat"><b>${(store.connected || []).length}</b><span>Apps connected</span></div>
    </div>
    <h2>First things</h2>${JOBS.filter(j => j.pr === "high").map(jobRow).join("")}
    <button type="button" class="cta" data-go="assistant">Ask ÓNIX</button>`,
  jobs:() => `${hdr("Jobs", "5660 Collins Ave", PF.jobsSub || "Hallway remediation · floors 2 to PH")}${JOBS.map(jobRow).join("")}`,
  plans:() => Plans.page(),
  model3d:() => `${hdr("3D model", "Garage dewatering", "Storm drains, pump stations and the treatment train. Drag to look around.")}<iframe class="m3f" title="Dewatering 3D model" src="./stormwater.html?lang=en"></iframe>`,
  projects:() => `${hdr("Projects", "Your projects", "Each project is its own space, with its own actions.")}${PROJECTS.map(([n, s2, b2], i) => `<button type="button" class="job ${i === 0 ? "cur" : ""}" data-proj="${i}"><span class="rt"><b>${esc(n)}</b><small>${esc(s2)} · ${esc(b2)}</small></span><span class="chev" aria-hidden="true">›</span></button>`).join("")}`,
  permits:() => `${hdr("Permits", "What the City and County say", PF.permitSub || "Hallway permits at 5660 Collins.")}${PERMITS.map(([n, ti, st, kd, src]) => `<article class="card"><p class="meta">${esc(src)}</p><h3>${esc(n)} · ${esc(ti)}</h3><p class="body"><span class="tag ${kd === "ok" ? "low" : kd === "warn" ? "high" : "med"}">${esc(st)}</span></p></article>`).join("")}<p class="note">Statuses come from City and County records and emails, on the dates shown. I flag any change.</p>`,
  approvals:() => `${hdr("Approvals", "Nothing goes out without you", store.approvals.length ? `${store.approvals.length} waiting` : "All clear. Suspicious, but nice.")}
    ${store.approvals.map(a => `<article class="card"><p class="meta">${esc(a.type)} · to ${esc(a.to)}</p><h3>${esc(a.title)}</h3><p class="body">${esc(a.body)}</p>
      <div class="acts"><button type="button" class="ghost" data-rej="${a.id}">Not now</button><button type="button" class="go" data-ok="${a.id}">Approve</button></div></article>`).join("")}`,
  assistant:() => `${hdr("Assistant", "Ask ÓNIX", "About the 5660 job. I'll keep it short.")}
    <div class="chat" id="chat">${chat.map(m => `<p class="msg ${m.me ? "me" : ""}">${esc(m.t)}</p>`).join("")}</div>
    <div class="chips">${(PF.chips || ["What changed?", "Where's my money?", "What's the schedule?", "What do I do first?"]).map(q => `<button type="button" class="chipq" data-q="${q}">${q}</button>`).join("")}</div>
    <form class="ask" id="ask"><label class="sr" for="askq">Ask ÓNIX</label><input id="askq" autocomplete="off" placeholder="Ask about 5660…"><button type="submit">Send</button></form>`,
  integrations:() => `${hdr("Integrations", "Your apps", "What ÓNIX reads. Writing always waits for your approval.")}
    ${TOOLS.map(t => { const on = (store.connected || []).includes(t); return `<div class="intg"><span class="dotlogo">${esc(t[0])}</span><span class="rt"><b>${esc(t)}</b><small>${on ? "Reads: " + esc(CONNECTORS[t].reads) : "Not connected"}</small></span><button type="button" class="${on ? "ghost" : "go"} small" data-conn="${esc(t)}">${on ? "Disconnect" : "Connect"}</button></div>`; }).join("")}`,
  workflow:() => `${hdr("Workflow Lab", "Coastal's protocol, in order", "Nine stages per containment. Two crews, proposed.")}
    <ol class="stg">${PROJECT.stages.map((g, i) => `<li><span class="sn">${i + 1}</span><span class="rt"><b>${esc(g.t)}</b><small>${esc(g.d)}</small></span><span class="tag ${g.priced === "yes" ? "low" : g.priced === "no" ? "high" : "med"}">${g.priced === "yes" ? "Priced" : g.priced === "no" ? "Not priced" : esc(g.priced[0].toUpperCase() + g.priced.slice(1))}</span></li>`).join("")}</ol>
    <button type="button" class="cta" data-m3="17">See the stages in 3D</button>
    <h2>Crew 1 · sequence</h2>
    ${PROJECT.rules.map(r => `<p class="note" style="margin:0 0 4px">· ${esc(r)}</p>`).join("")}
    ${WAVES.map((w, i) => `<div class="wave"><span class="wn">Step ${i + 1}</span><span class="wf">${w.map(short).join(" · ")}</span></div>`).join("")}
    <div class="wave"><span class="wn">Crew 2</span><span class="wf">${PROJECT.crew2.join(" · ")}</span></div>
    <p class="note">Proposed to the Board on Dec 10. Crew 2 does priority micro-cleaning and HEPA filtration; Coastal re-tests after. No dates until the Board approves.</p>
    <button type="button" class="cta" data-play="schedule">Watch the sequence on the building</button>`,
  packages:() => `${hdr("Packages", "What goes to Cristhian", "Each one leaves complete, or with a note saying what's missing.")}
    ${PROJECT.packages.map(p => { const st = store.pk[p.id] || (store.pk[p.id] = p.items.map(x => x[1])), n = st.filter(Boolean).length, sent = store.sent[p.id];
      return `<article class="card pk"><p class="meta">Package ${p.id} · ${esc(p.when)}</p><h3>${esc(p.t)}</h3>
        ${p.items.map(([t], i) => `<button type="button" class="ck" role="checkbox" aria-checked="${!!st[i]}" data-pk="${p.id}" data-i="${i}"><i></i><span>${esc(t)}</span></button>`).join("")}
        <div class="acts">${p.id === "A" ? `<button type="button" class="ghost" data-go="report">Open the PDF</button>` : ""}<button type="button" class="${sent ? "ghost" : "go"}" data-send="${p.id}" ${sent ? "disabled" : ""}>${sent ? "Sent · waiting on Cristhian" : n === p.items.length ? "Send for approval" : `Send with ${p.items.length - n} missing`}</button></div></article>`; }).join("")}`,
  report:() => Report.page(),
  activity:() => `${hdr("Activity", "What happened", "Your actions here, plus the emails I read.")}
    ${store.log.map(l => `<div class="logr"><b>${esc(l.title)}</b><small>${esc(l.note)} · ${esc(l.when)}</small></div>`).join("")}
    <h2>From your inbox</h2>${MAIL.slice().reverse().map(([d, who, subj]) => `<div class="logr"><b>${esc(subj)}</b><small>${esc(who)} · ${esc(d)}</small></div>`).join("")}`,
};
function jobRow(j){ return `<button type="button" class="job" data-job="${j.id}"><span class="rt"><b>${esc(j.title)}</b><small>${esc(j.where)} · ${esc(j.src)}</small></span>${tag(j.pr)}</button>`; }
const chat = [{ t:`Hi ${NAME}. Ask me anything about 5660. I read the emails so you don't have to.` }];
function answer(q){ const l = q.toLowerCase();
  if(PF.answers){ for(const [rx, t] of PF.answers) if(new RegExp(rx).test(l)) return t; return PF.answerElse; }
  if(/money|pay|invoice|desiccant|\$/.test(l)) return "$35,000 for the desiccant, two invoices, past due. Pancho asked MTD to run it through the mold contingency in the pay app. Before that: month 1 looks billed twice. Worth one look.";
  if(/schedule|floor|wave|when/.test(l)) return "Two crews, proposed to the Board on Dec 10. Crew 1: floors 2, 3 and 4, then up to the Penthouse, three floors at a time. Crew 2: micro-cleaning on 5 South, 7 West, 17 North and 20 West. No dates until the Board approves.";
  if(/change|coastal|airmd|report/.test(l)) return "AirMD is out, Coastal is in. Clearance went from 1,000 to 500 spores/m³, and Chaetomium or Stachybotrys fail at 2. Floor 7 swab: 12.7 million. Not a typo.";
  if(/first|priorit|do/.test(l)) return "One: re-price to Coastal's protocol before you mobilize. Two: the $35,000. Three: approve your reply to Cristhian. I already wrote it, you're welcome.";
  if(/estimate|xact|price|docusketch/.test(l)) return "Your Nov 20 estimates: $161,514.73 demo and $387,041.60 recon. Coastal also wants framing, insulation, ceiling cavities, HVAC and 2 ft past visible mold. MTD presented reconstruction to the Board at $289,801.60 under a guaranteed maximum price.";
  return "I only know what's in your 5660 emails and estimates so far. Ask me about the report, the money, the schedule or what to do first."; }
function openPage(k){
  setTimeout(syncOrbit, 0);
  closeSheets(); if(Model.on) Model.close(); pageNow = k; pageEl.innerHTML = PAGES[k](); pageEl.classList.add("on"); root.classList.add("page-on"); pageEl.scrollTop = 0;
  rail.classList.add("idle"); chip.style.opacity = 0; eng.clearSubs();
  const h = pageEl.querySelector("h1"); if(h){ h.tabIndex = -1; h.focus({ preventScroll:true }); }
  if(k === "report") Report.after();
  if(k === "plans") Plans.after();
}
function closePage(){ setTimeout(syncOrbit, 0); pageNow = null; pageEl.classList.remove("on"); root.classList.remove("page-on"); }
function toast(t){ const el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.textContent = t; root.append(el); setTimeout(() => el.remove(), 2600); }
pageEl.addEventListener("click", e => {
  const t = e.target.closest("button"); if(!t) return;
  if(t.dataset.go) openPage(t.dataset.go);
  if(t.dataset.play){ const f = { schedule }[t.dataset.play]; closePage(); play(f); }
  if(t.dataset.job){ const j = JOBS.find(x => x.id === t.dataset.job); jobSheet(j); }
  if(t.dataset.ok || t.dataset.rej){ const id = t.dataset.ok || t.dataset.rej, a = store.approvals.find(x => x.id === id); if(!a) return;
    store.approvals = store.approvals.filter(x => x.id !== id);
    if(t.dataset.ok){ logIt(`Approved: ${a.title}`, `To ${a.to}`); toast("Approved. In your ÓNIX, this is when it goes out."); }
    else { logIt(`Held: ${a.title}`, "Not sent"); toast("Held. I'll remind you later."); }
    persist(); badge(); openPage("approvals"); }
  if(t.dataset.conn){ const n = t.dataset.conn, c = store.connected || (store.connected = []); const i = c.indexOf(n); i >= 0 ? c.splice(i, 1) : c.push(n);
    logIt(i >= 0 ? `Disconnected ${n}` : `Connected ${n}`, "Read only"); persist(); openPage("integrations"); syncConn(); }
  if(t.dataset.q) ask(t.dataset.q);
  if(t.dataset.m3) openModel(t.dataset.m3);
  if(t.dataset.pk){ const st = store.pk[t.dataset.pk]; st[+t.dataset.i] = !st[+t.dataset.i]; persist(); const y = pageEl.scrollTop; openPage("packages"); pageEl.scrollTop = y; }
  if(t.dataset.send){ const p = PROJECT.packages.find(x => x.id === t.dataset.send), miss = p.items.filter((_, i) => !store.pk[p.id][i]).length;
    CONNECTORS.Outlook.send({ package:p.id }).then(() => { store.sent[p.id] = true; logIt(`Sent package ${p.id}: ${p.t}`, miss ? `${miss} item${miss > 1 ? "s" : ""} missing, noted` : "Complete"); persist(); toast("Sent to Cristhian. I'll watch for his answer."); const y = pageEl.scrollTop; openPage("packages"); pageEl.scrollTop = y; }); }
  if(t.dataset.pdf) Report.download(t);
  if(t.dataset.sheet || t.dataset.pset || t.dataset.pz) Plans.click(t);
  if(t.dataset.proj !== undefined){ +t.dataset.proj === 0 ? openPage("overview") : toast("Sample project. Connect it and it gets its own space."); }
});
pageEl.addEventListener("submit", e => { if(e.target.id !== "ask") return; e.preventDefault(); const i = pageEl.querySelector("#askq"); const q = i.value.trim(); if(q){ i.value = ""; ask(q); } });
function ask(q){ chat.push({ t:q, me:true }); chat.push({ t:answer(q) }); openPage("assistant"); const c = pageEl.querySelector("#chat"); if(c) c.lastElementChild?.scrollIntoView({ block:"end" }); }
const jobEl = sheet("", "Job");
function jobSheet(j){
  jobEl.querySelector("h2").textContent = j.title; jobEl.setAttribute("aria-label", j.title);
  jobEl.querySelector(".body").innerHTML = `<p class="intro">${esc(j.detail)}</p><div class="set"><span>Where</span><b>${esc(j.where)}</b></div><div class="set"><span>Source</span><b>${esc(j.src)}</b></div>
    <div class="acts">${j.floor ? `<button type="button" class="ghost" data-m3="1">See it in 3D</button>` : ""}${j.show ? `<button type="button" class="ghost" data-show="1">Show me</button>` : ""}${j.draft && store.approvals.some(a => a.id === j.draft) ? `<button type="button" class="go" data-draft="1">See the draft</button>` : ""}</div>`;
  const sh = jobEl.querySelector("[data-show]"); if(sh) sh.onclick = () => { closePage(); play(j.show); };
  const m3 = jobEl.querySelector("[data-m3]"); if(m3) m3.onclick = () => openModel(j.floor);
  const dr = jobEl.querySelector("[data-draft]"); if(dr) dr.onclick = () => openPage("approvals");
  openSheet(jobEl);
}
function badge(){ const n = store.approvals.length; dock.querySelectorAll(".badge").forEach(b => { b.textContent = n; b.hidden = !n; }); const m = menuEl.querySelector(".badge.in"); if(m){ m.textContent = n; m.hidden = !n; } }
function syncConn(){ const c = document.querySelector(".sheet .conn"); if(c) c.textContent = (store.connected || []).join(", ") || "—"; }

const MENU = PF.menu || [
  ["Projects",     "layers",   "5660 Collins and three more",          "projects"],
  ["Overview",     "home",     "What needs you today",                 "overview"],
  ["Permits",      "file",     "City and County · 5 tracked",          "permits"],
  ["Jobs",         "layers",   "5660 Collins · 6 open items",          "jobs"],
  ["3D Model",     "cube",     "The building, then each hallway",      "model"],
  ["Approvals",    "check",    "Drafts waiting for your yes",          "approvals", "n"],
  ["Assistant",    "sparkle",  "Ask ÓNIX about the job",               "assistant"],
  ["Integrations", "plug",     "Your apps · read only",                "integrations"],
  ["Packages",     "file",     "What you send Cristhian to approve",   "packages"],
  ["Workflow Lab", "activity", "9 protocol stages · two crews",    "workflow"],
  ["Activity",     "clock",    "What happened, and what I read",       "activity"],
];
const menuEl = sheet("Your operation", "Menu");
menuEl.querySelector(".body").innerHTML = `<p class="intro">Everything on this job, one thumb away.</p>` +
  MENU.map(([t, ic, d, , b], i) => `<button type="button" class="row" data-i="${i}"><span class="ri">${svg(ic, 20)}</span><span class="rt"><b>${t}</b><small>${d}</small></span>${b ? `<i class="badge in">${store.approvals.length}</i>` : ""}<span class="chev" aria-hidden="true">›</span></button>`).join("");
menuEl.querySelectorAll(".row").forEach(b => b.addEventListener("click", () => { const k = MENU[+b.dataset.i][3]; k === "model" ? openModel() : openPage(k); }));
function openModel(f){ if(running) return; setTimeout(syncOrbit, 60); closePage(); closeSheets(); clearSubs(); f ? Model.open(f) : Model.building(); }

/* settings: name, colors, voice, approvals */
const THEMES = [
  [PF.themeName || "Servpro", THEME],
  ["Ocean",   { orb:"#93D0F0", mesh:"#93D0F0", accent:"#C9A35C", glow:"#24548A" }],
  ["Cyan",    { orb:"#3FE0F0", mesh:"#2BB8D6", accent:"#9FF3FF", glow:"#0E3A44" }],
  ["Ember",   { orb:"#FF5A3C", mesh:"#FF9A3C", accent:"#FFD2A6", glow:"#3A1408" }],
];
const setEl = sheet("Settings", "ÓNIX for " + NAME);
setEl.querySelector(".body").innerHTML = `
  <div class="set"><span>Call me</span><b>${NAME}</b></div>
  <p class="label">Colors</p>
  <div class="swatches" role="radiogroup" aria-label="Colors">${THEMES.map(([n, t], i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="sw" data-i="${i}"><i style="background:${t.orb}"></i><i style="background:${t.mesh}"></i><span>${n}</span></button>`).join("")}</div>
  <p class="label">Voice · ElevenLabs</p>
  <div class="set"><span><b class="tt">Speak the lines</b><small id="voxst"></small></span><button type="button" class="ghost small" id="voxon" aria-pressed="false">Off</button></div>
  <label class="vf"><span>API key</span><input id="voxkey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Stays on this device"></label>
  <label class="vf"><span>Voice ID</span><input id="voxvoice" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="From your ElevenLabs voice"></label>
  <button type="button" class="ghost wide" id="voxtest">Test the voice</button>
  <div class="set"><span>Before anything goes out</span><b>Always ask me</b></div>
  <div class="set"><span>Connected</span><b class="conn">—</b></div>
  <p class="label">Agent behavior</p>
  ${[["alerts", "Alerts", "Tell me when something changes"], ["drafts", "Drafts", "Let ÓNIX write replies for your review"], ["auto", "Send without asking", "Off. Every message waits for your yes"]].map(([k, t, d]) => `<div class="set tog"><span><b class="tt">${t}</b><small>${d}</small></span><button type="button" role="switch" class="sw2" data-k="${k}" aria-checked="${!!store.settings[k]}" aria-label="${t}" ${k === "auto" ? "disabled" : ""}></button></div>`).join("")}
  <button type="button" class="ghost wide" id="replay">Watch the intro again</button>`;
setEl.querySelectorAll(".sw2").forEach(b => b.addEventListener("click", () => { const k = b.dataset.k; store.settings[k] = !store.settings[k]; b.setAttribute("aria-checked", String(store.settings[k])); persist(); logIt(`${store.settings[k] ? "Turned on" : "Turned off"}: ${b.getAttribute("aria-label")}`, "Settings"); }));
Vox.wire(setEl);
setEl.querySelector("#replay").addEventListener("click", () => { closePage(); closeSheets(); if(!running){ showDock(false); clearFx(); clearCounters(); run(false); } });
setEl.querySelectorAll(".sw").forEach(b => b.addEventListener("click", () => {
  setEl.querySelectorAll(".sw").forEach(x => x.setAttribute("aria-checked", String(x === b)));
  eng.setTheme(THEMES[+b.dataset.i][1]); eng.kick = .9;
}));

dock.addEventListener("click", e => {
  const b = e.target.closest(".dk"); if(!b || running) return;
  const k = b.dataset.k;
  if(k === "menu") openEl === menuEl ? closeSheets() : openSheet(menuEl);
  if(k === "settings") openEl === setEl ? closeSheets() : openSheet(setEl);
  if(k === "home"){ closeSheets(); goHome(); }
});
function showDock(on){ setTimeout(syncOrbit, 0); dock.classList.toggle("on", on); root.classList.toggle("dock-on", on); dock.querySelectorAll("button").forEach(b => b.disabled = !on); }
async function goHome(){
  if(running) return; const wasPage = !!pageNow || Model.on; closePage(); if(Model.on) Model.close();
  if(wasPage){ eng.kick = .5; await say(`Home. Ready when you are, ${NAME}.`, 0); return; }
  running = true; showDock(false);
  await clearSubs(); await eng.clearScene(); clearFx(); clearCounters();
  await eng.become("orb", null, 700); eng.kick = .6;
  running = false; showDock(true);
  await say(`Ready when you are, ${NAME}.`, 0);
}
async function play(fn){
  if(running) return; closeSheets(); closePage(); running = true; showDock(false);
  await clearSubs(); await eng.clearScene(); clearFx(); clearCounters();
  try { await fn(); } finally {
    await eng.clearScene(); await eng.become("orb", null, 700);
    running = false; showDock(true); rail.classList.add("idle");
    await say("Back home. Menu's under your thumb.", 0);
  }
}
async function meetAll(){ await meet(); }
async function dockIntro(){
  showDock(true); dock.querySelectorAll("button").forEach(b => b.disabled = true);
  await say("Down here, under your thumb.", 300);
  for(const [k, line] of [["menu", "Three dots down: the menu."], ["home", "The little orb: home."], ["settings", "Three across: settings."]]){
    const b = dock.querySelector(`[data-k="${k}"]`); b.classList.add("hint");
    await say(line, 700); b.classList.remove("hint");
  }
  dock.querySelectorAll("button").forEach(b => b.disabled = false);
  await say("Try the colors. I don't mind.", 0);
}

/* =========================================================
   3D MODEL — the 5660 hallway, built from the project drawings, drawn with ÓNIX's dust.
   What Xactimate can't show: where each sample was taken, and how much wall is really there.
   ========================================================= */
const MFLOORS = PROJECT.floors;
const planKey = f => f === "PH" ? null : +f <= 15 ? "2-15" : +f <= 20 ? "16-20" : "21";
const XACT_WALLS = PROJECT.xactWalls;
const ARM = { North:"spine", West:"left", South:"right" };   // Coastal hallway -> plan arm (North = Lobby Access, West = West Wing, South = East Wing), to confirm
const WING = { spine:"Lobby Access", left:"West Wing", right:"East Wing" };
const AIRS = PROJECT.air;
const SWABS = PROJECT.swabs;
const MOIST = PROJECT.moisture;
const PENDING = PROJECT.labPending;
const NOACCESS = new Set(PROJECT.noAccess);
const waveOf = f => { const n = f === "PH" ? "PH" : "Piso " + f; const i = WAVES.findIndex(w => w.includes(n)); return i < 0 ? null : i + 1; };
const CX0 = 77.8, CZ0 = 90.5, WALL_H = 8, WORK_H = 7;
const armLen = k => { const P = PLAN[k]; const L = n => Math.hypot(P.lines[n][1][0] - P.lines[n][0][0], P.lines[n][1][1] - P.lines[n][0][1]); return L("spine") + L("left") + L("right"); };

const Model = (() => {
  let on = false, story = false, floor = "17", key = "16-20", pts = [], ctx = [], flr = [], pins = [], t0 = 0, out = 0;
  let yaw = -.55, pitch = 1.45, dist = 150, tgtPitch = .62, tgtDist = 118, drag = null, pinch = null, lastTap = 0;
  const cam = { tx:0, ty:2.5, tz:-6 };
  function build(){
    key = planKey(floor) || "21"; const P = PLAN[key]; pts = []; ctx = []; flr = [];
    const jitter = () => (Math.random() - .5)*.25;
    for(const [x, y] of P.cor){ const X = x - CX0, Z = y - CZ0, d = Math.hypot(X, Z);
      for(let h = 0; h <= WALL_H; h += 1.6) pts.push({ X:X + jitter(), Y:h, Z:Z + jitter(), d, top:h >= WALL_H - .1 }); }
    for(const [x1, y1, x2, y2] of RELATS.segs[key]) ctx.push({ a:[x1 - CX0, y1 - CZ0], b:[x2 - CX0, y2 - CZ0], d:Math.hypot((x1 + x2)/2 - CX0, (y1 + y2)/2 - CZ0) });
    for(const n of ["spine", "left", "right"]){ const [[ax, ay], [bx, by]] = P.lines[n], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax)/L, uz = (by - ay)/L;
      for(let s = 0; s <= L; s += 1.6) for(let w = -3.2; w <= 3.2; w += 1.6) flr.push({ X:ax - CX0 + ux*s - uz*w, Y:0, Z:ay - CZ0 + uz*s + ux*w, d:s }); }
    pins = [];
    const at = (armName, u, h) => { const [[ax, ay], [bx, by]] = P.lines[ARM[armName]]; return { X:ax - CX0 + (bx - ax)*u, Y:h, Z:ay - CZ0 + (by - ay)*u }; };
    (AIRS[floor] || []).forEach(([arm, v, note], i) => pins.push({ kind:"air", ...at(arm, .55 + i*.12, 0), arm, v, note }));
    if(MOIST[floor]) pins.push({ kind:"moist", ...at(MOIST[floor][0], .92, 0), arm:MOIST[floor][0], note:MOIST[floor][1] });
    t0 = performance.now();
  }
  function proj(X, Y, Z){
    const x = X - cam.tx, y = Y - cam.ty, z = Z - cam.tz;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), x1 = x*cy - z*sy, z1 = x*sy + z*cy;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), y2 = y*cp - z1*sp, z2 = y*sp + z1*cp;
    const zc = dist + z2; if(zc < 5) return null;
    const f = Math.min(W, H)*1.15; return [W/2 + x1*f/zc, H*.6 - y2*f/zc, f/zc];
  }
  function draw(t){
    if(!on && out <= 0) return;
    const now = performance.now(), age = (now - t0)/1000, fade = on ? 1 : out;
    if(!on){ out -= .03; }
    if(!drag && !story) yaw += .0018;
    if(story) yaw += .003;
    pitch += (tgtPitch - pitch)*.05; dist += (tgtDist - dist)*.05;
    const fl = .93 + .07*Math.sin(now*.031)*Math.sin(now*.017);
    g.globalCompositeOperation = "lighter";
    // floor of the hallway: the green mesh, now in the plan's shape
    for(const p of flr){ const k = clamp((age - p.d/90)*2.5); if(k <= 0) continue; const s = proj(p.X, p.Y, p.Z); if(!s) continue;
      g.fillStyle = `rgba(${GR},${.35*k*fade})`; g.fillRect(s[0] - .7, s[1] - .7, 1.4, 1.4); }
    // the whole floor, every partition raised as a faint hologram wall
    g.lineWidth = 1;
    for(const p of ctx){ const k = out3(clamp((age - .6 - p.d/110)*1.4)); if(k <= 0) continue; const h = WALL_H*k;
      const a0 = proj(p.a[0], 0, p.a[1]), b0 = proj(p.b[0], 0, p.b[1]), a1 = proj(p.a[0], h, p.a[1]), b1 = proj(p.b[0], h, p.b[1]); if(!a0 || !b0 || !a1 || !b1) continue;
      g.strokeStyle = `rgba(${OR2},${.1*fade})`; g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(b0[0], b0[1]); g.stroke();
      g.strokeStyle = `rgba(${OR2},${.2*k*fade*fl})`; g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(b1[0], b1[1]); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]); g.stroke(); }
    // wing names on the floor, and the two new lobby doors
    if(age > 1.4){ const P = PLAN[key], al = clamp((age - 1.4)*1.5)*fade;
      for(const n of ["spine", "left", "right"]){ const [[ax, ay], [bx, by]] = P.lines[n], m = proj((ax + bx)/2 - CX0 + (n === "spine" ? 6 : 0), 0, (ay + by)/2 - CZ0 + (n === "spine" ? 0 : 5)); if(m) text(WING[n].toUpperCase(), m[0], m[1], { size:10, rgb:GR2, a:al*.9, align:"center", weight:600 }); }
      RELATS.doors.forEach(([x, y], i) => { const b = proj(x - CX0, 0, y - CZ0), t2 = proj(x - CX0, 7, y - CZ0); if(!b || !t2) return; glowLine(b[0], b[1], t2[0], t2[1], WH, .55*al, 1.2, 8); text(`D${i + 1}`, t2[0], t2[1] - 9, { size:10, rgb:WH, a:.8*al, align:"center" }); });
    }
    // walls rise out of the floor, from the elevator lobby outwards
    const hs = ((age*2.4) % 12) - 2;
    for(const p of pts){ const k = out3(clamp((age - .3 - p.d/70 - p.Y/40)*1.6)); if(k <= 0) continue;
      const s = proj(p.X, p.Y*k - (1 - k)*6, p.Z); if(!s) continue; const sz = Math.max(.9, Math.min(2, s[2]*.45)), sc = Math.max(0, 1 - Math.abs(p.Y - hs)/1.1);
      g.fillStyle = sc > .05 ? `rgba(${OR2},${Math.min(1, (.35 + .65*sc))*k*fade})` : `rgba(${OR},${(p.top ? .85 : .3)*k*fade*fl})`; g.fillRect(s[0] - sz/2, s[1] - sz/2, sz + sc, sz + sc); }
    // pins: a beam of light where Coastal took the sample
    pins.forEach((p, i) => { const k = out3(clamp(age - 1.6 - i*.35)); if(k <= 0) return;
      const b = proj(p.X, 0, p.Z), top = proj(p.X, 6 + 4*k, p.Z); if(!b || !top) return; p.sx = top[0]; p.sy = top[1];
      const hot = p.kind === "air" && p.note !== "normal", rgb = p.kind === "moist" ? "140,200,255" : hot ? OR : GR;
      glowLine(b[0], b[1], top[0], top[1], rgb, .9*fade, 1.6, 14);
      const ph = ((now/1000 + i*.4) % 1.6)/1.6; g.strokeStyle = `rgba(${rgb},${(1 - ph)*.8*fade})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(b[0], b[1], 6 + ph*26, (6 + ph*26)*.38, 0, 0, 7); g.stroke();
      g.fillStyle = `rgba(${rgb},${fade})`; g.beginPath(); g.arc(top[0], top[1], 4, 0, 7); g.fill();
      const lab = p.kind === "air" ? `${p.v.toLocaleString()} /m³` : "moisture";
      text(lab, top[0], top[1] - 14, { size:13, rgb:WH, a:k*fade, align:"center" });
      text(`${WING[ARM[p.arm]]}${p.kind === "air" && p.note ? " · " + p.note : p.kind === "moist" ? " · " + p.note : ""}`, top[0], top[1] - 30, { size:10.5, rgb:"170,180,190", a:k*fade, align:"center", weight:500, font:"Inter" });
    });
  }
  /* the floor's numbers, under the title */
  const hud = document.createElement("div"); hud.className = "mhud"; root.append(hud);
  const chipsEl = document.createElement("div"); chipsEl.className = "mchips"; chipsEl.setAttribute("role", "tablist"); chipsEl.setAttribute("aria-label", "Floors"); root.append(chipsEl);
  const pad = document.createElement("div"); pad.className = "mpad"; root.append(pad);
  chipsEl.innerHTML = `<button type="button" class="mf bld" data-b="1" aria-label="Whole building">All</button>` + MFLOORS.map(f => { const hot = AIRS[f] || SWABS[f] || MOIST[f]; return `<button type="button" role="tab" class="mf${hot ? " hot" : ""}" data-f="${f}" aria-label="Floor ${f}">${f}</button>`; }).join("");
  chipsEl.addEventListener("click", e => { const b = e.target.closest(".mf"); if(!b) return; if(b.dataset.b) return building(); if(mode === "building") return enter(b.dataset.f); setFloor(b.dataset.f); });
  function renderHud(){
    const k = planKey(floor), lf = k ? Math.round(armLen(k)*2) : null, model = lf ? Math.round(lf*WORK_H/10)*10 : null, x = XACT_WALLS[floor], w = waveOf(floor);
    const pct = model ? Math.round(x/model*100) : null;
    hud.innerHTML = `<p class="mk">Floor ${floor}${w ? ` · wave ${w}` : ""}</p>
      <p class="ms">${k ? `${k === "2-15" ? "Typical plan, floors 2–15" : k === "16-20" ? "Typical plan, floors 16–20" : "Floor 21 plan"} · Lobby Access, West Wing, East Wing` : "Penthouse plan pending · showing floor 21"}</p>
      ${model ? `<div class="gauge" role="img" aria-label="Your estimate removes ${x} square feet of wall, about ${pct} percent of the ${model} square feet the model finds">
        <div class="gbar"><i style="width:${Math.min(100, pct)}%"></i><b style="left:80%;width:10%"></b></div>
        <p><span>Your Xactimate · <strong>${x.toLocaleString()} SF</strong> walls</span><span>Model · <strong>≈${model.toLocaleString()} SF</strong></span></p>
        <p class="mnote">${pct}% of ${lf} LF of corridor-side wall measured on the floor plan, at a 7 ft work section. Green band: the 80–90% you said is affected. Approximate, plans say do not scale.</p></div>` : ""}
      <div class="mtags">${SWABS[floor] ? `<span>Swab ${SWABS[floor]}</span>` : ""}${NOACCESS.has(+floor) ? `<span>Meter room: no access</span>` : ""}${PENDING[floor] ? `<span>${PENDING[floor]}</span>` : ""}${!AIRS[floor] && !SWABS[floor] && !MOIST[floor] ? `<span>Air: normal</span>` : ""}</div>`;
    chipsEl.querySelectorAll(".mf").forEach(b => { const sel = b.dataset.f === floor; b.setAttribute("aria-selected", String(sel)); if(sel) b.scrollIntoView({ inline:"center", block:"nearest" }); });
  }
  function setFloor(f){ floor = String(f); const k = key; build(); renderHud(); glyph(); if(planKey(floor) === k) t0 = performance.now() - 1300; eng.kick = .3; }
  /* touch: drag to orbit, pinch to zoom, tap a beam for the details */
  pad.addEventListener("pointerdown", e => { pad.setPointerCapture(e.pointerId); if(mode === "building"){ bdrag = { x:e.clientX, sx:e.clientX, sy:e.clientY, moved:0 }; eng.hold = true; return; } if(drag && drag.id !== e.pointerId){ pinch = { a:drag, b:{ id:e.pointerId, x:e.clientX, y:e.clientY }, d0:0, dist0:tgtDist }; return; } drag = { id:e.pointerId, x:e.clientX, y:e.clientY, sx:e.clientX, sy:e.clientY, moved:0 }; });
  pad.addEventListener("pointermove", e => {
    if(mode === "building"){ if(!bdrag) return; const dx = e.clientX - bdrag.x; bdrag.x = e.clientX; bdrag.moved += Math.abs(dx); eng.nudge(dx*.012); return; }
    if(pinch){ const o = pinch.a.id === e.pointerId ? pinch.a : pinch.b; o.x = e.clientX; o.y = e.clientY; const d = Math.hypot(pinch.a.x - pinch.b.x, pinch.a.y - pinch.b.y); if(!pinch.d0) pinch.d0 = d; tgtDist = clamp(pinch.dist0*pinch.d0/d, 55, 200); return; }
    if(!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    yaw += dx*.008; tgtPitch = clamp(tgtPitch + dy*.006, .2, 1.5); pitch = tgtPitch; });
  const up = e => { if(mode === "building"){ if(bdrag && bdrag.moved < 8) pickFloor(e.clientX, e.clientY); bdrag = null; setTimeout(() => { if(!bdrag) eng.hold = false; }, 1500); return; } if(pinch){ pinch = null; drag = null; return; } if(drag && drag.moved < 8) tap(e.clientX, e.clientY); drag = null; };
  pad.addEventListener("pointerup", up); pad.addEventListener("pointercancel", () => { drag = null; pinch = null; });
  pad.addEventListener("wheel", e => { e.preventDefault(); tgtDist = clamp(tgtDist + e.deltaY*.08, 55, 200); }, { passive:false });
  function tap(x, y){ const r = root.getBoundingClientRect(); x -= r.left; y -= r.top;
    const p = pins.find(p => p.sx != null && Math.hypot(p.sx - x, p.sy - y) < 30); if(!p) return; pinSheet(p); }
  function pinSheet(p){
    mEl.querySelector("h2").textContent = p.kind === "air" ? `Floor ${floor} · ${WING[ARM[p.arm]]}` : `Floor ${floor} · moisture`;
    mEl.querySelector(".body").innerHTML = p.kind === "air"
      ? `<p class="intro">Air sample: <b>${p.v.toLocaleString()} spores/m³</b>. Outside control: 187. Clearance now: 500 /m³, and 2 or fewer Chaetomium or Stachybotrys.</p><div class="set"><span>Coastal reads it as</span><b>${p.note === "normal" ? "Normal" : "Elevated"}</b></div>${p.note && p.note !== "normal" ? `<div class="set"><span>Why</span><b>${p.note}</b></div>` : ""}<div class="set"><span>Coastal calls it</span><b>${p.arm} hallway</b></div><div class="set"><span>Source</span><b>Coastal IEC · Dec 9, revised</b></div>`
      : `<p class="intro">Elevated moisture at the ${WING[ARM[p.arm]]} ${p.note} (Coastal: ${p.arm} hallway). The protocol asks to fix the source before closing walls.</p><div class="set"><span>Source</span><b>Coastal IEC · Dec 9</b></div>`;
    openSheet(mEl);
  }
  const mEl = sheet("", "3D model");
  function glyph(){ eng.become("glyph", { text:floor === "PH" ? "PH" : floor, cx:W/2, cy:H*.13, w:W*.42, h:H*.075 }, 900); }
  /* the whole building: drag to turn it, tap a floor to open its hologram */
  let mode = "off", bl = null, bdrag = null, sel = null;
  function floorName(f){ return f === "PH" ? "PH" : "Piso " + f; }
  function bldHud(){
    hud.innerHTML = `<p class="mk">5660 Collins · 21 floors</p><p class="ms">Drag to turn it. Tap a floor to step inside.</p>
      <div class="mtags"><span>● Floors with Coastal findings glow</span></div>`;
    chipsEl.querySelectorAll(".mf").forEach(b => b.setAttribute("aria-selected", String(!!b.dataset.b)));
  }
  async function building(){
    if(running) return; closeSheets(); if(typeof closePage === "function") closePage();
    if(on){ on = false; out = 1; }
    mode = "building"; sel = null; root.classList.add("model-on", "model-bld"); root.classList.remove("model-story"); bldHud();
    eng.hideName && eng.hideName();
    await meshToTower();
    if(mode !== "building") return;
    kill(bl);
    bl = add(t => {
      for(const n of FL){ if(n === "Lobby") continue; const f = n === "PH" ? "PH" : n.replace("Piso ", ""), hot = AIRS[f] || SWABS[f] || MOIST[f], isSel = sel === f;
        const r = isSel ? drawFloor(n, { rgb:OR, a:1, w:3, blur:24, fill:.25 })
          : hot ? drawFloor(n, { rgb:OR, a:.65 + .2*Math.sin(t*3 + +f), w:1.6, blur:12, fill:.06 })
          : drawFloor(n, { rgb:OR, a:.16, w:1 });
        if(r && (hot || isSel)) text(f, r.x1 + 10, r.y, { size:isSel ? 14 : 11, rgb:isSel ? WH : OR2, a:isSel ? 1 : .8 });
      }
      const o = eng.floorOutline("Lobby"); if(o){ const at = fr => o[Math.min(o.length - 1, Math.round(fr*o.length))];
        const sp = at(ringFrac.south), np = at(ringFrac.north);
        if(sp) text("COLLINS AVE", sp[0], sp[1] + 18, { size:10.5, rgb:GR2, align:"center", weight:600 });
        if(np) text("BAY", np[0], np[1] + 18, { size:10.5, rgb:"120,180,220", align:"center", weight:600 }); }
    });
  }
  /* where the street and the bay are on the low floors' ring (for labels that turn with the building) */
  const ringFrac = (() => { const pts = TOWER.shapes.low, L = []; let tot = 0; for(let i = 0; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length]; L.push(tot); tot += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    let south = 0, north = 0, bs = -9, bn = 9; pts.forEach((p, i) => { if(p[1] > bs){ bs = p[1]; south = L[i]/tot; } if(p[1] < bn){ bn = p[1]; north = L[i]/tot; } }); return { south, north }; })();
  function pickFloor(x, y){ const r = root.getBoundingClientRect(); x -= r.left; y -= r.top; let best = null;
    for(const n of FL){ if(n === "Lobby") continue; const o = eng.floorOutline(n); if(!o) continue; const yy = o.reduce((s, p) => s + p[1], 0)/o.length, x0 = Math.min(...o.map(p => p[0])), x1 = Math.max(...o.map(p => p[0]));
      const d = Math.abs(yy - y); if(x > x0 - 30 && x < x1 + 30 && d < 14 && (!best || d < best.d)) best = { n, d }; }
    if(best) enter(best.n === "PH" ? "PH" : best.n.replace("Piso ", "")); }
  async function enter(f){ sel = String(f); eng.kick = .6; await wait(RM ? 0 : 550); kill(bl); bl = null; eng.hold = false; await eng.clearScene(); mode = "interior"; api.open(f); }
  function leaveBuilding(){ if(mode !== "building") return; kill(bl); bl = null; eng.hold = false; eng.clearScene(); towerToMesh(); root.classList.remove("model-bld"); }
  const api = {
    get on(){ return on || mode === "building" || (window.Eng3D && window.Eng3D.on); }, draw, building, get mode(){ return mode; },
    async open(f = "17", opts = {}){
      story = !!opts.story; floor = String(f); on = true; out = 0; mode = "interior"; root.classList.remove("model-bld");
      yaw = -.55; pitch = 1.45; dist = 150; tgtPitch = .62; tgtDist = story ? 108 : 118;
      build(); renderHud(); glyph(); root.classList.add("model-on"); root.classList.toggle("model-story", story);
      if(eng.meshIn > .5) eng.tween(k => eng.meshIn = 1 - k, 900, eng.ease);
    },
    close(){ if(mode === "building"){ leaveBuilding(); mode = "off"; root.classList.remove("model-on"); eng.become("orb", null, 900); return; } if(!on) return; mode = "off"; on = false; out = 1; eng.setTheme(THEME); root.classList.remove("model-on", "model-story"); closeSheets(); eng.become("orb", null, 900); eng.tween(k => eng.meshIn = k, 900, eng.ease); },
  };
  return api;
})();

/* =========================================================
   ENG3D — the hallway as an engineering model. Walls, studs, drywall panels, carpet, plywood,
   containment and doors, built from the job geometry (GEOM) and stepped through the protocol stages.
   No dust in here: the orb hands over, the model takes the screen.
   ========================================================= */
const loadScript = src => new Promise((res, rej) => { if([...document.scripts].some(s => s.src === src)) return res(); const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Could not load " + src)); document.head.append(s); });
const Eng3D = (() => {
  const CX = 78, CZ = 88, WH = 8.6, STG = PROJECT.stages;
  let on = false, story = false, booted = null, R, scene, cam, grp = null, it = null, floor = "17", key = "16-20";
  let s = 0, sTo = 0, playAll = false, xray = false, raf = 0, last = 0;
  const orb = { yaw:.6, pitch:.95, dist:150, ty:0, tx:0, tz:4, to:null };
  const wrap = document.createElement("div"); wrap.className = "eng";
  wrap.innerHTML = `<canvas class="eng-cv" aria-label="3D model of the hallway" role="img"></canvas>
    <div class="eng-top"><p class="mk"></p><h2></h2><p class="ed"></p><div class="eg" hidden><div class="gbar"><i></i><b style="left:80%;width:10%"></b></div><p class="egt"></p></div></div>
    <p class="eng-err" hidden>The 3D view could not load. Check the connection and try again.</p>
    <div class="eng-tools"><button type="button" data-t="view">View</button><button type="button" data-t="xray" aria-pressed="false">X-ray</button><button type="button" data-t="qty">Numbers</button></div>
    <div class="eng-stages" role="tablist" aria-label="Protocol stages"></div>
    <div class="eng-floors" role="tablist" aria-label="Floors"></div>`;
  root.querySelector(".fx").before(wrap);
  const cv = wrap.querySelector(".eng-cv"), $ = q => wrap.querySelector(q);
  $(".eng-stages").innerHTML = `<button type="button" class="es play" data-play="1" aria-label="Play all stages">▶</button>` + STG.map((g, i) => `<button type="button" role="tab" class="es" data-i="${i}" aria-label="${g.t}"><i></i><span>${i + 1}</span></button>`).join("");
  $(".eng-floors").innerHTML = `<button type="button" class="mf bld" data-b="1" aria-label="Whole building">All</button>` + PROJECT.floors.map(f => `<button type="button" role="tab" class="mf${PROJECT.air[f] || PROJECT.swabs[f] || PROJECT.moisture[f] ? " hot" : ""}" data-f="${f}" aria-label="Floor ${f}">${f}</button>`).join("");

  /* ---------- textures, drawn once ---------- */
  function tex(w, h, draw, rep){ const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; if(rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; }
  let T = null;
  function textures(){ if(T) return T; const rnd = (() => { let a = 7; return () => (a = (a*16807) % 2147483647)/2147483647; })();
    T = {
      old:tex(128, 256, (g, w, h) => { g.fillStyle = "#cfcabb"; g.fillRect(0, 0, w, h); for(let i = 0; i < 70; i++){ const x = rnd()*w, y = h*(.25 + rnd()*.75), r = 4 + rnd()*16; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(52,62,40,${.25 + rnd()*.4})`); gr.addColorStop(1, "rgba(52,62,40,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); } g.strokeStyle = "rgba(0,0,0,.25)"; g.strokeRect(.5, .5, w - 1, h - 1); }),
      nw:tex(64, 128, (g, w, h) => { g.fillStyle = "#e9e7e0"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(0,0,0,.18)"; g.strokeRect(.5, .5, w - 1, h - 1); }),
      carpet:tex(64, 64, (g, w, h) => { g.fillStyle = "#8a6a2c"; g.fillRect(0, 0, w, h); for(let i = 0; i < 500; i++){ g.fillStyle = `rgba(${rnd() < .5 ? "40,28,8" : "190,150,70"},.25)`; g.fillRect(rnd()*w, rnd()*h, 1.5, 1.5); } }, true),
      ply:tex(128, 128, (g, w, h) => { g.fillStyle = "#b9955f"; g.fillRect(0, 0, w, h); for(let y = 0; y < h; y += 3){ g.strokeStyle = `rgba(90,60,25,${.08 + rnd()*.16})`; g.beginPath(); g.moveTo(0, y + rnd()*2); g.bezierCurveTo(w*.3, y + rnd()*6, w*.6, y - rnd()*6, w, y + rnd()*2); g.stroke(); } g.strokeStyle = "rgba(0,0,0,.35)"; g.strokeRect(.5, .5, w - 1, h - 1); }, true),
    }; return T; }
  function label(txt, { size = 40, bg = "rgba(8,12,11,.82)", fg = "#EEF2EF", w = 512 } = {}){
    const t = tex(w, 96, (g, W_, H_) => { g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(2, 8, W_ - 4, H_ - 16, 40) : g.rect(2, 8, W_ - 4, H_ - 16); g.fill(); g.fillStyle = fg; g.font = `600 ${size}px "Space Grotesk",system-ui,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, W_/2, H_/2 + 2); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:t, depthTest:false, transparent:true })); sp.scale.set(w/512*20, 3.75, 1); sp.renderOrder = 20; return sp; }

  /* ---------- the floor ---------- */
  const P3 = (x, y, h = 0) => new THREE.Vector3(x - CX, h, y - CZ);
  function quad(pts, y){ const g = new THREE.BufferGeometry(), v = [], uv = []; pts.forEach(([x, z]) => v.push(x - CX, y, z - CZ));
    const L = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), Wd = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]); uv.push(0, 0, L/4, 0, L/4, Wd/4, 0, Wd/4);
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
    if(g.attributes.normal.getY(0) < 0){ g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); } return g; }
  function build(){
    if(grp){ scene.remove(grp); grp.traverse(o => { o.geometry && o.geometry.dispose(); }); }
    const F = GEOM.plans[key], X = textures(); grp = new THREE.Group(); scene.add(grp);
    it = { carpet:[], ply:[], stain:[], old:[], nw:[], paint:[], cont:[], verify:[], samplers:[], pipes:[], heads:[], doors:[], hvac:[], newc:[], sweep:[], pins:[] };
    const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color:c, roughness:.9, ...o });
    // walls: the real plan, extruded
    const shapes = F.polys.map(pl => { const sh = new THREE.Shape(pl.o.map(([x, y]) => new THREE.Vector2(x - CX, -(y - CZ)))); pl.h.forEach(h => sh.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x - CX, -(y - CZ)))))); return sh; });
    const wg = new THREE.ExtrudeGeometry(shapes, { depth:WH, bevelEnabled:false, curveSegments:1 }); wg.rotateX(-Math.PI/2);
    it.wallM = [M(0x0c1114), M(0x333c42, { transparent:true })]; it.walls = new THREE.Mesh(wg, it.wallM); grp.add(it.walls);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(wg, 30), new THREE.LineBasicMaterial({ color:0xdfe6ea, transparent:true, opacity:.4 })); grp.add(edges); it.edges = edges;
    const slab = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshBasicMaterial({ color:0x05090b })); slab.rotation.x = -Math.PI/2; slab.position.y = -.03; grp.add(slab);
    const grid = new THREE.GridHelper(700, 70, 0x1f5a2c, 0x12301a); grid.position.y = -.02; grp.add(grid);
    const line = n => { const l = F.lines[n]; if(!l) return null; const a = P3(...l[0]), b = P3(...l[1]); return { a, b, dir:b.clone().sub(a).normalize(), L:a.distanceTo(b) }; };
    it.line = line;
    // floor build-up: plywood, stains where the subfloor is affected, carpet on top
    const moistWing = PROJECT.moisture[floor] && String(PROJECT.moisture[floor][1]).includes("subfloor") ? PROJECT.coastalWing[PROJECT.moisture[floor][0]] : null;
    F.carpet.forEach(([pts, t, seg], i) => {
      const pm = new THREE.Mesh(quad(pts, .02), new THREE.MeshStandardMaterial({ map:X.ply, roughness:.85, side:THREE.DoubleSide })); grp.add(pm); it.ply.push({ m:pm, t });
      const bad = moistWing ? seg === moistWing && t > .5 : (i*7 + 3) % 11 < 2;
      if(bad){ const sm = new THREE.Mesh(quad(pts, .035), new THREE.MeshBasicMaterial({ color:0x2b2114, transparent:true, opacity:.75, depthWrite:false, side:THREE.DoubleSide })); grp.add(sm); it.stain.push({ m:sm, t }); }
      const cm = new THREE.Mesh(quad(pts, .06), new THREE.MeshStandardMaterial({ map:X.carpet, roughness:1, transparent:true, side:THREE.DoubleSide })); grp.add(cm); it.carpet.push({ m:cm, t });
      const vm = new THREE.Mesh(quad(pts, .09), new THREE.MeshBasicMaterial({ color:0x43C05A, transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide })); grp.add(vm); it.verify.push({ m:vm, t });
      const nc = new THREE.LineSegments(new THREE.EdgesGeometry(quad(pts, .11)), new THREE.LineDashedMaterial({ color:0xFF6600, dashSize:.6, gapSize:.5, transparent:true, opacity:0 })); nc.computeLineDistances(); grp.add(nc); it.newc.push({ m:nc, t });
    });
    // drywall panels over metal studs
    const studs = new THREE.InstancedMesh(new THREE.BoxGeometry(.14, WH - .2, .3), M(0x9aa4ab, { metalness:.7, roughness:.35 }), F.panels.length*3), d = new THREE.Object3D(); let si = 0;
    F.panels.forEach(([x, y, ang, n, t, seg]) => { const nv = new THREE.Vector3(n[0], 0, n[1]), base = P3(x, y), tdir = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang));
      [-1.33, 0, 1.33].forEach(o => { d.position.copy(base).addScaledVector(tdir, o).addScaledVector(nv, -.15); d.position.y = (WH - .2)/2; d.rotation.set(0, -ang, 0); d.updateMatrix(); studs.setMatrixAt(si++, d.matrix); });
      const geo = new THREE.BoxGeometry(3.96, WH - .15, .14), home = base.clone().addScaledVector(nv, -.37); home.y = (WH - .15)/2;
      const old = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map:X.old, roughness:.95, transparent:true })); old.rotation.y = -ang; old.position.copy(home); grp.add(old); it.old.push({ m:old, t, n:nv, home });
      const nw = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map:X.nw, roughness:.85, transparent:true, opacity:0 })); nw.rotation.y = -ang; nw.position.copy(home); grp.add(nw); it.nw.push({ m:nw, t, n:nv, home });
    });
    studs.instanceMatrix.needsUpdate = true; grp.add(studs); it.studs = studs;
    // per wing: containment sheet at the far end, a scrubber, sealed vents, sprinkler main, clearance sampler, wing name, sweep ring
    const poly = () => new THREE.MeshStandardMaterial({ color:0xcfe6f2, transparent:true, opacity:0, roughness:.25, side:THREE.DoubleSide, depthWrite:false });
    ["spine", "left", "right"].forEach((nm, li) => { const ln = line(nm); if(!ln) return; const side = new THREE.Vector3(-ln.dir.z, 0, ln.dir.x), yaw = Math.atan2(ln.dir.x, ln.dir.z);
      const sheet_ = new THREE.Mesh(new THREE.PlaneGeometry(8.5, WH), poly()); sheet_.position.copy(ln.a).addScaledVector(ln.dir, ln.L - 1.2); sheet_.position.y = WH/2; sheet_.rotation.y = yaw; grp.add(sheet_); it.cont.push(sheet_);
      const zip = new THREE.Mesh(new THREE.BoxGeometry(.12, WH - 1.4, .05), new THREE.MeshBasicMaterial({ color:0x2f6fd0, transparent:true, opacity:0 })); zip.position.copy(sheet_.position); zip.rotation.y = yaw; grp.add(zip); it.cont.push(zip);
      const sc = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(2, 2.6, 1.6), new THREE.MeshStandardMaterial({ color:0xFF6600, roughness:.6, transparent:true, opacity:0 })); body.position.y = 1.3;
      const duct = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 3.2, 14), new THREE.MeshStandardMaterial({ color:0xd9dde0, roughness:.5, transparent:true, opacity:0 })); duct.rotation.z = Math.PI/2; duct.position.set(2.4, 1.9, 0);
      sc.add(body, duct); sc.scale.setScalar(.8); sc.position.copy(ln.a).addScaledVector(ln.dir, ln.L*.28).addScaledVector(side, 2.6); sc.rotation.y = yaw + Math.PI/2; grp.add(sc); it.cont.push(body, duct);
      for(let q = 8; q < ln.L; q += 16){ const v = new THREE.Mesh(new THREE.BoxGeometry(1.6, .08, 1.6), new THREE.MeshBasicMaterial({ color:0x4aa3ff, transparent:true, opacity:0 })); v.position.copy(ln.a).addScaledVector(ln.dir, q); v.position.y = WH - .1; grp.add(v); it.hvac.push(v); }
      const pg = new THREE.CylinderGeometry(.12, .12, 1, 10); pg.translate(0, .5, 0); pg.rotateX(Math.PI/2); const pipe = new THREE.Mesh(pg, M(0xc23b2e, { metalness:.4, roughness:.5 })); pipe.position.copy(ln.a).addScaledVector(side, .9); pipe.position.y = WH - .55; pipe.lookAt(pipe.position.clone().add(ln.dir)); pipe.userData.L = ln.L; pipe.visible = false; grp.add(pipe); it.pipes.push(pipe);
      for(let q = 5; q < ln.L; q += 10){ const h = new THREE.Mesh(new THREE.CylinderGeometry(.28, .12, .35, 12), M(0xd9dde0, { metalness:.8, roughness:.3 })); h.position.copy(ln.a).addScaledVector(ln.dir, q).addScaledVector(side, .9); h.position.y = WH - .8; h.visible = false; grp.add(h); it.heads.push({ m:h, t:q/ln.L }); }
      const sm = new THREE.Group(), tri = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 3.6, 6), M(0xd9dde0)); tri.position.y = 1.8; const can = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, 1.1, 16), M(0x43C05A)); can.position.y = 4.1;
      const halo = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.7, 40), new THREE.MeshBasicMaterial({ color:0x43C05A, transparent:true, opacity:.7, side:THREE.DoubleSide, depthWrite:false })); halo.rotation.x = -Math.PI/2; halo.position.y = .15;
      sm.add(tri, can, halo); sm.position.copy(ln.a).addScaledVector(ln.dir, ln.L*.55); sm.visible = false; grp.add(sm); it.samplers.push(sm);
      const sw = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.1, 48), new THREE.MeshBasicMaterial({ color:0x43C05A, transparent:true, opacity:0, side:THREE.DoubleSide, depthWrite:false })); sw.rotation.x = -Math.PI/2; sw.position.y = .2; sw.userData = ln; grp.add(sw); it.sweep.push(sw);
      const wl = label(PROJECT.wings[nm].toUpperCase(), { size:34, bg:"rgba(8,12,11,.0)", fg:"#8CE696", w:512 }); wl.position.copy(ln.a).addScaledVector(ln.dir, ln.L*.5).addScaledVector(side, nm === "spine" ? 9 : -9); wl.position.y = .6; grp.add(wl); it.pins.push(wl);
    });
    // airlock by the elevator lobby
    const sp = line("spine"); if(sp){ const al = new THREE.Group(), fm = () => new THREE.MeshStandardMaterial({ color:0xcfe6f2, transparent:true, opacity:0, roughness:.25, side:THREE.DoubleSide, depthWrite:false });
      [[0, 0], [0, 6]].forEach(([_, dz]) => { const pnl = new THREE.Mesh(new THREE.PlaneGeometry(8.5, WH), fm()); pnl.position.set(0, WH/2, dz); al.add(pnl); it.cont.push(pnl); });
      al.position.copy(sp.a).addScaledVector(sp.dir, sp.L*.38); al.rotation.y = Math.atan2(sp.dir.x, sp.dir.z); grp.add(al);
      const tag = label("AIRLOCK", { size:36, w:256 }); tag.position.copy(al.position).addScaledVector(sp.dir, 3); tag.position.y = WH + 2; tag.material.opacity = 0; grp.add(tag); it.cont.push(tag); }
    // new lobby doors
    GEOM.doors.forEach(dr => { const g2 = new THREE.Group(), w = dr.w, fh = 7.17, fr = M(0x596770, { metalness:.5 }); g2.position.copy(P3(dr.x, dr.y));
      const j1 = new THREE.Mesh(new THREE.BoxGeometry(.3, fh, .45), fr); j1.position.set(-w/2 - .15, fh/2, 0); const j2 = j1.clone(); j2.position.x = w/2 + .15; const hd = new THREE.Mesh(new THREE.BoxGeometry(w + .6, .3, .45), fr); hd.position.y = fh + .15;
      const lf = new THREE.Mesh(new THREE.BoxGeometry(w, fh - .1, .15), M(0xb9c2c8)); lf.position.y = fh/2; g2.add(j1, j2, hd, lf); g2.visible = false; grp.add(g2); it.doors.push(g2); });
    // Coastal samples, pinned where they were taken
    (PROJECT.air[floor] || []).forEach(([arm, v, note], i) => { const ln = line(PROJECT.coastalWing[arm]); if(!ln) return; const hot = note !== "normal", pos = ln.a.clone().addScaledVector(ln.dir, ln.L*(.5 + i*.12));
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, WH + 5, 8), new THREE.MeshBasicMaterial({ color:hot ? 0xFF6600 : 0x43C05A, transparent:true, opacity:.85 })); beam.position.copy(pos); beam.position.y = (WH + 5)/2; grp.add(beam);
      const lb = label(`${v.toLocaleString()} /m³ · ${hot ? "elevated" : "normal"}`, { size:34, bg:hot ? "rgba(255,102,0,.92)" : "rgba(30,110,60,.92)", fg:hot ? "#140800" : "#fff" }); lb.position.copy(pos); lb.position.y = WH + 8; grp.add(lb); it.pins.push(beam, lb); });
    if(PROJECT.moisture[floor]){ const [arm, where] = PROJECT.moisture[floor], ln = line(PROJECT.coastalWing[arm]); if(ln){ const pos = ln.a.clone().addScaledVector(ln.dir, ln.L*.93); const lb = label("moisture · " + where, { size:30, bg:"rgba(60,130,210,.92)", fg:"#fff" }); lb.position.copy(pos); lb.position.y = WH + 3.4; grp.add(lb); it.pins.push(lb); } }
    apply();
  }

  /* ---------- everything on screen is a function of the stage position s (0..9) ---------- */
  const c01 = v => Math.max(0, Math.min(1, v));
  function apply(){
    if(!it) return; const now = performance.now()/1000;
    const cont = c01(s - 1)*(1 - c01((s - 7)*3));
    it.cont.forEach(m => { const mat = m.material; mat.opacity = cont*(m.isSprite ? 1 : m.geometry.type === "PlaneGeometry" ? .34 : 1); m.visible = cont > .01; });
    it.hvac.forEach(m => { m.material.opacity = c01(s*1.6)*(1 - c01((s - 7)*3))*.9; });
    it.carpet.forEach(({ m, t }) => { const k = c01(((s - 2)*1.35 - t)*4); m.material.opacity = 1 - k; m.position.y = k*.9; m.visible = k < 1; });
    it.old.forEach(({ m, t, n, home }) => { const k = c01(((s - 3)*1.35 - t)*4); m.material.opacity = 1 - k; m.position.copy(home).addScaledVector(n, k*1.6); m.position.y = home.y + k*.5; m.visible = k < 1; });
    const fix = c01((s - 4.35)*2.2), flag = s >= 4 && s < 5 ? .5 + .5*Math.sin(now*6) : 0;
    it.stain.forEach(({ m }) => { m.material.opacity = .75*(1 - fix); m.material.color.setHex(flag > 0 && fix < .05 ? 0xFF6600 : 0x2b2114); if(flag > 0 && fix < .05) m.material.opacity = .35 + .45*flag; });
    it.sweep.forEach(m => { const u = s - 5, ln = m.userData; m.visible = u > 0 && u < 1; if(m.visible){ m.position.copy(ln.a).addScaledVector(ln.dir, ln.L*c01(u*1.15)); m.position.y = .2; m.material.opacity = .8*Math.sin(Math.PI*c01(u)); } });
    const cl = s - 6;
    it.samplers.forEach(m => m.visible = cl > 0 && cl < 1);
    it.verify.forEach(({ m, t }) => { const k = cl > 0 && cl < 1.05 ? c01((cl*1.5 - t)*4) : 0; m.material.opacity = k*(.28 + .12*Math.sin(now*4))*(1 - c01((cl - .92)*12)); });
    it.nw.forEach(({ m, t, n, home }) => { const k = c01(((s - 7)*2 - t)*4); m.material.opacity = k; m.position.copy(home).addScaledVector(n, (1 - k)*1.4); m.visible = k > 0; });
    const rb = s - 7; it.pipes.forEach(p => { const k = c01((rb - .35)*3); p.visible = k > 0; p.scale.set(1, 1, Math.max(.001, k*p.userData.L)); });
    it.heads.forEach(({ m, t }) => m.visible = c01((rb - .35)*3) > t);
    it.doors.forEach(m => m.visible = rb > .7);
    it.newc.forEach(({ m }) => { m.material.opacity = s >= 8 ? .55 + .25*Math.sin(now*3) : 0; m.visible = s >= 8; });
    it.pins.forEach(m => m.visible = vi !== 2);
    it.wallM[1].opacity = xray ? .16 : 1; it.wallM[1].depthWrite = !xray; it.edges.material.opacity = xray ? .6 : .4;
  }

  /* ---------- HUD ---------- */
  function hud(){
    const i = Math.min(STG.length - 1, Math.floor(s)), g = STG[i], w = PROJECT.waves.findIndex(x => x.includes(floor));
    $(".mk").textContent = `Floor ${floor}${w >= 0 ? ` · wave ${w + 1}` : ""} · stage ${i + 1} of ${STG.length}`;
    $(".eng-top h2").textContent = g.t; $(".ed").textContent = g.d;
    wrap.querySelectorAll(".es[data-i]").forEach(b => { const k = +b.dataset.i; b.classList.toggle("done", k < i); b.setAttribute("aria-selected", String(k === i)); b.querySelector("i").style.transform = `scaleX(${k < i ? 1 : k === i ? c01(s - i) : 0})`; });
    const eg = $(".eg"), x = PROJECT.xactWalls[floor], sk = PROJECT.sketch.wallsSF, pct = Math.round(x/sk*100);
    eg.hidden = g.k !== "demo"; if(!eg.hidden){ eg.querySelector("i").style.width = Math.min(100, pct) + "%"; $(".egt").textContent = `Your estimate: ${x.toLocaleString()} SF of ${Math.round(sk).toLocaleString()} SF of wall in your sketch (${pct}%). Green: the 80–90% you reported.`; }
    wrap.querySelectorAll(".mf[data-f]").forEach(b => { const sel = b.dataset.f === floor; b.setAttribute("aria-selected", String(sel)); });
    wrap.querySelector(".es.play").textContent = playAll ? "❚❚" : "▶";
  }
  function numbers(){
    const sk = PROJECT.sketch, x = PROJECT.xactWalls[floor], lo = Math.round(sk.wallsSF*.8/10)*10, hi = Math.round(sk.wallsSF*.9/10)*10, q = GEOM.plans[key].q, n = v => Math.round(v).toLocaleString();
    qEl.querySelector("h2").textContent = `Floor ${floor} · numbers`;
    qEl.querySelector(".body").innerHTML = `<p class="intro">Your Xactimate lines next to your own DocuSketch areas. Nothing here is priced by me.</p>
      <div class="set"><span>Walls in your sketch</span><b>${n(sk.wallsSF)} SF</b></div>
      <div class="set"><span>Wall tear-out in your estimate</span><b>${x.toLocaleString()} SF · ${Math.round(x/sk.wallsSF*100)}%</b></div>
      <div class="set"><span>If 80–90% is affected</span><b>${lo.toLocaleString()}–${hi.toLocaleString()} SF</b></div>
      <div class="set"><span>Ceiling in your sketch · in estimate</span><b>${n(sk.ceilingSF)} SF · 150 SF</b></div>
      <div class="set"><span>Carpet, pad, plywood base</span><b>${n(sk.floorSF)} SF</b></div>
      <div class="set"><span>Baseboard, floor perimeter</span><b>${n(sk.perimLF)} LF</b></div>
      <div class="set"><span>Drywall panels in this model</span><b>${q.panels} panels · about ${q.wallLF} LF</b></div>
      <p class="note">Sketch areas: ${sk.source}. Plywood locations in the model are illustrative until the carpet is up. Do not scale; field measure governs.</p>`;
    openSheet(qEl);
  }
  const qEl = sheet("", "3D model");

  /* ---------- camera + loop ---------- */
  const VIEWS = [{ n:"Overview", yaw:.55, pitch:.8, dist:215, t:[0, 0, 2] }, { n:"Top", yaw:0, pitch:1.54, dist:215, t:[0, 0, 4] }, { n:"Inside", yaw:-1.08, pitch:.1, dist:27, t:[-12, 4.6, 8.6] }]; let vi = 0;
  function view(i){ vi = i % VIEWS.length; const v = VIEWS[vi]; orb.to = { yaw:v.yaw, pitch:v.pitch, dist:v.dist, tx:v.t[0], ty:v.t[1], tz:v.t[2] }; wrap.querySelector('[data-t="view"]').textContent = "View: " + v.n; }
  function frame(now){
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last)/1000 || 0); last = now;
    if(s < sTo){ s = Math.min(sTo, s + dt*(RM ? 9 : .42)); if(s >= sTo && playAll){ if(sTo < STG.length - .01) sTo = Math.min(STG.length - .001, Math.floor(sTo + .01) + .999); else playAll = false; } hud(); }
    if(orb.to){ let d = 0; for(const k in orb.to){ const dv = orb.to[k] - orb[k]; orb[k] += dv*.07; d += Math.abs(dv); } if(d < .01) orb.to = null; }
    else if(story && !RM) orb.yaw += dt*.12;
    const cp = Math.cos(orb.pitch); cam.position.set(orb.tx + Math.sin(orb.yaw)*cp*orb.dist, orb.ty + Math.sin(orb.pitch)*orb.dist, orb.tz + Math.cos(orb.yaw)*cp*orb.dist); cam.lookAt(orb.tx, orb.ty, orb.tz);
    apply(); R.render(scene, cam);
  }
  function size(){ if(!R) return; const w = wrap.clientWidth, h = wrap.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); R.setSize(w, h, false); cam.aspect = w/h; cam.fov = w < h ? 46 : 36; cam.updateProjectionMatrix(); }
  async function boot(){
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js");
    R = new THREE.WebGLRenderer({ canvas:cv, antialias:true, alpha:false }); R.outputEncoding = THREE.sRGBEncoding;
    scene = new THREE.Scene(); scene.background = new THREE.Color(0x04070C); scene.fog = new THREE.Fog(0x04070C, 190, 520);
    cam = new THREE.PerspectiveCamera(46, 1, .5, 1500);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x0c1210, .5)); const sun = new THREE.DirectionalLight(0xfff1e0, .75); sun.position.set(-90, 160, 110); scene.add(sun);
    const rim = new THREE.DirectionalLight(0xff7a2a, .35); rim.position.set(120, 60, -80); scene.add(rim);
    addEventListener("resize", size);
  }
  let drag = null, pinch = null;
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); orb.to = null; if(drag && drag.id !== e.pointerId){ pinch = { a:drag, b:{ id:e.pointerId, x:e.clientX, y:e.clientY }, d0:0, dist0:orb.dist }; return; } drag = { id:e.pointerId, x:e.clientX, y:e.clientY }; });
  cv.addEventListener("pointermove", e => {
    if(pinch){ const o = pinch.a.id === e.pointerId ? pinch.a : pinch.b; o.x = e.clientX; o.y = e.clientY; const d = Math.hypot(pinch.a.x - pinch.b.x, pinch.a.y - pinch.b.y); if(!pinch.d0) pinch.d0 = d; orb.dist = Math.max(18, Math.min(260, pinch.dist0*pinch.d0/d)); return; }
    if(!drag || drag.id !== e.pointerId) return; orb.yaw -= (e.clientX - drag.x)*.008; orb.pitch = Math.max(.08, Math.min(1.55, orb.pitch + (e.clientY - drag.y)*.006)); drag.x = e.clientX; drag.y = e.clientY; });
  const up = () => { drag = null; pinch = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); orb.dist = Math.max(18, Math.min(260, orb.dist + e.deltaY*.1)); }, { passive:false });
  wrap.addEventListener("click", e => { const b = e.target.closest("button"); if(!b) return;
    if(b.dataset.play){ playAll = !playAll; if(playAll){ if(s >= STG.length - .01){ s = 0; } sTo = Math.floor(s) + .999; } else sTo = s; hud(); }
    else if(b.dataset.i != null){ playAll = false; api.stage(+b.dataset.i); }
    else if(b.dataset.b){ api.close(true); Model.building(); }
    else if(b.dataset.f){ api.setFloor(b.dataset.f); }
    else if(b.dataset.t === "view") view(vi + 1);
    else if(b.dataset.t === "xray"){ xray = !xray; b.setAttribute("aria-pressed", String(xray)); }
    else if(b.dataset.t === "qty") numbers(); });

  const api = {
    get on(){ return on; },
    async open(f = "17", o = {}){
      story = !!o.story; floor = String(f); key = PROJECT.planOf(floor); on = true; s = o.stage || 0; sTo = s; playAll = false;
      root.classList.add("eng-on"); root.classList.toggle("eng-story", story); wrap.classList.add("on"); $(".eng-err").hidden = true;
      try { await (booted = booted || boot()); } catch(e){ $(".eng-err").hidden = false; return false; }
      size(); build(); hud(); Object.assign(orb, { yaw:.2, pitch:1.5, dist:230, tx:0, ty:0, tz:4 }); view(0); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame);
      const b = wrap.querySelector(`.mf[data-f="${floor}"]`); b && b.scrollIntoView({ inline:"center", block:"nearest" }); return true;
    },
    setFloor(f){ floor = String(f); const k = PROJECT.planOf(floor); key = k; build(); hud(); },
    /* play one stage to its end; resolves when it gets there */
    stage(i){ s = Math.max(0, Math.min(STG.length - 1, i)); sTo = s + .999; hud(); return new Promise(r => { const t = setInterval(() => { if(!on || s >= sTo){ clearInterval(t); r(); } }, 80); }); },
    look(i){ view(i); },
    close(silent){ if(!on) return; on = false; playAll = false; cancelAnimationFrame(raf); wrap.classList.remove("on"); root.classList.remove("eng-on", "eng-story"); closeSheets(); if(!silent) eng.kick = .5; },
  };
  return api;
})();
window.Eng3D = Eng3D;

/* the interior is the engineering model now; the orb only keeps the building */
{ const closeOld = Model.close.bind(Model);
  Model.open = (f, o) => { clearSubs(); return Eng3D.open(f, o); };
  Model.close = () => { if(Eng3D.on){ Eng3D.close(); root.classList.remove("model-on", "model-bld", "model-story"); eng.setTheme(THEME); eng.clearScene(); eng.become("orb", null, 900); eng.tween(k => eng.meshIn = Math.max(eng.meshIn, k), 900, eng.ease); } else closeOld(); }; }
/* =========================================================
   REPORT — the estimate summary. One data model, two outputs: the on-screen pages and the PDF.
   Plain summary first, the original Xactimate estimate as Annex A.
   ========================================================= */
/* the floor plan as a technical drawing: real wall outlines, wings, sample call-outs */
function drawPlan(c, w, h, key, { floorNo = null, dark = false, scale = 1 } = {}){
  const F = GEOM.plans[key], ink = dark ? "#DDE4E8" : "#1B2428", mut = dark ? "#8F9AA0" : "#5F6B72", or = "#F15A22";
  const J = F.lines.spine[0], view = 62, k = Math.min(w, h)/(view*2), X = x => w/2 + (x - J[0])*k, Y = y => h*.46 + (y - J[1] + 6)*k;
  c.save(); c.clearRect(0, 0, w, h); if(!dark){ c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); }
  c.beginPath(); c.rect(0, 0, w, h); c.clip();
  c.beginPath(); for(const pl of F.polys){ for(const ring of [pl.o, ...pl.h]){ ring.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); } }
  c.fillStyle = dark ? "rgba(221,228,232,.16)" : "#DCE1E4"; c.fill("evenodd"); c.strokeStyle = ink; c.lineWidth = .7*scale; c.stroke();
  const mid = n => { const [a, b] = F.lines[n]; return [(a[0] + b[0])/2, (a[1] + b[1])/2]; };
  c.font = `600 ${9*scale}px Helvetica, Arial, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
  for(const n of ["spine", "left", "right"]){ if(!F.lines[n]) continue; const [a, b] = F.lines[n];
    c.setLineDash([5*scale, 3*scale]); c.strokeStyle = or; c.lineWidth = 1.3*scale; c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); c.stroke(); c.setLineDash([]);
    const [mx, my] = mid(n), off = n === "spine" ? [44*scale, 0] : [n === "left" ? -6*scale : 6*scale, 30*scale]; const lx = X(mx) + off[0], ly = Y(my) + off[1];
    const tw = c.measureText(PROJECT.wings[n].toUpperCase()).width + 8*scale; c.fillStyle = dark ? "#04070C" : "#fff"; c.fillRect(lx - tw/2, ly - 7*scale, tw, 14*scale); c.fillStyle = or; c.fillText(PROJECT.wings[n].toUpperCase(), lx, ly); }
  const calls = [];
  if(floorNo){ (PROJECT.air[floorNo] || []).forEach(([arm, v, note]) => calls.push({ arm, t:`Air ${v.toLocaleString()} /m3${note ? ", " + note : ""}` })); if(PROJECT.moisture[floorNo]) calls.push({ arm:PROJECT.moisture[floorNo][0], t:"Moisture: " + PROJECT.moisture[floorNo][1], u:.93 }); }
  calls.forEach((cl, i) => { const ln = F.lines[PROJECT.coastalWing[cl.arm]]; if(!ln) return; const u = cl.u || .55 + i*.1, x = X(ln[0][0] + (ln[1][0] - ln[0][0])*u), y = Y(ln[0][1] + (ln[1][1] - ln[0][1])*u);
    c.fillStyle = or; c.beginPath(); c.arc(x, y, 7*scale, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = `700 ${8.5*scale}px Helvetica, Arial, sans-serif`; c.fillText(String(i + 1), x, y + .5*scale); cl.n = i + 1; });
  // scale bar (plan units are feet) and notes
  const bx = 14*scale, by = h - 16*scale; c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 1*scale; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 20*k, by); c.moveTo(bx, by - 3*scale); c.lineTo(bx, by + 3*scale); c.moveTo(bx + 10*k, by - 2*scale); c.lineTo(bx + 10*k, by + 2*scale); c.moveTo(bx + 20*k, by - 3*scale); c.lineTo(bx + 20*k, by + 3*scale); c.stroke();
  c.font = `500 ${7.5*scale}px Helvetica, Arial, sans-serif`; c.textAlign = "left"; c.fillStyle = mut; c.fillText("0        10        20 ft  ·  approximate, do not scale", bx, by - 9*scale);
  c.restore(); return calls;
}
const Report = (() => {
  const E = PROJECT.estimate26, money = v => "$" + v.toLocaleString("en-US", { minimumFractionDigits:2, maximumFractionDigits:2 }), n2 = v => v.toLocaleString("en-US", { minimumFractionDigits:2, maximumFractionDigits:2 });
  const finding = f => [...(PROJECT.air[f] || []).map(([arm, v, note]) => `Air ${v.toLocaleString()} /m³${note ? ", " + note : ""}: ${note === "normal" ? "normal" : "elevated"}`), PROJECT.swabs[f] ? `Surface ${PROJECT.swabs[f].replace(" · ", ", ")}` : "", PROJECT.labPending[f] || ""].filter(Boolean).join(". ") || "Air normal";
  const PROTO = [["Containment, airlock, negative air, HEPA scrubbers", "Priced", "650 SF, 12 scrubber-days per floor"], ["Drywall removal, walls and ceiling", "Partly", "Protocol adds 2 ft beyond visible mold or moisture"], ["HEPA vacuum, damp wipe, antimicrobial cleaning", "Priced", "12 technician hours per floor"], ["Carpet, pad and tack strip removal (Cat 3)", "Not priced", "Approved Nov 6 as a separate change order"], ["Affected plywood subfloor", "Not priced", "Quantity unknown until carpet is up"], ["Wood framing, baseboards, insulation, studs", "Not priced", "Where affected, 2 ft beyond"], ["Exploratory ceiling cavity openings", "Not priced", ""], ["Dehumidification to 50% RH, materials below 14%", "Not priced", "Desiccant billed separately"], ["HVAC isolation and cleaning by licensed contractor", "Not priced", ""], ["Clearance sampling before sealants or coatings", "By others", "Coastal criteria: air 500 /m³ max"]];
  const PLAIN = [["What", "on each of floors 2 to 6, build a contained work area with an airlock, run three air scrubbers, remove 1,340 SF of affected drywall (walls and ceiling), clean with remediation technicians and haul the debris away."], ["How it is priced", `the same eight line items on every floor, ${money(E.perFloor)} per floor, plus one performance bond for the estimate.`], ["Not in this estimate", "carpet, subfloor, framing, insulation, HVAC cleaning and reconstruction. Clearance testing is by the mold assessor, not Servpro."]];
  const sk = PROJECT.sketch, pctW = Math.round(1190/sk.wallsSF*100);

  /* ---------- on screen ---------- */
  function page(){ return `${hdr("Report", "Estimate summary", "Floors 2–6 · plain summary first, your Xactimate as Annex A.")}
    <div class="acts" style="margin:0 0 16px"><button type="button" class="go" data-pdf="1">Download the PDF</button></div>
    <section class="paper"><img src="${LOGO}" alt="SERVPRO Team Hrbek-Iglesias" class="plogo"><p class="pe">ESTIMATE SUMMARY · ${E.id}</p><h3>Hallway mold remediation, floors 2–6</h3><p class="pm">5660 Collins Ave, Miami Beach · ${E.date} · ${E.priceList}</p>
      <div class="ptotal"><small>ESTIMATE TOTAL</small><b>${money(E.total)}</b><span>5 floors · ${money(E.perFloor)} per floor · bond ${money(E.bond)}</span></div>
      ${PLAIN.map(([a, b]) => `<p><b>${a}:</b> ${b}</p>`).join("")}
      <div class="pbar">${E.cats.map(([k, v], i) => `<i style="flex:${v};background:${["#1B2428", "#F15A22", "#9AA5AB"][i]}"></i>`).join("")}</div>
      ${E.cats.map(([k, v], i) => `<p class="pl"><i style="background:${["#1B2428", "#F15A22", "#9AA5AB"][i]}"></i>${k}<span>${money(v)}</span></p>`).join("")}</section>
    <section class="paper"><p class="pe">SCOPE BY FLOOR</p><h3>The same hallway, five times</h3><canvas class="pplan" width="900" height="760" role="img" aria-label="Floor plan of the typical hallway with its three wings"></canvas>
      <p class="pm">Your sketch: ${Math.round(sk.wallsSF).toLocaleString()} SF of wall, ${Math.round(sk.ceilingSF)} SF of ceiling, ${Math.round(sk.floorSF)} SF of floor per level. The estimate removes 1,190 SF of wall (${pctW}%) and 150 SF of ceiling.</p>
      <table><thead><tr><th>Floor</th><th>Walls SF</th><th>Billed</th><th>Coastal finding</th></tr></thead><tbody>${E.floors.map(([f, w, cl, b]) => `<tr><td>${f}</td><td>${w.toLocaleString()}</td><td>${b.toLocaleString()} SF</td><td>${esc(finding(f))}</td></tr>`).join("")}</tbody></table></section>
    <section class="paper"><p class="pe">WHAT EACH FLOOR INCLUDES</p><h3>Eight line items, per floor</h3>
      ${E.lines.map(([d, pl, q, u, , , t], i) => `<div class="pline"><span><b>${i + 1}. ${d}</b><small>${pl} · ${q.toLocaleString()} ${u}</small></span><b>${n2(t)}</b></div>`).join("")}
      <div class="pline tot"><span><b>Total per floor</b></span><b>${n2(E.perFloor)}</b></div></section>
    <section class="paper"><p class="pe">ÓNIX REVIEW · BEFORE SENDING</p><h3>Four things to confirm</h3>
      ${E.flags.map(([a, b, r], i) => `<p><b>${i + 1}. ${a}.</b> ${b} <small>${r}</small></p>`).join("")}
      <h3 style="margin-top:18px">Against Coastal's protocol</h3>
      ${PROTO.map(([a, st, nn]) => `<div class="pline"><span><b>${a}</b><small>${nn}</small></span><b class="${st === "Priced" ? "ok" : st === "Not priced" ? "no" : ""}">${st}</b></div>`).join("")}</section>
    <section class="paper"><p class="pe">ANNEX A</p><h3>Your Xactimate estimate</h3><p>${E.id}, 15 pages, attached to the PDF unaltered.</p><p class="pm">${PROJECT.disclaimer}</p></section>`; }
  function after(){ const cv = pageEl.querySelector(".pplan"); if(cv) drawPlan(cv.getContext("2d"), cv.width, cv.height, "2-15", { scale:1.6 }); }

  /* ---------- the PDF ---------- */
  const A = s => String(s).replace(/[–—]/g, "-").replace(/[“”]/g, '"').replace(/’/g, "'").replace(/³/g, "3").replace(/²/g, "2").replace(/±/g, "+/-").replace(/≈/g, "about ").replace(/×/g, "x");
  async function build(){
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    const doc = new jspdf.jsPDF({ unit:"pt", format:"letter" }), W_ = 612, H_ = 792, M = 46, NT = 5 + (E.pages || 0);
    const INK = [27, 36, 40], MUT = [95, 107, 114], ORc = [241, 90, 34], LINE = [216, 222, 226], SOFT = [245, 247, 248], GRN = [30, 142, 74], RED = [200, 50, 30];
    const T = (s, x, y, { size = 9, color = INK, bold = false, align = "left", max } = {}) => { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(...color); doc.text(A(s), x, y, { align, maxWidth:max }); };
    const para = (s, x, y, w, { size = 9.4, color = INK, lead = 1.4 } = {}) => { doc.setFont("helvetica", "normal"); doc.setFontSize(size); doc.setTextColor(...color); const L = doc.splitTextToSize(A(s), w); doc.text(L, x, y); return y + L.length*size*lead; };
    const lead = (b, s, x, y, w) => { doc.setFont("helvetica", "bold"); doc.setFontSize(9.4); doc.setTextColor(...INK); doc.text(A(b + ":"), x, y); return para(s, x, y + 13, w); };
    const rule = (y, x0 = M, x1 = W_ - M, c = LINE, w = .6) => { doc.setDrawColor(...c); doc.setLineWidth(w); doc.line(x0, y, x1, y); };
    const box = (x, y, w, h, c = SOFT) => { doc.setFillColor(...c); doc.roundedRect(x, y, w, h, 5, 5, "F"); };
    let pn = 0;
    const head = title => { if(pn) doc.addPage(); pn++; doc.addImage(LOGO, "JPEG", M, 38, 74, 38); T(PROJECT.user.legal, M + 86, 52, { size:10.5, bold:true }); T("SERVPRO Team Hrbek-Iglesias  ·  P.O. Box 403517, Miami Beach FL 33140  ·  Tax ID# 81-2359759", M + 86, 65, { size:7.6, color:MUT });
      rule(84, M, W_ - M, INK, 1); T(title, M, 104, { size:8, color:ORc, bold:true }); T(`${E.id}  ·  ${E.date}`, W_ - M, 104, { size:8, color:MUT, align:"right" });
      rule(H_ - 58); T(PROJECT.disclaimer, M, H_ - 47, { size:6.2, color:MUT, max:W_ - 2*M }); T(E.id, M, H_ - 24, { size:7.5, color:MUT }); T(`Page: ${pn} of ${NT}`, W_ - M, H_ - 24, { size:7.5, color:MUT, align:"right" }); };
    // 1
    head("ESTIMATE SUMMARY"); let y = 136;
    T("Hallway mold remediation, floors 2-6", M, y, { size:21, bold:true }); y += 17; T("Fifty Six-Sixty Collins Ave Hallway  ·  5660 Collins Ave, Miami Beach, FL 33140", M, y, { size:9.5, color:MUT }); y += 26;
    [["CLIENT", "Fifty Six-Sixty Collins Ave Hallway"], ["ESTIMATOR", "Ismel Iglesias, GM / Co-owner"], ["TYPE OF ESTIMATE", "Mold"], ["PRICE LIST", E.priceList], ["DATE ENTERED", E.date], ["LICENSES", `${PROJECT.user.license} · IICRC ${PROJECT.user.iicrc}`]].forEach(([k, v], i) => { const x = M + (i % 3)*((W_ - 2*M)/3), yy = y + Math.floor(i/3)*27; T(k, x, yy, { size:6.8, color:MUT, bold:true }); T(v, x, yy + 11, { size:8.8 }); });
    y += 62; box(M, y, W_ - 2*M, 92); doc.setFillColor(...ORc); doc.rect(M, y, 4, 92, "F");
    T("ESTIMATE TOTAL", M + 20, y + 22, { size:7.5, color:MUT, bold:true }); T(money(E.total), M + 20, y + 58, { size:34, bold:true }); T("Replacement cost value = net claim  ·  no tax  ·  Annex A, p. 7", M + 20, y + 76, { size:7.8, color:MUT });
    [["FLOORS", "5"], ["PER FLOOR", money(E.perFloor)], ["PERFORMANCE BOND", money(E.bond)]].forEach(([k, v], i) => { const x = M + 290 + i*78; T(k, x, y + 30, { size:6.8, color:MUT, bold:true }); T(v, x, y + 46, { size:11.5, bold:true }); });
    y += 118; T("IN PLAIN WORDS", M, y, { size:7.5, color:ORc, bold:true }); y += 16; for(const [a, b] of PLAIN) y = lead(a, b, M, y, W_ - 2*M) + 6;
    y += 8; T("WHERE THE MONEY GOES", M, y, { size:7.5, color:ORc, bold:true }); T("Annex A, p. 10", W_ - M, y, { size:7.5, color:MUT, align:"right" }); y += 10;
    const cols = [INK, ORc, [154, 165, 171]]; let x = M; E.cats.forEach(([k, v], i) => { const w = (W_ - 2*M)*v/E.total; doc.setFillColor(...cols[i]); doc.rect(x, y, w - 2, 12, "F"); x += w; }); y += 28;
    E.cats.forEach(([k, v], i) => { const xx = M + i*(W_ - 2*M)/3; doc.setFillColor(...cols[i]); doc.rect(xx, y - 7, 7, 7, "F"); T(k, xx + 12, y, { size:8.6 }); T(`${money(v)}  ·  ${(v/E.total*100).toFixed(1)}%`, xx + 12, y + 12, { size:8.6, color:MUT }); });
    y += 36; doc.setDrawColor(...ORc); doc.setLineWidth(.8); doc.roundedRect(M, y, W_ - 2*M, 54, 5, 5, "S"); T("BEFORE THIS GOES OUT", M + 14, y + 16, { size:7.5, color:ORc, bold:true });
    para("Four items in the estimate need a second look, and Coastal's December 9 protocol asks for work this estimate does not price. Both are on page 4.", M + 14, y + 31, W_ - 2*M - 28, { size:9.2 });
    // 2
    head("SCOPE BY FLOOR"); y = 136; T("The same hallway, five times", M, y, { size:16, bold:true }); y = para("Typical floor plan, floors 2-15. The corridor has three wings. The estimate prices each floor identically.", M, y + 16, W_ - 2*M, { size:9.2, color:MUT }) + 2;
    const pc = document.createElement("canvas"); pc.width = 1500; pc.height = 1040; drawPlan(pc.getContext("2d"), pc.width, pc.height, "2-15", { scale:2.6 });
    doc.addImage(pc.toDataURL("image/jpeg", .92), "JPEG", M, y, 340, 236); doc.setDrawColor(...INK); doc.setLineWidth(.6); doc.rect(M, y, 340, 236, "S");
    const bx = M + 352, bw = W_ - M - bx; box(bx, y, bw, 236); T("FROM YOUR SKETCH, PER FLOOR", bx + 12, y + 20, { size:6.8, color:MUT, bold:true });
    [["Walls", `${Math.round(sk.wallsSF).toLocaleString()} SF`], ["Ceiling", `${Math.round(sk.ceilingSF)} SF`], ["Floor", `${Math.round(sk.floorSF)} SF`], ["Estimate, walls", `1,190 SF (${pctW}%)`], ["Estimate, ceiling", "150 SF"]].forEach(([k, v], i) => { T(k, bx + 12, y + 42 + i*32, { size:7.8, color:MUT }); T(v, bx + 12, y + 55 + i*32, { size:10.5, bold:true }); });
    para("DocuSketch grand total areas divided by floors (Annex A, p. 7).", bx + 12, y + 208, bw - 22, { size:6.8, color:MUT, lead:1.3 });
    y += 262; const C2 = [M, M + 44, M + 104, M + 186, M + 262];
    ["Floor", "Walls SF", "Tear-out billed", "Floor total", "Coastal IEC finding, Dec 9, 2026"].forEach((s, i) => T(s, C2[i], y, { size:7.2, color:MUT, bold:true })); y += 6; rule(y, M, W_ - M, INK, .8); y += 16;
    for(const [f, w, cl, b] of E.floors){ T(f, C2[0], y, { size:8.6 }); T(w.toLocaleString(), C2[1], y, { size:8.6 }); T(`${b.toLocaleString()} SF`, C2[2], y, { size:8.6 }); T(money(E.perFloor), C2[3], y, { size:8.6 }); const y2 = para(finding(f), C2[4], y, W_ - M - C2[4], { size:8.2 }); y = Math.max(y + 10, y2 - 6); rule(y); y += 16; }
    T("Performance bond", C2[2], y, { size:8.6, color:MUT }); T(money(E.bond), C2[3], y, { size:8.6, color:MUT }); y += 16; T("Total", C2[2], y, { size:9.5, bold:true }); T(money(E.total), C2[3], y, { size:9.5, bold:true }); y += 22;
    para("Walls SF are the quantities written in the estimate notes for each floor (Annex A, pp. 3-6). Findings are from Coastal Indoor Environmental Consultants' Report of Limited Moisture and Mold Assessment, revised December 9, 2026. Outside control sample: 187 spores/m3. Meter rooms on floors 3, 4 and 6 could not be accessed.", M, y, W_ - 2*M, { size:7.4, color:MUT, lead:1.35 });
    // 3
    head("WHAT EACH FLOOR INCLUDES"); y = 136; T("Eight line items, per floor", M, y, { size:16, bold:true }); y = para("Same order and columns as the Xactimate estimate, with a plain-language line under each item. Quantities and prices are unchanged.", M, y + 16, W_ - 2*M, { size:9.2, color:MUT }) + 10;
    const X3 = [M, M + 312, M + 372, M + 440, W_ - M]; T("DESCRIPTION", X3[0], y, { size:7.2, color:MUT, bold:true }); ["QTY", "REMOVE", "REPLACE", "TOTAL"].forEach((s, i) => T(s, X3[i + 1], y, { size:7.2, color:MUT, bold:true, align:"right" })); y += 6; rule(y, M, W_ - M, INK, .8); y += 17;
    E.lines.forEach(([d, pl, q, u, rm, rp, t], i) => { T(`${i + 1}.  ${d}`, X3[0], y, { size:9, bold:true }); T(`${n2(q)} ${u}`, X3[1], y, { size:9, align:"right" }); T(n2(rm), X3[2], y, { size:9, color:rm ? INK : MUT, align:"right" }); T(n2(rp), X3[3], y, { size:9, color:rp ? INK : MUT, align:"right" }); T(n2(t), X3[4], y, { size:9, bold:true, align:"right" }); T(pl, X3[0] + 15, y + 12, { size:8, color:MUT }); y += 21; rule(y); y += 16; });
    T("Total per floor", X3[3], y, { size:9.5, bold:true, align:"right" }); T(n2(E.perFloor), X3[4], y, { size:9.5, bold:true, align:"right" }); y += 22; box(M, y, W_ - 2*M, 96);
    [[`Five floors x ${n2(E.perFloor)}`, n2(E.subtotal)], ["Performance bond, required by customer (1.00 EA)", n2(E.bond)], ["Tax", "0.00"], ["Net claim", money(E.total)]].forEach(([k, v], i) => { const b = i === 3; T(k, M + 16, y + 22 + i*20, { size:b ? 11 : 9.5, bold:b }); T(v, W_ - M - 16, y + 22 + i*20, { size:b ? 11 : 9.5, bold:b, align:"right" }); });
    // 4
    head("ONIX REVIEW · BEFORE SENDING"); y = 136; T("Four things to confirm", M, y, { size:16, bold:true }); y += 24;
    E.flags.forEach(([a, b, r], i) => { doc.setFillColor(...ORc); doc.circle(M + 8, y - 3, 8, "F"); T(String(i + 1), M + 8, y, { size:9, color:[255, 255, 255], bold:true, align:"center" }); T(a, M + 26, y, { size:10, bold:true }); T(r, W_ - M, y, { size:7.5, color:MUT, align:"right" }); y = para(b, M + 26, y + 14, W_ - 2*M - 26, { size:9 }) + 8; });
    y += 6; T("Against Coastal's protocol", M, y, { size:16, bold:true }); y = para("This estimate was written to the previous protocol. Coastal's Section V, received December 9, sets the scope going forward.", M, y + 16, W_ - 2*M, { size:9.2, color:MUT }) + 8;
    T("PROTOCOL ITEM", M, y, { size:7.2, color:MUT, bold:true }); T("THIS ESTIMATE", M + 268, y, { size:7.2, color:MUT, bold:true }); T("NOTE", M + 340, y, { size:7.2, color:MUT, bold:true }); y += 6; rule(y, M, W_ - M, INK, .8); y += 14;
    for(const [a, st, nn] of PROTO){ T(a, M, y, { size:8.4 }); T(st, M + 268, y, { size:8.4, bold:true, color:st === "Priced" ? GRN : st === "Not priced" ? RED : INK }); T(nn, M + 340, y, { size:7.6, color:MUT }); y += 7; rule(y); y += 13; }
    para("\"Not priced\" items carry no dollar figure here on purpose: pricing them is the revised estimate, entered in Xactimate by the estimator. Nothing on this page changes the estimate total.", M, y + 6, W_ - 2*M, { size:8, color:MUT });
    // 5
    head("TERMS AND APPROVAL"); y = 136; T("Warranty and terms", M, y, { size:16, bold:true }); y += 22;
    for(const [h, b] of [["REMEDIATION WARRANTY", "If the final inspection or clearance testing indicates that the remediation has not been properly completed, SERVPRO will return to the property at no additional charge and perform the necessary corrective remediation work, until a final clearance report has been successfully obtained."], ["PAYMENT SCHEDULE", "0% deposit on signing. 0% after containment and demolition. 0% on completion of remediation work. 100% final payment on completion of the project and receipt of the final clearance report."], ["CREDENTIALS", "Work directed by Ismel Iglesias: IICRC WRT and CDS (Registration No. 153769, expires April 30, 2027); State of Florida Licensed Mold Remediator MRSR5459 and Licensed Mold Assessor MRSA5444 (DBPR, Chapter 468, Florida Statutes)."]]){ T(h, M, y, { size:7.5, color:ORc, bold:true }); y = para(b, M, y + 14, W_ - 2*M, { size:9.2 }) + 12; }
    T("PROTOCOL POINTS THE ESTIMATE ASKS TO CONFIRM", M, y, { size:7.5, color:ORc, bold:true }); y += 14;
    for(const b of ["Minimum 4 air changes per hour within each active containment.", "Minimum negative pressure of 5 Pa / 0.02 in. w.g., monitored and documented.", "Minimum 6-mil polyethylene for containment barriers and HVAC / opening seals.", "If more affected material is found during demolition, remediation continues beyond the initial limits, including the two-foot extension.", "Inspection and remediation of exposed wall cavities: insulation, studs / framing and concealed surfaces.", "HVAC isolation within active containments; contained bagging of demolition debris."]) y = para("·  " + b, M, y, W_ - 2*M, { size:8.8 }) + 1;
    y += 40; const half = (W_ - 2*M - 30)/2; [["Ismel Iglesias", "GM / Co-owner · SERVPRO Team Hrbek-Iglesias"], ["MTD Painting and Construction Corp.", "Reviewed and approved by"]].forEach(([a, b], i) => { const xx = M + i*(half + 30); rule(y, xx, xx + half, INK, .8); T(a, xx, y + 13, { size:9.2, bold:true }); T(b, xx, y + 25, { size:7.8, color:MUT }); T("Date", xx + half - 30, y + 13, { size:7.8, color:MUT }); });
    y += 58; box(M, y, W_ - 2*M, 44); T("ANNEX A", M + 14, y + 18, { size:7.5, color:ORc, bold:true }); T(`Xactimate estimate ${E.id}, ${E.pages} pages, unaltered, follows this page.`, M + 14, y + 32, { size:9 });
    let bytes = new Uint8Array(doc.output("arraybuffer")), annex = false;
    // Annex A: the original, untouched
    try { const res = await fetch(E.annex); if(!res.ok) throw 0; const src = await res.arrayBuffer();
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js");
      const out = await PDFLib.PDFDocument.load(bytes), ann = await PDFLib.PDFDocument.load(src), font = await out.embedFont(PDFLib.StandardFonts.HelveticaBold), pgs = await out.copyPages(ann, ann.getPageIndices());
      pgs.forEach((pg, i) => { const { width, height } = pg.getSize(); pg.drawRectangle({ x:0, y:height - 15, width, height:15, color:PDFLib.rgb(.106, .141, .157) });
        pg.drawText(`ANNEX A  ·  ORIGINAL XACTIMATE ESTIMATE  ·  ${E.id}`, { x:18, y:height - 10.5, size:7, font, color:PDFLib.rgb(1, 1, 1) }); const r = `Annex page ${i + 1} of ${pgs.length}  ·  Document page ${i + 6} of ${5 + pgs.length}`; pg.drawText(r, { x:width - 18 - font.widthOfTextAtSize(r, 7), y:height - 10.5, size:7, font, color:PDFLib.rgb(1, 1, 1) }); out.addPage(pg); });
      out.setTitle("Estimate Summary · 5660 Collins Ave hallway mold remediation, floors 2-6"); out.setAuthor(PROJECT.user.company); bytes = await out.save(); annex = true; } catch(e){ window.__annexErr = String(e && e.message || e); }
    return { bytes, annex, name:"Servpro 5660 Collins Estimate Summary Floors 2-6.pdf" };
  }
  async function download(btn){ const t0 = btn.textContent; btn.disabled = true; btn.textContent = "Building the PDF…";
    try { const { bytes, annex, name } = await build(); const url = URL.createObjectURL(new Blob([bytes], { type:"application/pdf" })), a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      logIt("Built the estimate summary PDF", annex ? "With Annex A" : "Annex A not attached"); toast(annex ? "PDF ready: 5 pages plus your Xactimate as Annex A." : "PDF ready. Annex A could not be attached here."); }
    catch(e){ toast("The PDF could not be built. Check the connection and try again."); }
    btn.disabled = false; btn.textContent = t0; }
  return { page, after, build, download };
})();
window.Report = Report;

window.__model = t => Model.draw(t);

/* =========================================================
   DOUGLAS · dewatering. Facts: RJM storm plumbing set (in the 5660 app), Class V set signed and sealed Dec 11, 2026,
   MTD emails of Dec 4 and Dec 9, Miami-Dade RER request of Dec 7. Nothing here says the permit is filed or issued.
   ========================================================= */
const YL = "255,190,80";
/* ---------- shared: the dock tour, projects, permits, and what is urgent around the orb ---------- */
async function dockTour(){
  chapter("Your thumb");
  dock.classList.add("on"); root.classList.add("dock-on"); dock.querySelectorAll("button").forEach(b => b.disabled = true);
  await say("Before the news. Everything lives under your thumb.", 300);
  for(const [k, line, sh] of [["menu", "Three dots down: your projects and the menu.", menuEl], ["home", "The little orb: home, and what is urgent.", null], ["settings", "Three across: settings. Colors too.", setEl]]){
    const b = dock.querySelector(`[data-k="${k}"]`); b.classList.add("hint");
    await say(line, 500); if(sh){ openSheet(sh); await wait(RM ? 600 : 1900); closeSheets(); await wait(350); }
    b.classList.remove("hint"); }
  await clearSubs(); dock.classList.remove("on"); root.classList.remove("dock-on");
}
const PROJECTS = PF.projects || [["5660 Collins Ave", "Hallway mold remediation · floors 2 to PH", "6 open items"], ["Sample Project A", "Water loss · drying", "quiet"], ["Sample Project B", "Fire restoration", "quiet"], ["Sample Project X", "Mold assessment", "quiet"]];
async function projects(){
  chapter("Projects");
  await say("Your projects live in that menu. Each one is its own space.", 200);
  const box = document.createElement("div"); box.className = "projlist"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = PROJECTS.map(([n, s2, b2]) => `<div class="prow"><span class="rt"><b>${esc(n)}</b><small>${esc(s2)}</small></span><i>${esc(b2)}</i></div>`).join("");
  ui.append(box);
  box.animate([{ opacity:0, transform:"translate(-50%,18px)" }, { opacity:1, transform:"translate(-50%,0)" }], { duration:RM ? 0 : 450, fill:"forwards" });
  await wait(1500); box.firstElementChild.classList.add("sel"); eng.kick = .6;
  await say("Let's open 5660 Collins. It has the most to say today.", 900);
  await box.animate([{ opacity:1, transform:"translate(-50%,0) scale(1)" }, { opacity:0, transform:"translate(-50%,-30px) scale(.9)" }], { duration:RM ? 0 : 450, fill:"forwards" }).finished;
  box.remove(); await clearSubs();
}
const PERMITS = PF.permits || [
  ["BC2628687", "Hallway remediation · master", "Issued · Nov 6", "ok", "City of Miami Beach · issued Nov 6, 2026"],
  ["BPI2650811", "Electrical scope", "Needs master revision", "warn", "City of Miami Beach · response of Nov 30, 2026"],
  ["ELSPC2601001", "Electrical sub-permit", "Applied · not issued", "warn", "Chief Electrical Inspector · Dec 10, 2026"],
  ["UP26079525", "County RER/DERM · hallway", "Linked to master", "info", "Board permit list · Dec 9, 2026"],
  ["FP0826-7612", "Fire sprinkler · ELSS", "In City review", "info", "Board permit list · Dec 9, 2026"]];
const PLINES = PF.permitLines || ["Your master permit is issued. November 6.", "Electrical is the knot. The City wants a revision to the master first.", "ELSPC2601001 still says Applied. No rough inspection until it is issued.", "No rough inspection, no closing walls. I am watching it."];
async function permits(){
  chapter("Permits"); await eng.become("orb", null, 500);
  await say(PF.permitIntro || "I also checked the permits. City and County.", 300);
  const col = { ok:GR, warn:YL, info:OR2 };
  const L = add(t => { PERMITS.forEach(([n, ti, st, kd], i) => { const k = out3(prog(t, .15 + i*.28, .5)); if(k <= 0) return; const y = H*.30 + i*50, x = 18 + (1 - k)*30, c = col[kd], rv = RM ? 1 : clamp((t - 1.3 - i*.45)*2.5);
      g.globalAlpha = k; panel(x, y, W - 36, 42, rv > 0 ? c : GY, .6);
      text(n, x + 12, y + 14, { size:12.5 }); text(ti, x + 12, y + 30, { size:10.5, rgb:"160,170,180", weight:500, font:"Inter" });
      if(rv > 0){ g.globalAlpha = k*rv; text(st, x + W - 36 - 12, y + 14, { size:11, rgb:c, align:"right", weight:600 }); }
      else for(let j = 0; j < 3; j++){ g.fillStyle = `rgba(${OR2},${.3 + .7*Math.abs(Math.sin(t*5 + j))})`; g.fillRect(x + W - 36 - 36 + j*9, y + 12, 4, 4); }
      g.globalAlpha = 1; }); });
  await wait(1300 + PERMITS.length*450);
  for(const l of PLINES) await say(l, 750);
  await out(L);
}
const ORBIT = PF.orbit || [["Permits", "1 needs you", "permits", 1], ["Schedule", "two crews", "workflow"], ["Jobs", "6 open items", "jobs"], ["Approvals", "", "approvals"]];
const Orbit = (() => { const el = document.createElement("div"); el.className = "orbit"; root.append(el);
  const POS = [[-1, -.05], [1, -.05], [-.66, 1], [.66, 1]];
  function draw(){ const o = ORB(), rx = Math.min(128, W*.335), ry = 104;
    el.innerHTML = ORBIT.map(([t, s2, k, hot], i) => `<button type="button" class="${hot ? "hot" : ""}" data-k="${k}" style="left:${o.x + POS[i][0]*rx}px;top:${o.y + POS[i][1]*ry}px"><span>${esc(t)}</span><small>${esc(k === "approvals" ? store.approvals.length + " waiting" : s2)}</small></button>`).join(""); }
  el.addEventListener("click", e => { const b = e.target.closest("button"); if(!b || running) return; openPage(b.dataset.k); });
  return { show(on){ if(on) draw(); el.classList.toggle("on", !!on); } };
})();
function syncOrbit(){ Orbit.show(dock.classList.contains("on") && !pageNow && !Model.on && !running); }

async function dwWater(){
  chapter("The water"); await eng.become("orb", null, 600);
  await say("Now the part you actually care about. The garage.", 300);
  const L = add(t => { const y0 = H*.63, w = W - 36, lvl = 20 + 9*Math.sin(t*1.1), k = clamp(t*1.2);
    g.globalAlpha = k; g.fillStyle = `rgba(${OR},.16)`; g.fillRect(18, y0 - lvl, w, lvl);
    glowLine(18, y0 - lvl, W - 18, y0 - lvl, OR2, .55, 1.4, 10); glowLine(18, y0, W - 18, y0, WH, .5, 1.6, 6);
    for(let i = 0; i < 4; i++){ const x = 18 + w*(i + .5)/4, up = .5 + .5*Math.sin(t*2 + i);
      panel(x - 20, y0, 40, 32, OR2, .75, 6); g.fillStyle = `rgba(${OR},${.25 + .25*up})`; g.fillRect(x - 18, y0 + 30 - 22*up, 36, 22*up);
      text("PIT " + (i + 1), x, y0 + 46, { size:10.5, rgb:"170,185,205", align:"center", weight:500, font:"Inter" });
      for(let j = 0; j < 3; j++){ const kk = ((t*.5 + j/3 + i*.13) % 1); g.fillStyle = `rgba(${OR2},${1 - kk})`; g.fillRect(x - 1.5, y0 + 26 - kk*(26 + lvl), 3, 3); } }
    text("LOWER GARAGE", 18, y0 - lvl - 12, { size:11.5, weight:500 }); text("high tide", W - 18, y0 - lvl - 12, { size:11, rgb:OR2, align:"right", weight:500, font:"Inter" });
    g.globalAlpha = 1; });
  C({ x:W/2, y:H*.36, value:4, size:44, color:MAINHEX, label:"existing pits · the tide comes up through them" });
  await say("High tide backs up through old cast iron. The garage floods.", 800);
  await say("DERM noticed. October 20. Pumping to the creek stopped.", 900);
  clearCounters();
  await say("So you need two things. A permanent fix. And a legal way to pump meanwhile.", 1000);
  await out(L);
}
async function dwPermanent(){
  chapter("Permanent fix");
  await say("The permanent fix is RJM's storm plumbing set. Fifteen sheets.", 400);
  const PH = [["PHASE I", "East wing", "255,96,80"], ["PHASE II", "North centre", "255,170,70"], ["PHASE III", "West wing", OR]];
  const IT = ["Overhead cast iron out, PVC in", "Underground lines relined (CIPP)", "Four pump stations replaced"];
  const L = add(t => { const bw = (W - 36 - 16)/3, y = H*.33;
    PH.forEach(([a, b, c], i) => { const k = out3(prog(t, i*.35, .6)); if(k <= 0) return; const x = 18 + i*(bw + 8);
      g.globalAlpha = k; panel(x, y + (1 - k)*20, bw, 62, c, .7, 8); text(a, x + bw/2, y + 22 + (1 - k)*20, { size:12, align:"center" }); text(b, x + bw/2, y + 42 + (1 - k)*20, { size:11, rgb:"175,188,205", align:"center", weight:500, font:"Inter" }); g.globalAlpha = 1; });
    IT.forEach((s, i) => { const k = out3(prog(t, 1.4 + i*.4, .5)); if(k <= 0) return; const yy = H*.33 + 92 + i*40; g.globalAlpha = k;
      panel(18 + (1 - k)*24, yy, W - 36, 30, OR2, .6, 8); g.fillStyle = `rgba(${OR},1)`; g.beginPath(); g.arc(34 + (1 - k)*24, yy + 15, 3.5, 0, 7); g.fill();
      text(s, 48 + (1 - k)*24, yy + 15, { size:12.5 }); g.globalAlpha = 1; }); });
  await wait(1500);
  await say("Three phases. East wing, north centre, west wing.", 700);
  await say("Cast iron out, PVC in. Underground lines relined. Four pump stations.", 900);
  await say("Permit BC2526722: last I read, still in City review.", 600);
  await say("Pancho asked if it's still active. I'd check before he asks again.", 1000);
  await out(L);
}
async function dwClassV(){
  chapter("Class V");
  await say("Meanwhile: Class V. A temporary dewatering permit from Miami-Dade.", 400);
  const ST = ["T1", "T2", "TP", "F", "AT", "FV"], LB = ["grit + oil", "settling", "pump", "5 μm bags", "turbidity", "valve"];
  let clean = 1;
  const L = add(t => { const x0 = 26, x1 = W - 26, n = ST.length, sp = (x1 - x0)/(n - 1);
    [["TT-A", H*.37], ["TT-B", H*.53]].forEach(([nm, y], r) => { const k = out3(prog(t, r*.5, .7)); if(k <= 0) return; g.globalAlpha = k;
      text(nm, x0 - 8, y - 30, { size:11.5, rgb:OR2, weight:600 }); glowLine(x0, y, x0 + (x1 - x0)*k, y, OR, .35, 3, 8);
      ST.forEach((s, i) => { const x = x0 + i*sp; panel(x - 17, y - 15, 34, 30, i === 4 ? (clean ? GR : YL) : OR2, .85, 7); text(s, x, y, { size:11.5, align:"center" });
        if(r === 1) text(LB[i], x, y + 28, { size:9.5, rgb:"165,180,200", align:"center", weight:500, font:"Inter" }); });
      for(let j = 0; j < 9; j++){ const kk = ((t*.35 + j/9 + r*.07) % 1), x = x0 + (x1 - x0)*kk; g.fillStyle = `rgba(${OR2},.95)`; g.fillRect(x - 1.5, y - 1.5, 3, 3); }
      const xv = x1, ok = clean; text(ok ? "to outfall" : "recirculates", xv, y - 30, { size:10.5, rgb:ok ? GR2 : YL, align:"right", weight:500, font:"Inter" });
      if(!ok){ g.setLineDash([4, 5]); glowLine(xv, y + 15, x0, y + 15, YL, .6, 1.4, 6); g.setLineDash([]); }
      g.globalAlpha = 1; }); });
  await wait(1300);
  C({ x:W/2, y:H*.70, value:200, suffix:" GPM", size:34, color:MAINHEX, label:"two trains · 100 GPM each" });
  await say("Two treatment trains. A hundred gallons a minute each.", 800);
  await say("Grit and oil tank. Settling tank. Bag filters at five microns.", 900);
  clean = 0; eng.kick = .5;
  await say("A turbidity sensor decides. Dirty water goes around again.", 1000);
  clean = 1;
  await say("Clean water leaves. No padlock. No operator on a chair.", 900);
  await say("All hoses and quick couplings, so it reads as temporary.", 900);
  await out(L);
}
async function dwSigned(){
  chapter("Signed");
  const IDS = PF.classV.map(s => s[0]);
  const L = add(t => { const cols = 6, cw = (W - 36)/cols, ch = 44, y0 = H*.34;
    IDS.forEach((id, i) => { const k = out3(prog(t, i*.07, .5)); if(k <= 0) return; const x = 18 + (i % cols)*cw, y = y0 + Math.floor(i/cols)*(ch + 10) + (1 - k)*26;
      g.globalAlpha = k; panel(x + 3, y, cw - 6, ch, OR2, .8, 5); text(id, x + cw/2, y + 15, { size:10, align:"center" });
      const s = clamp((t - 1.6 - i*.05)*3); if(s > 0){ g.strokeStyle = `rgba(${GR},${s})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x + cw/2 - 6, y + 31); g.lineTo(x + cw/2 - 1, y + 36); g.lineTo(x + cw/2 + 8, y + 26); g.stroke(); }
      g.globalAlpha = 1; }); });
  C({ x:W*.3, y:H*.74, value:17, size:38, color:MAINHEX, label:"sheets" });
  C({ x:W*.7, y:H*.74, value:3, size:38, color:ACC, label:"digital signatures · valid" });
  await say("Seventeen sheets. Sergio signed and sealed them on December 11.", 900);
  await say("Three digital signatures. I checked. All valid.", 900);
  await say("They're in your menu, next to the permanent set. Pinch to zoom.", 1000);
  await out(L);
}
async function dwNext(){
  chapter("Next");
  await say("Four loose ends. I'll chase them. Politely. Repeatedly.", 200);
  const ITEMS = [
    ["Class V review · CLV-20260370", "first review targets 15 business days", OR],
    ["Application number for Ms. De Torres", "she asked on Dec 7", YL],
    ["Permanent system · BC2526722", "Pancho asked: still active?", GY],
    ["Boiler #2 · cost to comply", "Pancho · Dec 8", GY],
  ];
  const L = add(t => { ITEMS.forEach(([a, b, c], i) => { const k = out3(prog(t, .2 + i*.35, .5)); if(k <= 0) return; const y = H*.30 + i*54, x = 18 + (1 - k)*30;
      g.globalAlpha = k; panel(x, y, W - 36, 44, c, .6);
      g.fillStyle = `rgba(${c},1)`; g.shadowColor = `rgba(${c},1)`; g.shadowBlur = 10 + 6*Math.sin(t*4 + i); g.beginPath(); g.arc(x + 16, y + 22, 4, 0, 7); g.fill(); g.shadowBlur = 0;
      text(a, x + 30, y + 15, { size:13 }); text(b, x + 30, y + 31, { size:11, rgb:"160,170,180", weight:500, font:"Inter" }); g.globalAlpha = 1; }); });
  await wait(2400);
  await say("And Ms. De Torres is waiting. I drafted your reply.", 300);
  kill(L); await clearSubs();
  const ap = PF.approvals[0];
  const c = document.createElement("div"); c.className = "draftcard";
  const to = document.createElement("p"); to.className = "to"; to.textContent = "To: " + ap.to + " · Re: Class V dewatering";
  const b = document.createElement("p"); b.className = "body"; b.textContent = ap.body;
  c.append(to, b); ui.append(c);
  { const r = c.getBoundingClientRect(), sr = root.getBoundingClientRect(), x = r.left - sr.left, y = r.top - sr.top;
    Dust.shape(along([[x, y], [x + r.width, y], [x + r.width, y + r.height], [x, y + r.height], [x, y]], 3.5));
    c.style.opacity = 0; await wait(RM ? 0 : 700); setTimeout(() => Dust.clearShape(), 900); }
  c.animate([{ opacity:0, transform:"translate(-50%,16px)" }, { opacity:1, transform:"translate(-50%,0)" }], { duration:450, fill:"forwards" });
  await wait(900);
  await eng.confirmButton({ text:"Approve reply", status:"Checking it's you", done:"Approved", secondary:"", onTap:() => eng.sleep(900) });
  if(store.approvals.some(x => x.id === ap.id)){ store.approvals = store.approvals.filter(x => x.id !== ap.id); logIt("Approved: " + ap.title, "To " + ap.to); persist(); badge(); }
  await c.animate([{ opacity:1, transform:"translate(-50%,0) scale(1)" }, { opacity:1, transform:"translate(-50%,0) scale(.35,.2)", offset:.45 }, { opacity:0, transform:"translate(40vw,-40vh) scale(.1) rotate(-20deg)" }],
    { duration:RM ? 0 : 1100, easing:"cubic-bezier(.5,0,.3,1)", fill:"forwards" }).finished;
  c.remove(); await clearSubs();
  await say("Nothing leaves without your yes.", 800);
  await clearSubs();
}
const DW = { water:() => play(dwWater), perm:() => play(dwPermanent), classv:() => play(dwClassV), signed:() => play(dwSigned) };

/* Plans: the permanent RJM set and the signed Class V set, as zoomable sheets. */
const Plans = (() => {
  let set = "classv", cur = null, z = 1;
  const sets = () => ({ classv:{ t:"Class V · signed", note:"Temporary dewatering · signed and sealed by the Engineer of Record on Dec 11, 2026 · no discharge before the County issues the permit", items:PF.classV },
                        perm:{ t:"Permanent · RJM", note:"Storm plumbing replacement · RJM Engineering · permit BC2526722 in City review", items:PF.permanent } });
  function page(){ const S = sets(), s = S[set]; cur = cur && s.items.some(x => x[0] === cur) ? cur : s.items[set === "classv" ? 1 : 1][0];
    return `${hdr("Plans", "Dewatering drawings", "Two sets, " + (S.classv.items.length + S.perm.items.length) + " sheets. Tap a sheet, then zoom.")}
      <div class="pseg" role="group" aria-label="Plan set">${Object.entries(S).map(([k, v]) => `<button type="button" class="${k === set ? "go" : "ghost"} small" data-pset="${k}" aria-pressed="${k === set}">${v.t}</button>`).join("")}</div>
      <div class="pview"><img id="pimg" alt="Sheet ${esc(cur)}" src="./assets/sheets/${esc(cur)}.jpg" style="width:${z*100}%"></div>
      <div class="pbar"><b id="pcap">${esc(cur)} · ${esc(s.items.find(x => x[0] === cur)[1])}</b><span><button type="button" class="ghost small" data-pz="-1" aria-label="Zoom out">−</button><button type="button" class="ghost small" data-pz="1" aria-label="Zoom in">+</button></span></div>
      <p class="note">${esc(s.note)}</p>
      ${s.items.map(([id, t]) => `<button type="button" class="job ${id === cur ? "cur" : ""}" data-sheet="${esc(id)}"><span class="rt"><b>${esc(id)}</b><small>${esc(t)}</small></span><span class="chev" aria-hidden="true">›</span></button>`).join("")}`; }
  function click(t){ if(t.dataset.pset){ set = t.dataset.pset; cur = null; z = 1; openPage("plans"); return; }
    if(t.dataset.sheet){ cur = t.dataset.sheet; z = 1; openPage("plans"); return; }
    if(t.dataset.pz){ z = Math.max(1, Math.min(5, z + (+t.dataset.pz))); const im = pageEl.querySelector("#pimg"); if(im) im.style.width = z*100 + "%"; } }
  function after(){ const v = pageEl.querySelector(".pview"); if(v) v.scrollLeft = 0; }
  return { page, click, after, open(k){ set = k; cur = null; z = 1; openPage("plans"); } };
})();

const SAYLINES = ["Your agent. Your partner.", "The one on this job who actually reads every email.", "First things first. What do you work with?", "Connected. That was the boring part.", "I read your inbox. All of 5660. You were cc'd on a lot.", "Back home. Menu's under your thumb.", "Down here, under your thumb.", "Try the colors. I don't mind.", "Before the news. Everything lives under your thumb.", "Your projects live in that menu. Each one is its own space.", "Let's open 5660 Collins. It has the most to say today.", "I'll keep reading. Someone has to.", "Around me: what is urgent on this project. One tap.", "Six players. One hallway. Let me untangle it.", "I also checked the permits. City and County.", "Three dots down: your projects and the menu.", "The little orb: home, and what is urgent.", "Three across: settings. Colors too."].concat(DG ? ["Now the part you actually care about. The garage.", "High tide backs up through old cast iron. The garage floods.", "DERM noticed. October 20. Pumping to the creek stopped.", "So you need two things. A permanent fix. And a legal way to pump meanwhile.", "The permanent fix is RJM's storm plumbing set. Fifteen sheets.", "Three phases. East wing, north centre, west wing.", "Cast iron out, PVC in. Underground lines relined. Four pump stations.", "Permit BC2526722: last I read, still in City review.", "Pancho asked if it's still active. I'd check before he asks again.", "Meanwhile: Class V. A temporary dewatering permit from Miami-Dade.", "Two treatment trains. A hundred gallons a minute each.", "Grit and oil tank. Settling tank. Bag filters at five microns.", "A turbidity sensor decides. Dirty water goes around again.", "Clean water leaves. No padlock. No operator on a chair.", "All hoses and quick couplings, so it reads as temporary.", "Seventeen sheets. Sergio signed and sealed them on December 11.", "Three digital signatures. I checked. All valid.", "They're in your menu, next to the permanent set. Pinch to zoom.", "Four loose ends. I'll chase them. Politely. Repeatedly.", "And Ms. De Torres is waiting. I drafted your reply.", "Nothing leaves without your yes."] : ["Coastal walked floors 2 to 21 on Dec 7.", "Mold on every floor they saw. Seven with bad air.", "One swab. 12.7 million. The limit is 1,000.", "Not a typo.", "The first report said 1,000.", "The revised one says 500.", "Water-damage molds: two spores and you fail.", "Now your numbers. I opened your Xactimates.", "Drywall, priced floor by floor.", "Here's your DocuSketch hallway. Same on every floor.", "You called it on Nov 23. Coastal agrees.", "Their protocol goes deeper. Check it line by line.", "Xactimate stops at the sketch. I don't.", "Your hallway, the way it's really built.", "Coastal's sample, pinned where they took it.", "Their protocol, in order. Containment first.", "Then the carpet comes out.", "You told Cristhian 80 to 90% is affected.", "Plywood, air, clearance. None of it priced yet.", "Re-price before you mobilize. Future you says thanks.", "The Fire Marshal says three floors at a time.", "I don't argue with fire.", "Crew 1 starts on 2, 3 and 4, then climbs to the Penthouse.", "Crew 2 cleans the four priority hallways: 5, 7, 17 and 20.", "Cristhian took it to the Board on December 10. It's a proposal.", "$35,000 for the desiccant. Past due.", "Pancho asked the right question. Let's answer it.", "But check month one first. It looks billed twice.", "One more thing. MTD proposed a guaranteed maximum price.", "Fixed unit prices. Verified quantities. It can only go down.", "Your Nov 20 estimate says $387,041.60. Worth one call.", "Five loose ends. I'll chase them. Politely. Repeatedly.", "And Cristhian wants a plan. I drafted your reply.", "Nothing leaves without your yes.", "AirMD is out. Coastal is in.", "And Coastal is pickier.", "Your master permit is issued. November 6.", "Electrical is the knot. The City wants a revision to the master first.", "ELSPC2601001 still says Applied. No rough inspection until it is issued.", "No rough inspection, no closing walls. I am watching it."], [PF.playersLine, PF.permitIntro].concat(PF.readLines || [], PF.permitLines || []).filter(Boolean), ["Hi ${NAME}. I'm ÓNIX.", "Ready when you are, ${NAME}.", "Welcome back, ${NAME}.", "Home. Ready when you are, ${NAME}."].map(x => x.replace("${NAME}", NAME)));
let running = false, introduced = false;
async function run(first){
  if(running) return;
  /* people who already met ÓNIX land on home */
  if(first && (store.seen || new URLSearchParams(location.search).has("home"))){ introduced = true; eng.meshIn = 1; eng.become("orb", null, 0); [...rail.children].forEach(x => x.className = "done"); rail.classList.add("idle"); showDock(true); say(`Welcome back, ${NAME}.`, 0); return; }
  running = true;
  if(first){
    eng.become("scatter", null, 0); eng.meshIn = 0;
    await eng.sleep(200); await eng.become("orb", null, 1200);
    await eng.tapToStart("Tap to meet ÓNIX");
    Vox.unlock(); Vox.prefetch(SAYLINES);
  }
  await meet();
  await dockTour();
  await connect();
  await projects();
  await read();
  await permits();
  if(DG){ await dwWater(); await dwPermanent(); await dwClassV(); await dwSigned(); await dwNext(); }
  else { await changed(); await scope(); await schedule(); await money(); await next(); }
  await eng.become("orb", null, 900);
  await say(`Ready when you are, ${NAME}.`, 300);
  await say("I'll keep reading. Someone has to.", 700);
  [...rail.children].forEach(x => x.className = "done"); rail.classList.add("idle"); chip.style.opacity = 0;
  running = false; store.seen = true; persist();
  introduced = true; showDock(true);
  await say("Around me: what is urgent on this project. One tap.", 0);
}
badge(); syncConn();
run(true);
}

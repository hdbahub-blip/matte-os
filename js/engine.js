/* Matte OS v5 — lokal lagring, progressionsmodell, rekommendationsmotor och sök.
   Elevens matteframsteg stannar på enheten (localStorage). Cup-läget använder separat spelserver för kortlivade speluppgifter. */
(function (root) {
  'use strict';
  const CORE = root.MO_CORE || (typeof require !== 'undefined' ? require('./core.js') : null);
  const S9 = root.MO_CONTENT9 || (typeof require !== 'undefined' ? require('./content9.js') : []);
  const S8 = root.MO_CONTENT8 || (typeof require !== 'undefined' ? require('./content8.js') : []);
  const VAR = root.MO_QUESTION_VARIANTS || (typeof require !== 'undefined' ? require('./question-variants.js') : null);

  /* ---------- Innehållsindex ---------- */
  const SKILLS = {};
  const byProfile = { grade9: S9, grade8: S8 };
  for (const [pid, list] of Object.entries(byProfile)) list.forEach((s, i) => {
    s.profile = pid; s.order = i;
    // normalisera guidad uppgift: regelval ligger i ro/rc
    if (s.g && s.g.type !== 'choice' && s.g.opts) { s.g.ro = s.g.opts; s.g.rc = s.g.oc; delete s.g.opts; }
    s.g.key = 'g'; s.p.forEach((p, j) => { p.key = 'p' + j; });
    SKILLS[s.id] = s;
  });
  const skillsOf = pid => byProfile[pid] || [];
  const retired8 = new Set(S8.retiredIds || []);
  // Past work remains in storage and exports; retired skills are not choices.
  const knownForHistory = (pid, id) => SKILLS[id]?.profile === pid || (pid === 'grade8' && retired8.has(id));
  const chapterSkills = (pid, chId) => skillsOf(pid).filter(s => s.ch === chId);
  const item = (sid, key) => { const s = SKILLS[sid]; if (!s) return null;
    if(/^v(0|[1-9]\d{0,6})$/.test(String(key)))return VAR?.make?.(sid,Number(String(key).slice(1)))||null;
    if(/^b(0|[1-9]\d{0,3})$/.test(String(key)))return VAR?.bank?.(sid,Number(String(key).slice(1)))||null;
    return key === 'g' ? s.g : /^p\d+$/.test(String(key)) ? s.p[Number(String(key).slice(1))]||null : null;
  };

  /* De tre "Gör själv"-uppgifterna: A → variation → baklänges/igenkänning. Resten (D/F) sparas till träning och prov. */
  function soloSet(s) {
    const pick = [], used = new Set();
    const take = pred => { const i = s.p.findIndex((p, j) => !used.has(j) && pred(p)); if (i >= 0) { used.add(i); pick.push(s.p[i]); } };
    take(p => p.lv === 'A'); take(p => p.lv === 'B'); take(p => p.lv === 'C');
    while (pick.length < 3) take(p => p.lv !== 'F'), pick.length < 3 && take(() => true);
    return pick.slice(0, 3);
  }

  /* ---------- Lagring ---------- */
  const KEY = 'matteos.v5';
  const blankTables = () => ({ v: 1, facts: {}, sessions: [] });
  const blankProfile = () => ({ name: '', attempts: [], lessons: {}, rests: {}, tests: [], tables: blankTables(), practiceNext: {}, bankNext: {}, practiceSeen: [] });
  const defaultState = () => ({ v: 5, active: null, profiles: { grade9: blankProfile(), grade8: blankProfile() }, settings: {}, created: new Date().toISOString() });
  let mem = null;
  function safeGet() { try { return root.localStorage ? root.localStorage.getItem(KEY) : null; } catch (e) { return null; } }
  function safeSet(v) { try { if (!root.localStorage) return false; root.localStorage.setItem(KEY, v); return true; } catch (e) { return false; } }
  const sanitizeSeen = src => Array.isArray(src) ? [...new Set(src.filter(v=>typeof v==='string'&&/^[a-z0-9]{14}$/.test(v)))].slice(0,30000) : [];
  function sanitize(st) {
    const d = defaultState();
    if (!st || typeof st !== 'object') return d;
    const out = { ...d, ...st, profiles: { ...d.profiles } };
    for (const pid of ['grade9', 'grade8']) {
      const p = (st.profiles && st.profiles[pid]) || {};
      out.profiles[pid] = {
        name: typeof p.name === 'string' ? p.name.slice(0, 30) : '',
        attempts: Array.isArray(p.attempts) ? p.attempts.filter(a => a && (SKILLS[a.s] || (pid === 'grade8' && retired8.has(a.s)))).slice(-3000) : [],
        lessons: p.lessons && typeof p.lessons === 'object' ? p.lessons : {},
        rests: p.rests && typeof p.rests === 'object' ? p.rests : {},
        tests: Array.isArray(p.tests) ? p.tests.slice(-50) : [],
        practiceNext: Object.fromEntries(Object.entries(p.practiceNext||{}).filter(([id,v])=>knownForHistory(pid, id)&&Number.isSafeInteger(v)&&v>=0&&v<=1000000).slice(0,100)),
        bankNext: Object.fromEntries(Object.entries(p.bankNext||{}).filter(([id,v])=>knownForHistory(pid,id)&&Number.isSafeInteger(v)&&v>=0&&v<=4096).slice(0,100)),
        practiceSeen: sanitizeSeen(p.practiceSeen),
        tables: p.tables && typeof p.tables === 'object'
          ? { v: 1, facts: p.tables.facts && typeof p.tables.facts === 'object' ? p.tables.facts : {}, sessions: Array.isArray(p.tables.sessions) ? p.tables.sessions.slice(-120) : [] }
          : blankTables()
      };
    }
    if (!['grade9', 'grade8', null].includes(out.active)) out.active = null;
    out.v = 5;
    return out;
  }
  function load() {
    if (mem) return mem;
    let st = null; const raw = safeGet();
    if (raw) { try { st = JSON.parse(raw); } catch (e) { st = null; } }
    mem = sanitize(st);
    return mem;
  }
  let storageWarningSent = false;
  function save(sync=true) {
    if(root.MO_STUDY?.canWriteLocal?.()===false){if(root.document&&typeof root.CustomEvent==='function')root.document.dispatchEvent(new root.CustomEvent('matte-os-storage-error'));return false;}
    if (!mem) return false;
    if(sync)for(const pid of ['grade9','grade8'])syncReservations(pid,mem.profiles[pid]);
    const ok = safeSet(JSON.stringify(mem));
    if (ok) { storageWarningSent = false; root.MO_STUDY?.markDirty('math'); }
    else if (!storageWarningSent) {
      storageWarningSent = true;
      if (root.document && typeof root.CustomEvent === 'function') root.document.dispatchEvent(new root.CustomEvent('matte-os-storage-error'));
    }
    return ok;
  }
  const state = () => load();
  const prof = pid => load().profiles[pid || load().active || 'grade9'];

  /* Migrering från v4 (IndexedDB 'matte-os-db' / 'kv' / 'state'): försök i ett tyst steg. */
  function migrateV4() {
    return new Promise(resolve => {
      try {
        if (!root.indexedDB || load().migratedV4) return resolve(false);
        const req = root.indexedDB.open('matte-os-db');
        req.onerror = () => resolve(false);
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('kv')) { db.close(); load().migratedV4 = true; save(); return resolve(false); }
          const tx = db.transaction('kv', 'readonly'); const g = tx.objectStore('kv').get('state');
          g.onsuccess = () => {
            const old = g.result; let n = 0;
            if (old && old.profiles) for (const pid of ['grade9', 'grade8']) {
              const op = old.profiles[pid]; if (!op || !Array.isArray(op.attempts)) continue;
              for (const a of op.attempts) if (SKILLS[a.skillId] || (pid === 'grade8' && retired8.has(a.skillId))) { prof(pid).attempts.push({ s: a.skillId, x: 'v4', ok: !!a.correct, h: a.hintsUsed || 0, m: 'v4', t: Date.parse(a.ts) || Date.now() }); n++; }
            }
            if (old && old.activeProfile && !load().active && ['grade9', 'grade8'].includes(old.activeProfile)) load().active = old.activeProfile;
            load().migratedV4 = true; save(); db.close(); resolve(n);
          };
          g.onerror = () => { db.close(); resolve(false); };
        };
        req.onupgradeneeded = () => { /* fanns inte – avbryt utan att skapa */ try { req.transaction.abort(); } catch (e) { } resolve(false); };
      } catch (e) { resolve(false); }
    });
  }

  /* ---------- Försök och nivåer ---------- */
  function record(pid, a) { // a: {s, x, ok, first, h, w, sol, m, mc}
    const p = prof(pid); p.attempts.push({ ...a, t: Date.now() }); if (p.attempts.length > 3000) p.attempts = p.attempts.slice(-2500); save();
  }
  const LEVELS = [
    { k: 0, label: 'Ej påbörjad', short: 'Ny' },
    { k: 1, label: 'Behöver stöd', short: 'Stöd' },
    { k: 2, label: 'Klarar med stöd', short: 'Med stöd' },
    { k: 3, label: 'Klarar själv', short: 'Själv' },
    { k: 4, label: 'Säker', short: 'Säker' }
  ];
  const independent = a => a.ok === true && a.first === true && !a.h && !a.sol;
  function level(pid, sid) {
    const A = prof(pid).attempts.filter(a => a.s === sid).sort((a,b)=>(a.t||0)-(b.t||0));
    if (!A.length) return 0;
    // The FIRST exposure to each authored question is the only first-try mastery evidence.
    // Replaying the same answer cannot manufacture "Klarar själv" or "Säker".
    const seen=new Set(),firstByQuestion=[];
    for(const a of A)if(typeof a.x==='string'&&a.x&&!seen.has(a.x)){seen.add(a.x);firstByQuestion.push(a);}
    const ind=firstByQuestion.filter(a=>a.m!=='guided'&&a.m!=='v4'&&independent(a));
    const solo=A.filter(a=>a.m!=='guided'&&a.m!=='v4');
    const last3=solo.slice(-3),recent=solo.slice(-4);
    const mixed=ind.some(a=>a.m==='train'||a.m==='test');
    const validTimes=ind.map(a=>Number(a.t)||0).filter(t=>t>0);
    const spaced=validTimes.length>=2&&Math.max(...validTimes)-Math.min(...validTimes)>=20*60*60*1000;
    if(ind.length>=4&&spaced&&mixed&&last3.length===3&&last3.every(independent))return 4;
    if(ind.length>=2&&recent.length&&recent.filter(independent).length/recent.length>=0.5)return 3;
    if(A.some(a=>a.ok))return 2;
    return 1;
  }
  const levelInfo = k => LEVELS[k];
  function chapterStats(pid, chId) {
    const sk = chapterSkills(pid, chId); const lv = sk.map(s => level(pid, s.id));
    return { total: sk.length, solo: lv.filter(l => l >= 3).length, started: lv.filter(l => l > 0).length, levels: lv, readiness: sk.length ? Math.round(100 * lv.reduce((p, l) => p + l, 0) / (4 * sk.length)) : 0 };
  }
  function lessonState(pid, sid) { return prof(pid).lessons[sid] || { step: 0, done: false }; }
  function setLesson(pid, sid, patch) { const p = prof(pid); p.lessons[sid] = { ...lessonState(pid, sid), ...patch, t: Date.now() }; save(); }

  /* ---------- Kalender ---------- */
  function isoWeek(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return { week: Math.ceil(((t - y0) / 86400000 + 1) / 7), year: t.getUTCFullYear() };
  }
  function now() { const o = root.__MO_NOW; return o ? new Date(o) : new Date(); }
  function schoolWeek() {
    const { week, year } = isoWeek(now());
    // Planen gäller HT-26 (v. 34–51 år 2026). Efter terminen: repetitionsläge.
    if (year < CORE.year || (year === CORE.year && week < 34)) return { week, phase: 'before' };
    if (year > CORE.year || week > 51) return { week, phase: 'after' };
    return { week, phase: 'term' };
  }
  const daysUntil = iso => { if (!iso) return null; const d = new Date(iso + 'T12:00:00'); return Math.round((d - now()) / 86400000); };

  /* ---------- Rekommendation: "Vad ska jag göra nu?" ---------- */
  function upcomingExam(pid) {
    const P = CORE.profiles[pid]; const { week, phase } = schoolWeek();
    if (phase !== 'term') return null;
    const e = P.plan.find(p => p.exam && p.w >= week);
    if (!e) return null;
    return { week: e.w, chapter: e.exam, ch: P.chapters.find(c => c.id === e.exam), inWeeks: e.w - week };
  }
  function restInfo(pid) {
    const P = CORE.profiles[pid]; const pr = prof(pid);
    return P.rests.map(r => {
      const date = (pr.rests[r.id] && pr.rests[r.id].date) || null;
      const st = chapterStats(pid, r.chapter);
      return { ...r, date, days: daysUntil(date), readiness: st.readiness, done: !!(pr.rests[r.id] && pr.rests[r.id].done) };
    }).filter(r => !r.done);
  }
  function recommend(pid) {
    const P = CORE.profiles[pid]; const { week, phase } = schoolWeek();
    const plan = P.plan.find(p => p.w === week);
    const exam = upcomingExam(pid);
    const rests = restInfo(pid);
    const urgentRest = rests.filter(r => r.days != null && r.days >= 0 && r.days <= 14).sort((a, b) => a.days - b.days)[0];
    let focus, reason;
    if (urgentRest && (!exam || exam.inWeeks * 7 > urgentRest.days)) { focus = urgentRest.chapter; reason = `${urgentRest.title} om ${urgentRest.days} dagar`; }
    else if (exam && exam.inWeeks <= 3) { focus = exam.chapter; reason = exam.inWeeks === 0 ? `Prov i ${exam.ch.name} den här veckan` : `Prov i ${exam.ch.name} vecka ${exam.week}`; }
    else {
      // kapitlet som undervisas nu (eller senast)
      const taught = skillsOf(pid).filter(s => s.w.some(w => w <= week));
      const cur = skillsOf(pid).find(s => s.w.includes(week)) || taught[taught.length - 1] || skillsOf(pid)[0];
      focus = cur.ch; reason = phase === 'term' ? `Det ni gör i skolan nu` : 'Repetition';
    }
    const sk = chapterSkills(pid, focus);
    // pågående lektion först
    const inProgress = sk.find(s => { const l = lessonState(pid, s.id); return l.step > 0 && !l.done && level(pid, s.id) < 3; });
    if (inProgress) return { kind: 'continue', skill: inProgress, chapter: focus, reason, step: lessonState(pid, inProgress.id).step, exam, plan };
    const order = phase === 'term' ? sk.filter(s => s.w[0] <= week + 1) : sk;
    const next = (order.length ? order : sk).find(s => level(pid, s.id) < 3);
    if (next) return { kind: 'lesson', skill: next, chapter: focus, reason, exam, plan };
    return { kind: 'mixed', chapter: focus, reason: reason + ' · allt grundläggande klart – blandträna', exam, plan };
  }

  /* ---------- Träningsurval ---------- */
  function shuffle(a, seed) { const r = a.slice(); let s = seed || Date.now(); for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
  // Track delivered content, not just changing ids. Historical v-keys still
  // resolve exactly as published. Reservations never count as graded answers.
  const SEEN_LIMIT=30000, BANK_LIMIT=4096, LEGACY_SCAN_LIMIT=4096;
  let seenCache=new WeakMap();
  function practiceSign(q){return VAR?.fingerprint?.(q)||'';}
  function seenFor(p) {
    let seen=seenCache.get(p);
    if(seen)return seen;
    seen=new Set(p.practiceSeen);
    for(const a of p.attempts) {
      const q=practiceSign(item(a.s,a.x));
      if(q)seen.add(q);
    }
    // Before the new release only a counter was stored for generated tasks;
    // cover even previously drawn/skipped questions, not just graded answers.
    for(const [sid,cursor] of Object.entries(p.practiceNext||{})) {
      for(let i=0;i<Math.min(cursor,LEGACY_SCAN_LIMIT);i++){
        const key=practiceSign(VAR?.make?.(sid,i));
        if(key)seen.add(key);
      }
    }
    seenCache.set(p,seen);
    return seen;
  }
  function syncReservations(pid,p) {
    let raw;
    try{raw=JSON.parse(safeGet()||'null')?.profiles?.[pid];}catch(_){}
    if(!raw)return;
    for(const [sid,n] of Object.entries(raw.bankNext||{})){
      if(Number.isSafeInteger(n)&&n>=0&&n<=BANK_LIMIT&&knownForHistory(pid,sid))p.bankNext[sid]=Math.max(p.bankNext[sid]||0,n);
    }
    const seen=seenFor(p), stored=new Set(p.practiceSeen);
    for(const sig of sanitizeSeen(raw.practiceSeen)){
      seen.add(sig);
      if(!stored.has(sig)&&p.practiceSeen.length<SEEN_LIMIT){stored.add(sig);p.practiceSeen.push(sig);}
    }
  }
  // Compare the visible numbers too. Keep IDs stable for grading and mentor replay.
  // The short numeric preference lives only while the profile object lives.
  // practiceSeen remains the durable cross-mode duplicate guard.
  const recentNumbers=new WeakMap();
  function numbers(q){
    return [...new Set((String(q.q||'').match(/\d{1,12}/g)||[]))].sort().slice(0,12);
  }
  function overlap(q,history){
    const digits=numbers(q);
    if(!digits.length)return 0;
    return history.reduce((penalty,old,i)=>{
      const shared=digits.filter(n=>old.includes(n)).length;
      return penalty+(i+1)*(shared+(shared===digits.length&&old.length===shared?40:0));
    },0);
  }
  function grant(p,sid,q){
    const sig=practiceSign(q), used=seenFor(p);
    if(!sig||used.has(sig)||p.practiceSeen.length>=SEEN_LIMIT)return null;
    used.add(sig);p.practiceSeen.push(sig);
    recentNumbers.set(p,[...(recentNumbers.get(p)||[]),numbers(q)].slice(-5));
    return {s:sid,key:q.key};
  }
  function variantDraw(pid,sid,n=1,authored=[],accept=()=>true) {
    const s=SKILLS[sid],p=prof(pid),out=[];
    if(!s||s.profile!==pid||!VAR?.supports?.(sid)||root.MO_STUDY?.canWriteLocal?.()===false)return out;
    syncReservations(pid,p);
    for(const q of authored) {
      if(out.length>=n)break;
      const x=grant(p,sid,q);if(x)out.push(x);
    }
    let i=p.bankNext[sid]||0;
    while(out.length<n&&i<BANK_LIMIT&&p.practiceSeen.length<SEEN_LIMIT){
      // Look ahead only among eligible unseen tasks. Leave skipped candidates
      // available for later rounds of the same kind, including after reload.
      const used=seenFor(p);
      let best=null,penalty=Infinity,first=-1,eligible=0;
      for(let j=i;j<BANK_LIMIT&&eligible<12;j++){
        const shape=VAR.bank(sid,j);
        if(!shape||used.has(practiceSign(shape)))continue;
        if(!accept(shape))continue;
        if(first<0)first=j;
        eligible++;
        const score=overlap(shape,recentNumbers.get(p)||[]);
        if(score<penalty){best={shape,j};penalty=score;}
        if(!score)break;
      }
      i=first<0?BANK_LIMIT:first;
      if(!best)break;
      const x=grant(p,sid,best.shape);
      if(!x)break;
      if(best.j===i)i++;
      out.push(x);
    }
    p.bankNext[sid]=i;
    return out;
  }
  function readyToTrain(pid,sid){
    const L=lessonState(pid,sid);
    return !!(L.introSeen||L.done||L.step>0||level(pid,sid)>=3);
  }
  function trainingSet(pid, opts) {
    const n=Math.max(1,Math.min(30,Number(opts?.n)||5));
    let pool=opts?.skill?[SKILLS[opts.skill]].filter(s=>s?.profile===pid):chapterSkills(pid,opts?.chapter);
    if(!opts?.skill&&opts?.learnedOnly)pool=pool.filter(s=>readyToTrain(pid,s.id));
    if(opts?.skills){const wanted=new Set(opts.skills);pool=skillsOf(pid).filter(s=>wanted.has(s.id));}
    const ranked=pool.map(s=>({s,l:level(pid,s.id),
      t:Math.max(0,...prof(pid).attempts.filter(a=>a.s===s.id).map(a=>a.t||0))}))
      .sort((a,b)=>a.l-b.l||a.t-b.t);
    const picks=[];
    while(picks.length<n&&ranked.length){
      let advanced=false;
      for(const {s} of ranked){
        if(picks.length>=n)break;
        const fresh=variantDraw(pid,s.id,1,[],opts?.openOnly?q=>q.type==='num'||q.type==='expr':undefined)[0];
        if(fresh){picks.push(fresh);advanced=true;}
      }
      if(!advanced)break;
    }
    if(pool.length&&!save())return [];
    // In a single moment, consecutive variants use different reasoning paths.
    return pool.length<=1?picks:shuffle(picks,Date.now()%9973);
  }
  function guidedFresh(pid,sid) {
    const s=SKILLS[sid];if(!s||s.profile!==pid)return null;
    const x=variantDraw(pid,sid,1,[s.g])[0];if(!save())return null;
    return x?item(x.s,x.key):null;
  }
  function soloFresh(pid,sid) {
    const x=variantDraw(pid,sid,3);if(!save())return [];
    return x.map(y=>item(y.s,y.key));
  }
  function assessmentQuestion(pid,sid,mode,extra=false){
    const s=SKILLS[sid]; if(!s||s.profile!==pid)return null;
    const levels=mode==='prov'?['F','D']:['C','B'];
    const authored=s.p.filter(p=>levels.includes(p.lv)).sort((a,b)=>levels.indexOf(a.lv)-levels.indexOf(b.lv));
    const x=variantDraw(pid,sid,1,extra?[]:authored)[0];
    return x?{...x,item:item(x.s,x.key)}:null;
  }
  function testSet(pid,chId,n) {
    const sk=chapterSkills(pid,chId);
    const picks=sk.slice(0,n||sk.length).map(s=>assessmentQuestion(pid,s.id,'prov')).filter(Boolean);save();
    return shuffle(picks,Date.now()%7919);
  }

  /* ---------- Sök (elevens egna ord → rätt moment) ---------- */
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9²³ ]/g, ' ');
  const SYN = { triangel: ['pythagoras', 'vinkel'], sida: ['pythagoras', 'katet', 'hypotenusa'], snett: ['pythagoras'], diagonal: ['pythagoras', 'rymddiagonal'], rabatt: ['procent', 'forandringsfaktor'], rea: ['procent', 'rabatt'], ranta: ['upprepad', 'forandringsfaktor'], hojning: ['forandringsfaktor', 'okning'], minus: ['negativa', 'parentes'], boll: ['klot'], burk: ['cylinder'], strut: ['kon'], karta: ['skala'], ritning: ['skala'], modell: ['skala', 'volymskala'], liter: ['volym', 'enheter'], kvadratmeter: ['area', 'enheter'], hjul: ['omkrets', 'cirkel'], pizza: ['cirkel', 'area', 'sektor'], okant: ['ekvation'], tal: [], rakna: [], hur: [], man: [], raknar: [], med: [], och: [], i: [], en: [], ett: [], pa: [], av: [] };
  function search(pid, q) {
    const words = fold(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const res = [];
    for (const s of skillsOf(pid)) {
      const hay = fold([s.title, s.sub, s.kw, s.f.name, (s.cue || []).join(' '), s.f.when].join(' '));
      let score = 0, hits = 0;
      for (const w of words) {
        const alts = [w, ...(SYN[w] || [])]; if (SYN[w] && SYN[w].length === 0 && words.length > 1) continue;
        let best = 0;
        for (const a of alts) {
          if (fold(s.title).includes(a)) best = Math.max(best, a === w ? 6 : 3);
          else if (new RegExp('(^|\\s)' + a).test(hay)) best = Math.max(best, a === w ? 4 : 2);
          else if (a.length >= 4 && hay.includes(a.slice(0, Math.max(4, a.length - 2)))) best = Math.max(best, 1);
        }
        if (best) hits++; score += best;
      }
      if (score > 0) res.push({ s, score: score + hits * 2 });
    }
    return res.sort((a, b) => b.score - a.score).slice(0, 8).map(r => r.s);
  }

  /* ---------- Backup ---------- */
  function exportData() {
    const knep = root.MOKnep && typeof root.MOKnep.exportData === 'function' ? root.MOKnep.exportData() : null;
    return JSON.stringify({ app: 'matte-os', v: 5, exported: new Date().toISOString(), state: load(), knep }, null, 1);
  }
  function importData(text) {
    let obj; try { obj = JSON.parse(text); } catch (e) { return { ok: false, msg: 'Filen kunde inte läsas. Välj en fil som heter matte-os-…json.' }; }
    const st = obj && obj.app === 'matte-os' ? obj.state : (obj && obj.profiles ? obj : null);
    if (obj?.knep && (obj.knep.v !== 1 || !obj.knep.profiles)) return { ok: false, msg: 'Minnesknep-delen i säkerhetskopian är inte giltig. Inget har återställts.' };
    if (!st) return { ok: false, msg: 'Det här ser inte ut som en Matte OS-säkerhetskopia.' };
    // v4-format (attempts med skillId) stöds också
    for (const pid of ['grade9', 'grade8']) {
      const p = st.profiles && st.profiles[pid];
      if (p && Array.isArray(p.attempts)) p.attempts = p.attempts.map(a => a.skillId ? { s: a.skillId, x: 'v4', ok: !!a.correct, h: a.hintsUsed || 0, m: 'v4', t: Date.parse(a.ts) || Date.now() } : a);
    }
    const previous = mem || load();
    mem = sanitize(st);
    if (!save(false)) { mem = previous; return { ok: false, msg: 'Kunde inte skriva återställningen till enheten. Tidigare framsteg har behållits.' }; }
    if (obj?.knep && root.MOKnep && typeof root.MOKnep.importData === 'function') root.MOKnep.importData(obj.knep);
    const n = mem.profiles.grade9.attempts.length + mem.profiles.grade8.attempts.length;
    return { ok: true, msg: `Återställt. ${n} sparade svar lästes in.` };
  }
  function resetProfile(pid) { load().profiles[pid] = { ...blankProfile(), name: prof(pid).name }; save(false); }

  const API = { CORE, SKILLS, skillsOf, chapterSkills, item, soloSet, soloFresh, guidedFresh, variantDraw, assessmentQuestion, readyToTrain, state, prof, save, load, sanitize, migrateV4, record, level, levelInfo, LEVELS, chapterStats, lessonState, setLesson, isoWeek, schoolWeek, upcomingExam, restInfo, recommend, trainingSet, testSet, search, exportData, importData, resetProfile, daysUntil, now, independent, _reset: () => { mem = null; seenCache=new WeakMap(); } };
  root.MOEngine = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);

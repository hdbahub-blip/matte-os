/* Matte OS v5 — gränssnitt. Vanilla JS, inga beroenden, fungerar offline. */
(function () {
  'use strict';
  const E = window.MOEngine, M = window.MOMath, V = window.MOVis, CORE = window.MO_CORE, T = window.MOTables;
  const esc = M.esc, R = M.rich, TX = M.texBlock, SIMPLE = window.MOSimple;
  const app = document.getElementById('app');
  // Keep the canonical URL after a one-time cache-safe recovery navigation.
  try {
    const u=new URL(location.href);
    if(u.searchParams.has('app_refresh')){
      u.searchParams.delete('app_refresh');
      history.replaceState(null,'',u.pathname+u.search+u.hash);
    }
  }catch(_){}
  const LOOK='matteos.appearance.v1';
  const mode=()=>{try{return localStorage.getItem(LOOK)==='dark'?'dark':'light'}catch{return 'light'}};
  const setMode=v=>{try{localStorage.setItem(LOOK,v)}catch{}document.documentElement.dataset.mode=v};
  const sheetRoot = document.getElementById('sheet');
  const UI = { fopen: new Set(), fq: '', ex: null, lesson: null, run: null, micro: null, sheet: null, confirmReset: false, lessonFrom: '#/', runFrom: '#/trana', previousFocus: null };

  /* ---------- ikoner ---------- */
  const svgI = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    search: svgI('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    home: svgI('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>'),
    book: svgI('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/><path d="M9 8h6"/>'),
    pen: svgI('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
    close: svgI('<path d="M6 6l12 12M18 6 6 18"/>'),
    back: svgI('<path d="M15 5l-7 7 7 7"/>'),
    chev: svgI('<path d="M9 5l7 7-7 7"/>', 'width="18" height="18"'),
    check: svgI('<path d="M5 12.5 10 17l9-10"/>', 'stroke-width="2.6"'),
    f: svgI('<path d="M14 4h-2a3 3 0 0 0-3 3v13"/><path d="M6 11h7"/><path d="M15 14l5 5M20 14l-5 5"/>'),
    cal: svgI('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>'),
    flag: svgI('<path d="M5 21V4h11l-2 4 2 4H5"/>'),
    gear: svgI('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
    grid: svgI('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'),
    people: svgI('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>')
  };

  /* ---------- hjälpare ---------- */
  const signedLearner=()=> (window.MO_STUDY?.profile?.()||window.MO_STUDY?.offlineProfile?.())?.role==='learner';
  const pid = () => { const p=window.MO_STUDY?.profile?.()||window.MO_STUDY?.offlineProfile?.(); return p?.role==='learner'&&['grade8','grade9'].includes(p.grade)?p.grade:E.state().active; };
  const accountLink = () => signedLearner() ? '<a class="quick-logout" href="study/?logout=1" aria-label="Logga ut från Matte OS">Logga ut</a>' : window.MO_STUDY?.profile?.()?.role==='mentor'?'<a class="quick-login" href="foralder/" aria-label="Öppna mentoröversikten">Min mentorvy</a>':'<a class="quick-login" href="study/" aria-label="Logga in på Matte OS">Logga in</a>';
  const P = () => CORE.profiles[pid()];
  const go = h => { if (location.hash === h) render(); else location.hash = h; };
  const chName = chId => { for (const p of Object.values(CORE.profiles)) { const c = p.chapters.find(c => c.id === chId); if (c) return c.name; } return ''; };
  const toast = msg => { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };
  const visHTML = spec => { const s = V.render(spec); return s ? `<div class="vis">${s}</div>` : ''; };
  const lvl = (sid) => { const k = E.level(pid(), sid); return `<span class="lvl l${k}">${E.levelInfo(k).label}</span>`; };
  const segBar = levels => `<div class="seg" aria-hidden="true">${levels.map(l => `<i class="l${l}"></i>`).join('')}</div>`;
  const displayName = id => { const n = E.prof(id).name; return n ? n : CORE.profiles[id].label; };
  function applyTheme() { document.documentElement.dataset.mode=mode();document.documentElement.dataset.theme = pid() ? CORE.profiles[pid()].theme : 'burgundy'; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#f6f1e9'; }

  /* ---------- skal ---------- */
  function shell(content, tab) {
    const p = pid();
    return `<header class="top"><div class="top-in">
      <button class="brand" data-a="nav" data-h="#/" aria-label="Matte OS – start"><span class="brand-m">M</span><span class="brand-t">MATTE OS</span></button>
      <button class="icon-btn" data-a="appearance" title="Växla nattläge" aria-label="${mode()==="dark"?"Ljust läge":"Nattläge"}" aria-pressed="${mode()==="dark"}"><span aria-hidden="true">${mode()==="dark"?"☀":"☾"}</span></button>
      ${signedLearner() ? `<a class="chip-btn" href="study/" aria-label="Mitt konto och synk"><span class="av">${esc(CORE.profiles[p].short)}</span><span class="n">Mitt konto</span></a>` : `<button class="chip-btn" data-a="profile" aria-label="Välj lokal övningsprofil"><span class="av">${esc(CORE.profiles[p].short)}</span>${E.prof(p).name ? `<span class="n">${esc(E.prof(p).name)}</span>` : ''}</button>`}
      ${accountLink()}
    </div></header>
    <main id="main">${content}</main>
    <nav class="nav" aria-label="Välj ämne eller spel"><div class="nav-in ux-dock">
      <button data-a="nav" data-h="#/" ${tab==='home'?'aria-current="page"':''}><span class="ux-nav-icon">⌂</span><span>Start</span></button>
      <button data-a="nav" data-h="#/trana" ${tab!=='home'&&!/^#\/installningar/.test(location.hash)?'aria-current="page"':''}><span class="ux-nav-icon">∑</span><span>Matte</span></button>
      <a href="lara/#/studio/sv"><span class="ux-nav-icon">S</span><span>Svenska</span></a>
      <a href="lara/#/studio/en"><span class="ux-nav-icon">E</span><span>Engelska</span></a>
      <a href="lara/#/spel"><span class="ux-nav-icon">◈</span><span>Spela</span></a>
    </div></nav>`;
  }
  function focusShell(content, { title, sub, steps, cur, exit = '#/', formula }) {
    const bar = steps ? `<div class="steps" aria-hidden="true">${Array.from({ length: steps }, (_, i) => `<i class="${i < cur ? 'on' : i === cur ? 'cur' : ''}"></i>`).join('')}</div>` : '';
    return `<header class="fbar"><div class="fbar-in">
      <button class="focus-back" data-a="exit" data-h="${exit}" aria-label="Avsluta och gå tillbaka">${I.back}<span>Tillbaka</span></button>
      <div class="ttl"><small>${esc(sub || '')}</small><b>${esc(title || '')}</b>${bar}</div>
      ${formula ? `<button class="icon-btn" data-a="formula" data-sid="${formula}" aria-label="Visa formelkort">${I.f}</button>` : ''}
      ${signedLearner() ? `<a class="chip-btn ux-focus-profile" href="study/" aria-label="Mitt konto och synk"><span class="av">${esc(CORE.profiles[pid()].short)}</span></a>` : `<button class="chip-btn ux-focus-profile" data-a="profile" aria-label="Välj lokal övningsprofil"><span class="av">${esc(CORE.profiles[pid()].short)}</span></button>`}
      ${accountLink()}
    </div></header><main id="main" class="focus">${content}</main>`;
  }

  /* ================= HEM ================= */
  // The directory contains public study routes only. Never index a pupil's writing.
  const finder = '<div class="mo-find" role="search"><input type="search" id="mo-find" autocomplete="off" maxlength="70" aria-label="Hitta en övning" aria-controls="mo-hits" placeholder="Sök ämne eller övning"><div id="mo-hits" aria-live="polite"></div></div>';
  function matches(q){
    const norm=s=>s.toLocaleLowerCase('sv').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const words=norm(q).trim().split(/\s+/);
    const links=[
      ['Skoluniform · text och källor','lara/#/studio/sv/skoluniform/text','svenska skriva argumenterande uppsats'],
      ['Skoluniform · tal','lara/#/studio/sv/skoluniform/tal','presentera talmanus muntligt svenska'],
      ['Skoluniform · duell','lara/#/studio/sv/skoluniform/duell','debatt spela kompis två motargument'],
      ['Skrivverkstad · svenska','lara/#/studio/sv/area/Skriva','skriva argumenterande texter'],
      ...(pid()==='grade8'?[['Dagbok','lara/dagbok.html','svenska skriva']]:[]),
      ['Svenska · ord','lara/#/ord/sv','ordjakten luckor glosor'],
      ['Engelska · ord','lara/#/ord/en','word quest glosor'],
      ['Svenska · läsning','lara/#/texter/sv','läsförståelse text'],
      ['Engelska · läsning','lara/#/texter/en','läsförståelse text'],
      ['Engelska · skriva','lara/#/studio/en/area/Writing','write engelska'],
      ['Engelska · tala','lara/speaking-lab.html','speak quest muntligt presentation'],
      ['Debattspelet','lara/debatt.html','spela samtal för emot'],
      ['Tabeller','#/tabell/home','multiplikation gånger'],
      ['Minnesknep','#/knep','repetition hjälp'],
      ['Plugga smart','smart/','studieteknik'],
      ['Cup','#/cup','kompis spel två'],
      ['Spela tillsammans','tillsammans/','kompis spel två'],
      ['Konto och synk','study/','profil hjälp'],
      ['Inställningar','#/installningar','säkerhetskopia'],
      ...P().chapters.flatMap(c=>[[c.name,'#/k/'+c.id,'matte lär dig'],['Prov · '+c.name,'prov/?g='+pid()+'&ch='+c.id,'diagnos matte']]),
      ...E.restInfo(pid()).map(r=>[r.title,'#/rest/'+r.id,'restprov'])
    ];
    return links.filter(([label,,tags])=>words.every(w=>norm(label+' '+tags).includes(w)))
     .concat(E.search(pid(),q).map(s=>[s.title,'#/l/'+s.id+'/0'])).slice(0,8);
  }
  app.addEventListener('input',e=>{
    if(e.target.id!=='mo-find')return;
    const q=e.target.value.trim(),out=document.getElementById('mo-hits');
    const items=q?matches(q):[];
    out.innerHTML=!q?'':items.length?items.map(([t,h])=>'<a href="'+esc(h)+'">'+esc(t)+' <span aria-hidden="true">→</span></a>').join(''):'<p>Inga träffar. Prova ett kortare ord.</p>';
  });
  app.addEventListener('keydown',e=>{
    if(e.target.id==='mo-find'&&e.key==='Enter'){e.preventDefault();document.querySelector('#mo-hits a')?.click();}
  });

  function viewHome() {
    const p = pid(), pr = P(), rec = E.recommend(p), sw = E.schoolWeek();
    const plan = pr.plan.find(x => x.w === sw.week);
    const exam = E.upcomingExam(p);
    const rests = E.restInfo(p);
    let ctx = sw.phase === 'term' ? `<span>Vecka ${sw.week}${plan ? ' · ' + esc(plan.a) : ''}</span>` : `<span>Vecka ${sw.week} · repetition</span>`;
    if (exam) ctx += `<span class="pill">${I.flag.replace('<svg', '<svg width="14" height="14"')} Prov ${esc(exam.ch.name)} v. ${exam.week}${exam.inWeeks === 0 ? ' · denna vecka' : exam.inWeeks === 1 ? ' · nästa vecka' : ` · om ${exam.inWeeks} veckor`}</span>`;

    let hero;
    if (rec.kind === 'mixed') {
      hero = `<div class="card hero"><div class="hero-body">
        <p class="eyebrow">Nästa steg</p><h2>Blandträning: ${esc(chName(rec.chapter))}</h2>
        <p class="mut">${esc(rec.reason)}. Fem blandade frågor – du väljer metod själv, precis som på provet.</p>
        <button class="btn block" data-a="startTrain" data-ch="${rec.chapter}">Starta 5 frågor</button></div></div>`;
    } else {
      const s = rec.skill, ls = E.lessonState(p, s.id), k = E.level(p, s.id);
      const cont = rec.kind === 'continue';
      const label = cont ? `Fortsätt · steg ${Math.max(1, Math.min(ls.step, 3))} av 3` : k > 0 ? 'Fortsätt öva' : 'Börja';
      hero = `<div class="card hero">
        <div class="hero-vis">${V.render(s.cvis)}</div>
        <div class="hero-body">
          <p class="eyebrow">Nästa steg · ${esc(chName(s.ch))}</p>
          <h2>${esc(s.title)}</h2>
          <p class="mut small" style="margin-bottom:14px">${esc(rec.reason)} · ca 10 min · ${E.levelInfo(k).label.toLowerCase()}</p>
          <button class="btn block" data-a="nav" data-h="#/l/${s.id}/${cont ? ls.step : 0}">${label}</button>
        </div></div>`;
    }
    const chId = rec.chapter, st = E.chapterStats(p, chId);
    const progress = `<button class="tap" data-a="nav" data-h="#/k/${chId}">
      <div style="flex:1;min-width:0"><div class="row between" style="margin-bottom:8px"><span class="t">${esc(chName(chId))}</span><span class="s">${st.solo} av ${st.total} klarar du själv</span></div>${segBar(st.levels)}</div>
      <span class="chev">${I.chev}</span></button>`;
    const restCards = rests.map(r => `<button class="tap" data-a="nav" data-h="#/rest/${r.id}">
      <div><div class="t">${esc(r.title)}</div><div class="s">${r.date ? (r.days < 0 ? 'datum passerat' : r.days === 0 ? 'idag' : `om ${r.days} dagar`) : 'Lägg till provdatum (valfritt)'}</div></div>
      <span class="chev">${I.chev}</span></button>`).join('');
    const lookup = `<button class="tap" data-a="search"><span style="color:var(--muted)">${I.search.replace('<svg', '<svg width="20" height="20"')}</span><div><div class="t">Slå upp en formel</div><div class="s">t.ex. "cirkel area" eller "triangel sida"</div></div></button>`;
    const planHtml = `<details class="fold"><summary>${I.cal.replace('<svg', '<svg width="20" height="20"')} Veckoplanen</summary><div class="in plan">${pr.plan.map(x => `<div class="${x.w === sw.week ? 'cur' : ''} ${x.exam ? 'exam' : ''}"><span class="w">v.${x.w}</span><span><span class="a">${esc(x.a)}</span><br><span class="d">${esc(x.d)}</span></span></div>`).join('')}</div></details>`;
    const hi = (() => { const h = E.now().getHours(); return h < 10 ? 'God morgon' : h < 17 ? 'Hej' : 'God kväll'; })();
    const nm = E.prof(p).name;
    // A school-week change must never bury a paused lesson. Recommendation for the
    // current syllabus can still be accessed under optional activities.
    const paused=Object.entries(E.prof(p).lessons||{})
      .filter(([sid,ls])=>E.SKILLS[sid]?.profile===p && ls && Number(ls.step)>0
         && !ls.done && E.level(p,sid)<3)
      .sort((a,b)=>(Number(b[1].t)||0)-(Number(a[1].t)||0))[0];
    const pausedSkill=paused&&E.SKILLS[paused[0]];
    const pausedStep=paused?Math.max(1,Math.min(3,Number(paused[1].step)||1)):0;
    const resumeOutside=rec.kind!=='continue'&&pausedSkill
      ? `<div class="card hero"><div class="hero-body"><p class="eyebrow">Fortsätt där du var</p>
          <h2>${esc(pausedSkill.title)}</h2>
          <p class="mut small">Den påbörjade lektionen finns kvar även när skolans vecka ändras.</p>
          <button class="btn block" data-a="nav" data-h="#/l/${pausedSkill.id}/${pausedStep}">Fortsätt · steg ${pausedStep} av 3</button>
        </div></div>`
      : '';
    // The paused lesson was calculated previously but never rendered.
    // Exactly one primary next action: resume first; otherwise a fresh subject
    // need; otherwise the ordinary maths plan. No competing hero stacks.
    let crossAdvice=null;
    try{
      const study=window.MO_STUDY,model=window.MO_PARENT_MODEL,helper=window.MO_LEARNER_FEEDBACK;
      if(signedLearner()&&study?.canWriteLocal?.()===true&&model?.readLocal&&helper?.assess)
        crossAdvice=helper.assess(model.readLocal(p,localStorage));
    }catch{crossAdvice=null;}
    const deep=new Set(['../lara/#/studio/sv','../lara/#/studio/en','../lara/#/texter/sv','../lara/#/texter/en','../lara/#/ord/sv','../lara/#/ord/en','../lara/#/spel']);
    const crossHref=crossAdvice?.state==='practice'&&deep.has(crossAdvice.href)?crossAdvice.href.slice(3):null;
    const crossArea=/\/en(?:$|\/)/.test(crossHref||'')?'Engelska':/\/sv(?:$|\/)/.test(crossHref||'')?'Svenska':'Språk och ord';
    const crossHero=crossHref?'<div class="card hero mo-cross-hero"><div class="hero-body"><p class="eyebrow">Aktuellt nästa steg · '+crossArea+'</p><h2>'+esc(crossAdvice.title)+'</h2><p class="mut small">'+esc(crossAdvice.tip)+'</p><a class="btn block" href="'+esc(crossHref)+'">Öppna övningen</a></div></div>':'';
    const chosenHero=resumeOutside||crossHero||hero;
    const guidance=window.MO_LEARN_INSIGHTS?.forStudent(E.prof(p).attempts,E.SKILLS);
    const guidanceCard=guidance?.state==='practice'&&guidance.skillId&&E.SKILLS[guidance.skillId]
      ? `<aside class="mo-study-nudge" aria-label="Personlig repetition"><div><span class="mo-nudge-label">DITT FOKUS JUST NU</span><strong>${esc(guidance.title)}</strong><p>${esc(guidance.body)}</p></div><button type="button" class="btn sm ghost" data-a="${['f8-expressions','f8-equations'].includes(guidance.skillId)?'startMicro':'startTrain'}" data-sid="${esc(guidance.skillId)}">${['f8-expressions','f8-equations'].includes(guidance.skillId)?'Prova 2 nya':'Öva momentet'}</button></aside>` : '';
    return shell(`<section class="ux-landing" aria-label="Välj vad du vill studera">
      <p class="ux-kicker">Årskurs ${p==="grade8"?"8":"9"} · ${signedLearner()?"Elevkonto":"Utan konto"}</p>
      <h1>${nm ? `Hej, ${esc(nm)}!` : "Vad vill du göra?"}</h1>
      ${finder}
      <div class="mo-feature"><a href="lara/#/studio/sv/skoluniform/text"><svg viewBox="0 0 64 58" width="56" height="52" aria-hidden="true"><g transform="rotate(-9 30 25)"><path fill="#ffe59e" d="M5 10Q5 4 13 4H42Q50 4 50 12V28Q50 36 42 36H24L12 46V36Q5 36 5 28Z"/><path stroke="#203556" stroke-width="4" stroke-linecap="round" d="M15 15h24m-24 9h14"/></g><path fill="#aedef1" stroke="#203556" stroke-width="2" d="M28 34Q28 27 35 27H55Q62 27 62 34V43Q62 49 55 49V56L45 49H35Q28 49 28 43Z"/><path stroke="#203556" stroke-width="4" stroke-linecap="round" d="M37 38h.1m8 0h.1m8 0h.1"/></svg><span><strong>Skoluniform</strong><small>Text, tal och svar</small></span></a><a href="lara/#/studio/sv/skoluniform/duell" aria-label="Spela duell om skoluniform">Duell ↗</a></div>
      <div class="ux-tiles">
        <button class="ux-tile ux-math" data-a="nav" data-h="#/trana"><span class="ux-tile-mark" aria-hidden="true">∑</span><strong>Matte</strong><small>Lär dig och träna</small></button>
        <a class="ux-tile ux-swedish" href="lara/#/studio/sv"><span class="ux-tile-mark" aria-hidden="true">S</span><strong>Svenska</strong><small>Läs, skriv och tala</small></a>
        <a class="ux-tile ux-english" href="lara/#/studio/en"><span class="ux-tile-mark" aria-hidden="true">E</span><strong>Engelska</strong><small>Read, write, speak</small></a>
        <a class="ux-tile ux-play" href="lara/#/spel"><span class="ux-tile-mark" aria-hidden="true">◈</span><strong>Spela & upptäck</strong><small>Själv eller ihop</small></a>
      </div>
      <div class="mo-home-next">${chosenHero}${crossHero?'':guidanceCard}</div>
      ${window.MO_STUDY?.hasLegacy?.() ? `<a class="ux-legacy-link" href="study/">Tidigare övningar är säkert sparade separat. Läs mer.</a>` : ''}
      ${KNEP && KNEP.dueCount() ? `<a class="tap knep-home ux-memory-nudge" href="#/knep"><div><div class="t">Minnesknep · ${KNEP.dueCount()} att minnas</div><div class="s">En kort minnesfråga väntar.</div></div><span class="chev">${I.chev}</span></a>` : ''}
    </section>
    <details class="ux-more"><summary>Fler matteövningar och verktyg <span aria-hidden="true">＋</span></summary>
      <div class="ux-more-grid">
        <a href="#/formler"><strong>Lär dig matte</strong><small>Förklaringar och exempel</small></a>
        <a href="#/trana"><strong>Välj matteuppgift</strong><small>Kapitel och träning</small></a>
        <a href="#/tabell/home"><strong>Tabellarenan</strong><small>Multiplikation och dueller</small></a>
        <a href="#/cup"><strong>Cup</strong><small>Spela på olika mobiler</small></a>
        <a href="#/knep"><strong>Minnesknep</strong><small>Träna minnet</small></a>
        <button data-a="search"><strong>Sök i matten</strong><small>Hitta en regel eller formel</small></button>
      </div><details class="fold"><summary>Planering och prov</summary><div class="in">${progress}${restCards}${lookup}${planHtml}</div></details>
      <a class="ux-settings-link" href="#/installningar">Inställningar och säkerhetskopia</a>
      <a class="ux-settings-link" href="uppdatera.html">Fortfarande gammal version? Uppdatera appen</a>
    </details>`, 'home');
  }

function boostCard() {
  const s = T.stats(pid());
  return `<section class="boost-card">
    <div class="boost-top">
      <div class="boost-icon">${I.grid}</div>
      <div class="boost-copy"><p class="eyebrow">NYTT · TABELLARENAN</p><h2>Välj en tabell. Bygg flytet.</h2><p class="mut small">Läs hela 7:an, 8:an eller vilken tabell du vill. Öva, testa blandat eller utmana någon i duell.</p></div>
    </div>
    <div class="boost-meta">
      <div><span>Alla tabeller</span><b>1–10</b><small>Läs · Öva · Bemästra</small></div>
      <div><span>Din träning</span><b>${s.percent}%</b><small>Tabellflyt över tid</small></div>
    </div>
    <a class="btn block boost-btn" href="#/tabell/home">Öppna Tabellarenan →</a>
    <a class="btn ghost block" href="affischer/?visa=tabeller&ak=${pid() === 'grade8' ? '8' : '9'}" style="margin-top:9px">Se hela tabellaffischen 1–10 ✦</a>
  </section>`;
}
/* ================= KAPITELKARTA ================= */
  function skillRow(s) {
    return `<div class="skrow math-lesson-row"><div class="tt"><b>${esc(s.title)}</b><small>${esc(s.sub)} · ${lvl(s.id)}</small></div>
      <div class="math-lesson-actions">
        <button class="btn sm learn-action" aria-label="Lär dig: ${esc(s.title)}" data-a="nav" data-h="#/l/${s.id}/0">Lär dig</button>
        <button class="btn sm ghost train-action" aria-label="Träna: ${esc(s.title)}" data-a="startTrain" data-sid="${s.id}" data-skip-intro="1">Träna</button>
      </div></div>`;
  }
  function viewChapter(chId) {
    const p = pid(), st = E.chapterStats(p, chId), sk = E.chapterSkills(p, chId);
    if (!sk.length) return viewHome();
    const ready=sk.some(s=>E.readyToTrain(p,s.id));
    return shell(`<button class="btn text" data-a="nav" data-h="#/trana">${I.back.replace('<svg', '<svg width="18" height="18"')} Till matte</button>
      <p class="eyebrow">Kapitel · ${esc(P().label)}</p><h1>${esc(chName(chId))}</h1>
      <p class="mut">Börja med Lär dig: se ett exempel och prova med stöd. Kan du redan metoden kan du välja Träna direkt.</p><h2>Välj vad du vill lära dig</h2>
      <p class="mut small">${st.solo} av ${st.total} moment klarar du själv.</p>
      <div class="card">${sk.map(s=>skillRow(s)).join('')}</div>
      <div class="actions">${ready?`<button class="btn ghost" data-a="startTrain" data-ch="${chId}">Blandträna det du gått igenom</button>`:''}<button class="btn ghost" data-a="startTest" data-ch="${chId}">Till provsidan</button></div>`, 'trana');
  }

  /* ================= FORMLER ================= */
  /* Samma innehåll och korrekt matematik finns kvar, men visas inte i ansiktet på nybörjaren. */
  function paperSteps(s, { intro = false } = {}) {
    const d = SIMPLE && SIMPLE.DATA[s.id];
    if (!d) return '<p class="mut">Se ett exempel i genomgången.</p>';
    const steps = intro ? d[2].slice(0, 1) : d[2];
    return '<div class="paper-flow"><div class="paper-question"><span class="paper-label">EXEMPEL</span><p>'+esc(d[1])+'</p></div>'
      + (SIMPLE.diagram(s.id) || '')
      + steps.map((x,i)=>'<div class="paper-step"><span class="paper-num">'+(i+1)+'</span><p>'+esc(x)+'</p></div>').join('')
      + (intro ? '' : '<div class="paper-answer"><span>SVAR</span><strong>'+esc(d[3].replace(/^Svar:\s*/i,''))+'</strong></div>')+'</div>';
  }
  function formulaBody(s, opts = {}) {
    const f = s.f, d = SIMPLE && SIMPLE.DATA[s.id];
    const forms = f.forms ? '<div class="fsec"><div class="k">Fler sätt att använda regeln</div><div class="forms">'+f.forms.map(([l,x])=>'<div><div class="lbl">'+esc(l)+'</div><div class="fx">'+TX(x)+'</div></div>').join('')+'</div></div>' : '';
    const rules = f.rules ? '<div class="fsec"><div class="k">När du vill lära dig mer</div><ul class="clean">'+f.rules.map(r=>'<li>'+R(r)+'</li>').join('')+'</ul></div>' : '';
    const deep = '<details class="paper-more"><summary>Visa formel, symboler och fler regler</summary><div class="paper-more-in">'
      + '<div class="fsec"><div class="k">Matematisk formel</div><div class="big-f">'+TX(f.main)+'</div></div>'
      + '<div class="fsec"><div class="k">När används den?</div>'+R(f.when)+'</div>'
      + '<div class="fsec"><div class="k">Vad betyder tecknen?</div><dl class="symtab">'+f.sym.map(([a,b])=>'<dt>'+R(a)+'</dt><dd>'+R(b)+'</dd>').join('')+'</dl></div>'
      + forms + rules + '<div class="fsec"><div class="k">Ett till exempel</div>'+R(f.ex)+'</div>'
      + '<div class="fsec"><div class="k">Vanligt misstag</div>'+R(f.trap)+'</div>'
      + (opts.noVis ? '' : '<div class="fsec">'+visHTML(s.cvis)+'</div>')+'</div></details>';
    return (d ? '<p class="paper-lead">'+esc(d[0])+'</p>'+paperSteps(s) : '<div class="fsec">'+R(s.idea)+'</div>') + deep
      + (opts.noLink ? '' : '<div class="paper-action"><button class="btn sm soft" data-a="nav" data-h="#/l/'+s.id+'/0">Lär dig</button><button class="btn sm ghost" data-a="startTrain" data-sid="'+s.id+'" data-skip-intro="1">Träna</button></div>');
  }
  function formulaCard(s) {
    const open = UI.fopen.has(s.id), d = SIMPLE && SIMPLE.DATA[s.id];
    return '<div class="fcard '+(open?'open':'')+'" id="f-'+s.id+'"><button class="fh paper-fh" data-a="ftoggle" data-sid="'+s.id+'" aria-expanded="'+open+'">'
      + '<span class="fn">'+esc(s.f.name)+'</span><span class="chev">'+I.chev+'</span>'
      + '<span class="fm paper-preview">'+esc(d ? d[0] : s.anchor)+'</span></button>'
      + (open ? '<div class="fbody">'+formulaBody(s)+'</div>':'')+'</div>';
  }
  const KNEP = window.MOKnep;
  function knepEntry() {
    const ak = pid() === 'grade8' ? '8' : '9';
    if (!KNEP) return `<details class="fold"><summary>Utskrivbar formelaffisch (valfritt)</summary><div class="in"><a class="btn ghost block" href="affischer/?visa=formler&ak=${ak}">Visa affischen</a></div></details>`;
    const due = KNEP.dueCount();
    return `<a class="knep-entry" href="#/knep"><span class="knep-entry-t">Minnesknep${due ? ` · ${due} att minnas` : ''}</span><span class="mut small">Korta knep för det som är lätt att blanda ihop – med varför och när de inte fungerar.</span></a>
      <p class="mut small knep-poster-link"><a href="affischer/?visa=formler&ak=${ak}">Utskrivbar formelaffisch (valfritt)</a></p>`;
  }
  function viewKnep() { return shell(KNEP ? KNEP.page() : '<div class="card"><h2>Minnesknep kunde inte laddas</h2><p class="mut">Ladda om sidan.</p></div>', 'formler'); }
  function viewFormler() {
    const p = pid(), pr = P();
    const rec = E.recommend(p);
    if (!UI.fch || !pr.chapters.some(c => c.id === UI.fch)) UI.fch = rec.chapter;
    const chOrder = [pr.chapters.find(c => c.id === rec.chapter), ...pr.chapters.filter(c => c.id !== rec.chapter)];
    const q = UI.fq.trim();
    const list = q ? E.search(p, q) : E.chapterSkills(p, UI.fch);
    return shell(`<p class="eyebrow">Förstå · ${esc(pr.label)}</p><h1>Förstå matte</h1>
      <div class="searchbox">${I.search}<input id="fq" type="search" placeholder="Sök: cirkel, procent, x båda sidor…" value="${esc(UI.fq)}" aria-label="Sök en förklaring" autocomplete="off"></div>
      ${q ? `<p class="mut small">${list.length} träffar</p>` : `<div class="seg-ctl" role="group" aria-label="Kapitel">${chOrder.map(c => `<button data-a="fch" data-ch="${c.id}" aria-pressed="${c.id === UI.fch}">${esc(c.name)}${c.id === rec.chapter ? ' ·&nbsp;nu' : ''}</button>`).join('')}</div>`}
      ${knepEntry()}<div id="flist">${list.map(formulaCard).join('') || '<p class="mut">Inga träffar. Prova ett annat ord.</p>'}</div>`, 'formler');
  }

  /* ================= TRÄNA ================= */
  function viewTrana() {
    const p = pid(), pr = P(), rec = E.recommend(p);
    const st = E.chapterStats(p, rec.chapter);
    const weak = E.chapterSkills(p, rec.chapter).map(s => ({ s, k: E.level(p, s.id) })).sort((a, b) => a.k - b.k).slice(0, 3).map(x => x.s.title);
    const rests = E.restInfo(p);
    const percent = p === 'grade9' && rec.chapter === 's9-procent';
    const percentAction = '<button class="btn block" data-a="nav" data-h="#/k/s9-procent">Lär dig procent</button>';
    const chapterReady=E.chapterSkills(p,rec.chapter).some(s=>E.readyToTrain(p,s.id));
    return shell(`<p class="eyebrow">Träna · ${esc(pr.label)}</p><h1>Rekommenderat nu</h1>
      <div class="mo-topics" role="group" aria-label="Alla kapitel">${pr.chapters.map(c=>`<a href="#/k/${c.id}">${esc(c.name)}</a>`).join('')}</div>
      <div class="card hero"><div class="hero-body">
        <p class="eyebrow mut">${esc(chName(rec.chapter))} · Genomgång och träning</p>
        <h2>${percent ? 'Förstå procent först' : 'Lär dig först, träna sedan'}</h2>
        <p class="mut small">${esc(weak.join(' · '))}</p>
        ${segBar(st.levels)}
        <div style="height:14px"></div>
        ${percent ? percentAction : `<button class="btn block" data-a="nav" data-h="#/k/${rec.chapter}">Lär dig ${esc(chName(rec.chapter).toLowerCase())}</button>`}
        ${chapterReady?`<button class="btn ghost block" data-a="startTrain" data-ch="${rec.chapter}">Träna det du gått igenom</button>`:''}
      </div></div>
      ${p === 'grade9' && !percent ? '<div class="actions">'+percentAction+'</div>' : ''}
      <section class="calm-multiply"><h2>Multiplikation</h2><p class="mut small">Se hur en tabell fungerar. Träna den sedan i din egen takt.</p><a class="btn block" href="#/tabell/home">Lär dig en tabell</a><a class="btn ghost block" href="#/tabell/selftest">Träna flera tabeller</a><a class="btn ghost block" href="#/cup">Spela tillsammans</a><details class="fold"><summary>Hela tabellaffischen (valfritt)</summary><div class="in"><a class="btn ghost block" href="affischer/?visa=tabeller&ak=${pid() === 'grade8' ? '8' : '9'}">Visa eller skriv ut alla tabeller</a></div></details></section>
       <button class="tap" data-a="startTest" data-ch="${rec.chapter}"><div><div class="t">Öppna Matte Prov · ${esc(chName(rec.chapter))}</div><div class="s">Inga ledtrådar, ingen metod angiven. Analys efteråt.</div></div><span class="chev">${I.chev}</span></button>
      ${rests.map(r => `<button class="tap" data-a="nav" data-h="#/rest/${r.id}"><div><div class="t">${esc(r.title)}</div><div class="s">${r.date ? 'datum ' + esc(r.date) : 'Lägg till provdatum (valfritt)'}</div></div><span class="chev">${I.chev}</span></button>`).join('')}
      <details class="fold"><summary>Välj ett annat område</summary><div class="in">
        ${pr.chapters.map(c => `<p class="eyebrow mut" style="margin-top:10px">${esc(c.name)}</p>${E.chapterSkills(p,c.id).map(s=>skillRow(s)).join('')}
          <div class="actions" style="margin-top:6px"><button class="btn sm ghost" data-a="startTest" data-ch="${c.id}">Till provsidan</button></div>`).join('')}
      </div></details>`, 'trana');
  }

  /* ================= RESTPROV ================= */
  function viewRest(id) {
    const p = pid(), r = E.restInfo(p).find(x => x.id === id) || P().rests.find(x => x.id === id);
    if (!r) return viewHome();
    const info = E.restInfo(p).find(x => x.id === id) || { ...r, readiness: E.chapterStats(p, r.chapter).readiness };
    const sk = E.chapterSkills(p, r.chapter);
    const bookGuide = p === 'grade9' && r.chapter === 's9-tal' ? `
      <div class="card">
        <p class="eyebrow">Arbeta med din bok</p><h2>Matte Direkt 9 · Tal</h2>
        <p class="mut small">Välj en del, läs exemplet i boken och gör sedan liknande uppgifter i appen.</p>
        <a class="tap" href="#/l/s9-scientific/0"><div><div class="t">1. Stora tal och grundpotensform</div><div class="s">Boken s. 26–29</div></div><span class="chev">${I.chev}</span></a>
        <a class="tap" href="#/l/s9-sci-calc/0"><div><div class="t">2. Räkna med tiopotenser</div><div class="s">Boken s. 30–31</div></div><span class="chev">${I.chev}</span></a>
        <a class="tap" href="#/l/s9-prefix/0"><div><div class="t">3. Små tal och prefix</div><div class="s">Boken s. 32–33</div></div><span class="chev">${I.chev}</span></a>
        <a class="tap" href="#/l/s9-sqrt/0"><div><div class="t">4. Kvadrater och kvadratrötter</div><div class="s">Boken s. 34–35</div></div><span class="chev">${I.chev}</span></a>
        <a class="tap" href="#/l/s9-number-sets/0"><div><div class="t">5. Talmängder</div><div class="s">Boken s. 36</div></div><span class="chev">${I.chev}</span></a>
      </div>` : '';
    return shell(`<button class="btn text" data-a="nav" data-h="#/">${I.back.replace('<svg', '<svg width="18" height="18"')} Hem</button>
      <p class="eyebrow">Restprov</p><h1>${esc(r.title)}</h1>
      <p class="mut">Börja med ett moment i taget. Provdatum är frivilligt och kan fyllas i senare.</p>
      <div class="card"><div class="field"><label for="restdate">Datum för restprovet</label><input id="restdate" type="date" value="${esc(info.date || '')}" data-a="restdate" data-id="${id}"></div>
        <div class="row between small"><span>Beredskap</span><b>${info.readiness} %</b></div>${segBar(E.chapterStats(p, r.chapter).levels)}</div>
      ${bookGuide}<details class="fold" open><summary>Välj ett moment att lära eller träna</summary><div class="in">${sk.map(s=>skillRow(s)).join('')}</div></details>
      <div class="actions"><button class="btn" data-a="startTrain" data-ch="${r.chapter}">Öva 5 blandade frågor</button><button class="btn ghost" data-a="startTest" data-ch="${r.chapter}">Öppna provsidan</button></div>
      <div class="actions"><button class="btn text" data-a="restdone" data-id="${id}">Restprovet är gjort – dölj det</button></div>`, 'home');
  }

  /* ================= INSTÄLLNINGAR ================= */
  function viewSettings() {
    const p = pid(), pr = E.prof(p);
    return shell(`<button class="btn text" data-a="nav" data-h="#/">${I.back.replace('<svg', '<svg width="18" height="18"')} Hem</button>
      <p class="eyebrow">Inställningar · ${esc(P().label)}</p><h1>Inställningar</h1>
      <div class="card"><div class="field"><label for="pname">Namn (visas bara på den här enheten)</label><input id="pname" maxlength="30" value="${esc(pr.name)}" placeholder="${esc(P().label)}" autocomplete="off"></div>
        <button class="btn sm soft" data-a="savename">Spara namn</button></div>
      <div class="card"><h3>Säkerhetskopia</h3><p class="mut small">Matematik och Minnesknep sparas i samma säkerhetskopia. Språk och provresultat har egna separata kopior. Spara filen i en trygg mapp.</p>
        <div class="actions"><button class="btn" data-a="export">Spara säkerhetskopia</button><button class="btn ghost" data-a="import">Återställ från fil</button><a class="btn ghost" href="foralder/#/dela/${p}">Dela framstegsrapport</a></div>
        <p class="mut small">Framstegsrapporten är avsedd för din lokala översikt på en annan telefon. Filen innehåller endast övningsresultat för vald årskurs, inte skrivna fritextsvar. Dela den privat.</p>
        <input type="file" id="importfile" accept=".json,application/json" hidden></div>
      <div class="card"><h3>Uppdatera Matte OS</h3><p class="mut small">Om en gammal version visas kan du hämta de senaste appfilerna utan att radera svar eller konton.</p><a class="btn ghost" href="uppdatera.html">Uppdatera den här enheten</a></div>
      <div class="card"><h3>Börja om</h3><p class="mut small">Raderar svar och framsteg för ${esc(P().label)} på den här enheten.</p>
        <button class="btn ${UI.confirmReset ? '' : 'ghost'}" data-a="reset">${UI.confirmReset ? 'Tryck igen för att radera' : 'Nollställ framsteg'}</button></div>
      <details class="fold"><summary>Integritet och Cup</summary><div class="in"><p class="mut small">Dina matteframsteg sparas på den här enheten. I Cup lagrar spelservern tillfälligt smeknamn, tekniskt enhets-ID och spelpoäng. En saltad hash av nätverksadressen används för att hindra spam. Spelrum och utgångna tekniska uppgifter gallras automatiskt.</p></div></details><p class="mut small center">Matte OS ${CORE.version} · byggd ${CORE.build} · matteframsteg sparas på enheten. Cup använder en separat spelserver.</p>`, 'home');
  }

  /* ================= FÖRSTA START ================= */
  function viewOnboarding() {
    return `<main id="main" class="pc-onboarding">
      <div class="pc-onboarding-brand"><span aria-hidden="true">M</span> MATTE OS</div>
      ${window.MOProfileChooser.render({active:pid(),closable:false})}
      <p class="pc-onboard-privacy">Dina övningar sparas medan du tränar.</p>
      </main>`;
  }

  /* ================= UPPGIFTSKOMPONENT ================= */
  function newEx(sid, key, mode) { return { sid, key, mode, hints: 0, wrong: 0, done: false, first: null, ok: false, val: '', valE: '', pick: null, msg: null, note: null, status: null, sol: false, mc: null, recorded: false, work: [], workOpen: false, workReview: null }; }
  function exerciseHTML(ex, { label, hideQ, hideVis } = {}) {
    const s = E.SKILLS[ex.sid], x = E.item(ex.sid, ex.key), test = ex.mode === 'test';
    // A visible exercise starts the clock; rendering hints never resets the same task.
    if (!ex.done) window.MO_STUDY?.beginActivity?.(pid(), 'math', ex.sid + ':' + ex.key);
    const type = x.type || 'num';
    const showVis = x.vis && !hideVis;
    let input = '';
    if (type === 'choice') {
      input = `<div class="opts" role="radiogroup">${x.opts.map(o => {
        const state = ex.done && !test ? (o === x.a ? 'ok' : o === ex.pick ? 'no' : '') : '';
        return `<button type="button" class="opt ${state}" role="radio" aria-pressed="${ex.pick === o}" aria-checked="${ex.pick === o}" data-a="pick" data-v="${esc(o)}" ${ex.done ? 'disabled' : ''}><span class="dot"></span><span>${R(o)}</span></button>`;
      }).join('')}</div>`;
    } else if (type === 'sci') {
      input = `<div class="sci"><input id="ansm" inputmode="decimal" aria-label="Talet framför" value="${esc(ex.val)}" ${ex.done ? 'disabled' : ''} placeholder="a"><span>· 10</span><sup><input id="anse" class="e" inputmode="text" aria-label="Exponent" value="${esc(ex.valE)}" ${ex.done ? 'disabled' : ''} placeholder="n"></sup></div>
        ${ex.done ? '' : `<div class="keys"><button type="button" data-a="key" data-k="−" data-t="anse">− (minus)</button></div>`}`;
    } else {
      const unit = x.u || x.ul || '';
      const cls = ex.done && !test ? (ex.ok ? 'ok' : '') : ex.status === 'wrong' ? 'no' : '';
      const textual = type === 'expr' || type === 'roots' || !!x.radical;
      const keyset = type === 'expr' ? ['x', 'x²', '(', ')', '−', '+'] : type === 'roots' ? ['−', '±', ' och ', 'ingen'] : x.radical ? ['√', '−'] : null;
      const ph = type === 'expr' ? 'Skriv uttrycket' : type === 'roots' ? 'T.ex. 4 och −4' : x.radical ? 'T.ex. 3√2' : x.answerHint ? esc(x.answerHint) : 'Ditt svar';
      input = `<div class="ans-field ${cls}"><input id="ans" ${textual ? 'inputmode="text" autocapitalize="off" spellcheck="false"' : 'inputmode="decimal"'} autocomplete="off" aria-label="Ditt svar${unit ? ' i ' + esc(unit) : ''}" placeholder="${ph}" value="${esc(ex.val)}" ${ex.done ? 'disabled' : ''} enterkeyhint="done">${unit ? `<span class="u">${esc(unit)}</span>` : ''}</div>
        ${ex.done ? '' : `<div class="keys">${keyset ? keyset.map(k => `<button type="button" data-a="key" data-k="${k}" data-t="ans">${k.trim()}</button>`).join('') : `<button type="button" data-a="key" data-k="−" data-t="ans">− (minus)</button><button type="button" data-a="key" data-k="/" data-t="ans">/ (bråk)</button>`}</div>`}`;
    }
    // återkoppling
    let fb = '';
    if (!test && ex.status) {
      if (ex.status === 'correct') fb = `<div class="box good reveal"><div class="k">Rätt</div>${ex.hints || ex.wrong ? 'Bra jobbat – du tog dig dit.' : 'Snyggt – helt själv.'}${ex.note ? '<br>' + R(ex.note) : ''}</div>`;
      else if (ex.status === 'wrong') fb = `<div class="box bad reveal"><div class="k">Prova ett steg till</div><p>${esc(gentleHint(ex.sid))}</p>${ex.wrong >= 2 && ex.msg ? `<details class="paper-more"><summary>Visa en mer detaljerad ledtråd</summary>${R(ex.msg)}</details>` : ''}</div>`;
      else if (ex.status === 'invalid' || ex.status === 'empty') fb = `<div class="box warn reveal"><div class="k">Obs</div>${R(ex.msg)}</div>`;
      else if (ex.status === 'shown') fb = `<div class="box neutral reveal"><div class="k">Lösning visad</div>Läs igenom stegen. Du får en liknande uppgift senare.</div>`;
    }
    // ledtrådar
    const hintBlocks = [];
    if (!test) {
      if (ex.hints >= 1) hintBlocks.push(`<div class="hint reveal"><div class="k">1 · Sortera</div><b>Vad vet du?</b> ${x.given ? x.given.map(g => esc(g)).join(' · ') : 'Läs frågan och alternativen.'}<br><b>Vad söker du?</b> ${x.find ? esc(x.find) : 'rätt alternativ'}</div>`);
      if (ex.hints >= 2) hintBlocks.push(`<div class="hint reveal"><div class="k">2 · Börja lugnt</div><p>${esc(gentleHint(s.id))}</p><details class="paper-more"><summary>Visa formeln också</summary><div class="big-f">${TX(s.f.main)}</div></details></div>`);
      if (ex.hints >= 3 && x.start) hintBlocks.push(`<div class="hint reveal"><div class="k">3 · Starta så här</div>${R(x.start)}</div>`);
      if (ex.sol) hintBlocks.push(`<div class="hint reveal"><div class="k">Lösning</div><div class="solution">${x.sol.map((l, i) => `<div class="sline"><span class="n">${i + 1}</span><div class="res wrapm">${R(l)}</div></div>`).join('')}</div><div style="margin-top:6px"><b>Svar:</b> ${R(answerText(x))}</div></div>`);
    }
    const maxH = x.start ? 3 : 2;
    let help = '';
    if (!test && !ex.done) {
      const hb = ex.hints < maxH ? `<button type="button" class="btn sm ghost" data-a="hint">${ex.hints === 0 ? 'Ledtråd' : 'Nästa ledtråd'} <span class="mut small">${ex.hints + 1}/${maxH}</span></button>` : !ex.sol ? `<button type="button" class="btn sm ghost" data-a="showsol">Visa lösning</button>` : '';
      const solNow = ex.wrong >= 2 && !ex.sol && ex.hints < maxH ? `<button type="button" class="btn sm ghost" data-a="showsol">Visa lösning</button>` : '';
      help = `<div class="helprow">${hb}${solNow}</div>`;
    }
    const checkBtn = ex.done ? '' : `<button type="submit" class="btn block" style="margin-top:12px">${test ? 'Svara' : 'Kontrollera'}</button>`;
    // The full-speed path remains ONE answer field. Working steps are optional and collapsed.
    const supportsWorking = !test && type !== 'choice';
    const algebraCoach = /^f8-(expressions|equations)$/.test(ex.sid);
    const workUI = supportsWorking ? `<details class="mo-work" ${ex.workOpen ? 'open' : ''}><summary>Visa hur du räknar (valfritt)</summary><div class="mo-work-fields"><label for="mo-work-1">Mellanled 1<input id="mo-work-1" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="140" placeholder="${algebraCoach ? 'Exempel: 2x + 6 = 16' : 'Skriv ditt första beräkningssteg'}" value="${esc(ex.work?.[0] || '')}" ${ex.done ? 'disabled' : ''}></label><label for="mo-work-2">Mellanled 2<input id="mo-work-2" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="140" placeholder="${algebraCoach ? 'Exempel: 2x = 10' : 'Skriv nästa steg (valfritt)'}" value="${esc(ex.work?.[1] || '')}" ${ex.done ? 'disabled' : ''}></label><p>Du kan hoppa över båda. ${algebraCoach ? 'Vissa vanliga algebraomskrivningar kan kontrolleras automatiskt.' : 'Dina mellanled bedöms inte automatiskt.'}</p></div></details>` : '';
    const workFeedback = !test && ex.workReview?.message && ['wrong','correct'].includes(ex.status) ? `<div class="mo-step-result" role="status">${esc(ex.workReview.message)}</div>` : '';
    return `<section class="exercise" aria-label="Uppgift">
      ${label ? `<p class="eyebrow mut">${esc(label)}</p>` : ''}
      ${hideQ ? '' : `<p class="q">${R(x.q)}</p>`}
      ${showVis ? visHTML(x.vis) : ''}
      ${ex.reopened ? '<p class="mut small">Ditt svar är redan registrerat.</p>' : `<form data-form="answer" novalidate>${input}${workUI}${checkBtn}</form>`}
      <div class="fb" aria-live="polite">${fb}${workFeedback}</div>
      <div class="hints">${hintBlocks.join('')}</div>
      ${help}
    </section>`;
  }
  function answerText(x) {
    const t = x.type || 'num';
    if (t === 'choice') return esc(x.a);
    if (t === 'sci') return `$${M.fmt(x.a[0]).replace(',', '{,}')} \\cdot 10^{${x.a[1]}}$`;
    if (t === 'expr') return `$${x.a.replace(/\*/g, '\\cdot ')}$`;
    if (t === 'roots') return x.a.length ? x.a.map(v => `$x = ${M.fmt(v, x.dec).replace(',', '{,}')}$`).join(' och ') : 'ingen reell lösning';
    if (x.radical) return `$${x.radical[0] === 1 ? '' : x.radical[0]}\\sqrt{${x.radical[1]}}$`;
    if (x.mustFraction) return `${x.mustFraction[0]}/${x.mustFraction[1]}`;
    return `${M.fmt(x.a, x.dec)}${x.u ? ' ' + esc(x.u) : x.ul ? ' ' + esc(x.ul) : ''}`;
  }
  function readAnswer(ex) {
    const x = E.item(ex.sid, ex.key), t = x.type || 'num';
    if (t === 'choice') return ex.pick;
    if (t === 'sci') { const m = document.getElementById('ansm'), e = document.getElementById('anse'); ex.val = m ? m.value : ex.val; ex.valE = e ? e.value : ex.valE; return { m: ex.val, e: ex.valE }; }
    const el = document.getElementById('ans'); ex.val = el ? el.value : ex.val; return ex.val;
  }
  function submitAnswer(ex) {
    if (!ex || ex.done) return;
    const x = E.item(ex.sid, ex.key);
    const raw = readAnswer(ex);
    // Keep typed working on failed attempts and include it only in an authorized math event.
    const w1 = document.getElementById('mo-work-1'), w2 = document.getElementById('mo-work-2');
    if (w1 || w2) { ex.work = [w1?.value || '', w2?.value || ''].map(s=>s.slice(0,140)); ex.workOpen = ex.work.some(s=>s.trim()); }
    ex.workReview = ex.mode!=='test'&&ex.work?.some(s=>s.trim())
      ? (/^f8-(expressions|equations)$/.test(ex.sid)
        ? window.MO_STEP_COACH?.inspect(x.q,ex.work)||{status:'unknown',message:'Mellanleden kunde inte kontrolleras automatiskt.'}
        : {status:'unknown',message:'Mellanleden är dina egna anteckningar och bedöms inte automatiskt.'})
      : null;
    const r = M.check(x, raw);
    if (r.status === 'empty' || r.status === 'invalid') { ex.status = r.status; ex.msg = r.msg; return; }
    window.MO_STUDY?.capture({grade:pid(),module:'math',question_id:ex.sid+':'+ex.key,
      question_text:String(x.q||''),answer:raw,solution_text:answerText(x),
      is_correct:!!r.ok,help_used:!!ex.hints||!!ex.sol,type:x.type||'num',mode:ex.mode,
      working:ex.work||[],content_version:CORE.version});
    try { window.dispatchEvent(new CustomEvent('mo:answer', { detail: { ok: !!r.ok, mode: ex.mode } })); } catch (_) {}
    if (ex.mode === 'test') {
      ex.done = true; ex.ok = r.ok; ex.first = r.ok; ex.mc = r.ok ? null : r.msg; finishEx(ex); return;
    }
    if (r.ok) {
      ex.status = 'correct'; ex.note = r.note; ex.ok = true; ex.done = true; if (ex.first === null) ex.first = true; finishEx(ex);
    } else {
      ex.status = 'wrong'; ex.msg = r.msg; ex.wrong++; if (ex.first === null) ex.first = false; if (!ex.mc && r.msg) ex.mc = r.msg;
      if (x.type === 'choice') ex.pick = null;
    }
  }
  function finishEx(ex) {
    if (ex.recorded) return; ex.recorded = true;
    E.record(pid(), { s: ex.sid, x: ex.key, ok: !!ex.ok, first: !!ex.first, h: ex.hints, w: ex.wrong, sol: !!ex.sol, m: ex.mode, mc: ex.mc || null });
  }

  /* ================= LEKTION (fokusläge) ================= */
  /* Task-aware first step, never the answer or an extra assessment rule. */
  // Per-moment exceptions: never route geometry, powers or scale problems by ambiguous id substrings.
  const HINT_BY_SID = {
    'f8-circle-area': 'Area är ytan inuti cirkeln. Har du radien eller diametern? Börja med radien.',
    'f8-sector': 'En sektor är en del av en cirkel. Hur stor del av hela varvet är vinkeln?',
    's9-powers': 'Skriv ut potensen som en multiplikation. Hur många gånger används bastalet?',
    'f8-powers': 'En potens är upprepad multiplikation. Vilket tal ska du multiplicera med sig självt?',
    'f8-powers-ten': 'Tänk först på vad en tiopotens betyder som multiplikation, även när exponenten är negativ.',
    's9-area-scale': 'Både längden och bredden ändras. Rita en liten rektangel och jämför båda måtten.',
    's9-volume-scale': 'Längd, bredd och höjd påverkas. Hur blir det när alla tre måtten ändras?',
    'f8-surface-area': 'Räkna arean av varje utsida för sig och lägg sedan ihop alla sidor.',
    's9-percent-share': 'Vad är delen och vad är hela mängden? Skriv delen delat med hela.',
    's9-change-factor': 'Är det en ökning eller minskning? Jämför med det ursprungliga värdet.',
    's9-percentage-points': 'Jämför de två procenttalen. Hur stor skillnad är det mellan dem i procentenheter?',
    's9-space-diagonal': 'Tänk en linje genom lådan mellan två motsatta hörn. Vilka mått behöver du?',
    's9-scientific': 'Skriv talet som ett tal mellan 1 och 10 multiplicerat med en tiopotens.',
    's9-prefix': 'Vilket tal står prefixet för? Kilo betyder tusen och milli betyder en tusendel. Byt ut prefixet mot det talet.',
    's9-sci-calc': 'Räkna talen framför tiopotenserna för sig. Vid gånger adderas exponenterna, vid delat subtraheras de.',
    'f8-fractions-multiply': 'Vid multiplikation behöver nämnarna inte vara lika. Vad blir täljare gånger täljare och nämnare gånger nämnare?',
    'f8-fractions-divide': 'Hur många gånger får det andra bråket plats i det första? Du kan också multiplicera med det omvända bråket.',
    'f8-simplify-fraction': 'Vilket tal går att dela både täljaren och nämnaren med? Dela båda med samma tal.',
    's9-percent-part': 'Vilket tal är det hela? Räkna ut hur mycket 1 % av det är, eller skriv procenten som decimaltal.',
    's9-percent-whole': 'Det hela är okänt. Delen du vet motsvarar några procent. Hur mycket blir då 1 %, och sedan 100 %?',
    's9-percent-problem': 'Vad är det hela, vad är delen och vad är procenten? Bestäm först vilken av de tre du söker.',
    'f8-decimals': 'Uppskatta först svaret med hela tal. Räkna sedan och kontrollera att svaret är rimligt.',
    'f8-negative': 'Rita en tallinje för plus och minus. Vid gånger och delat: är tecknen lika eller olika?',
    'f8-units': 'Byter du till en större eller mindre enhet? Hur många av den mindre enheten ryms i en av den större?',
    'f8-density': 'Täthet betyder hur många som bor på varje kvadratkilometer. Dela antalet invånare med arean i km².',
    'f8-x-both-sides': 'Samla alla x på ena sidan. Gör samma sak på båda sidor, till exempel ta bort lika många x från båda.',
    'f8-conjugate': 'Är det samma två termer, en gång med plus och en gång med minus? Då blir det första i kvadrat minus andra i kvadrat.',
    'f8-primes': 'Dela talet med minsta primtal som går jämnt upp, till exempel 2 eller 3. Fortsätt tills bara primtal är kvar.',
    'f8-order': 'Leta först efter parenteser, sedan potenser, sedan gånger och delat. Plus och minus räknas sist.',
    'f8-factor': 'Vad finns i varje term? Leta både efter samma talfaktor och efter x.',
    'f8-formulas': 'Skriv formeln och sätt in de värden du vet. Vilken bokstav är kvar att räkna ut?',
    's9-sqrt': 'Kvadratroten frågar: vilket tal gånger sig självt ger talet under rottecknet?',
    's9-number-sets': 'Kan talet skrivas som ett bråk? Är det ett heltal? Är det positivt? Svaren avgör vilka talmängder det tillhör.',
    's9-repeated-change': 'Vilken förändringsfaktor gäller för en gång? Använd samma faktor lika många gånger som förändringen sker.',
    's9-names': 'Hur många tusen ryms i namnet? En miljon är tusen tusen och en miljard är tusen miljoner.',
    's9-sqrt-more': 'Går någon kvadrat, som 4, 9 eller 16, jämnt upp i talet under roten? Dra ut den först. Bara lika rötter kan läggas ihop.',
    's9-sqrt-div': 'Du kan dela talen under rötterna först och sedan ta roten av kvoten. Blir kvoten en jämn kvadrat?'
  };
  function gentleHint(sid) {
    if (HINT_BY_SID[sid]) return HINT_BY_SID[sid];
    if (/perimeter|circ|arc/.test(sid)) return 'Följ kanten hela vägen runt. Vilka sidor eller delar behöver du lägga ihop?';
    if (/area|surface/.test(sid)) return 'Titta på ytan inuti figuren. Hur många rutor eller delar finns det?';
    if (/power|scientific|sci-calc|prefix/.test(sid)) return 'Skriv talet som en vanlig multiplikation först. Vad betyder varje del?';
    if (/fraction/.test(sid)) return 'Har bråken lika stora delar? Börja annars med att skriva om dem.';
    if (/percent|change-factor/.test(sid)) return 'Vad är det hela och vad är delen? Hur mycket är 1 % av det hela?';
    if (/equation|expression|factor|parenthes|quadratic/.test(sid)) return 'Ta en del i taget. Om det finns ett likhetstecken ska båda sidor vara lika.';
    if (/pyth|length-scale|similar|symmetry|angles/.test(sid)) return 'Rita en liten figur och markera vad du redan vet.';
    if (/volum|cylinder|pyramid|cone|sphere|space-diagonal/.test(sid)) return 'Tänk på hur mycket som får plats inuti. Vilka mått har du?';
    return 'Skriv ner det du vet. Vilket enda steg kan du göra nu?';
  }
  const STEP_NAMES = ['Förstå', 'Extra exempel', 'Prova med stöd', 'Gör själv', 'Klart'];
  // Save only a lightweight, device-local lesson position. The attempt log
  // remains the source of truth; answers and written workings are not copied.
  const lessonPrefix = 'matteos.lesson-resume.v1.';
  function lessonScope() {
    const study = window.MO_STUDY, grade = pid();
    if (!['grade8', 'grade9'].includes(grade) || study?.needsAccountCheck?.() || study?.canWriteLocal?.() === false
      || ['workspace-blocked','workspace-changed','grade-mismatch'].includes(study?.info?.()?.status)) return null;
    const profile = study?.profile?.() || study?.offlineProfile?.();
    if (profile?.role === 'learner') {
      return profile.grade === grade && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(profile.user_id || '')
        ? 'learner.' + profile.user_id.toLowerCase() + '.' + grade : null;
    }
    return profile ? null : 'local.' + grade;
  }
  const lessonKey = (scope, sid) => lessonPrefix + scope + '.' + sid;
  const limitedCount = (n, max) => Number.isInteger(n) && n >= 0 ? Math.min(n, max) : 0;
  function storedQuestion(sid, key) {
    if (typeof key !== 'string' || (key !== 'g' && !/^b(0|[1-9]\d{0,3})$/.test(key))) return null;
    const q = E.item(sid,key), sig = q && window.MO_QUESTION_VARIANTS?.fingerprint(q);
    // Restore only previously reserved content that still resolves identically.
    return sig && E.prof(pid()).practiceSeen.includes(sig) ? q : null;
  }
  function lessonAttempt(sid, key, mode) {
    const attempts = E.prof(pid()).attempts;
    for (let i = attempts.length - 1; i >= 0; i--) {
      const a = attempts[i];
      if (a.s === sid && a.x === key && a.m === mode) return a;
    }
  }
  function lessonFor(sid, step) {
    const scope = lessonScope();
    if (!UI.lesson || UI.lesson.sid !== sid || UI.lesson.scope !== scope || (UI.lesson.complete && step === 0)) {
      UI.ex = null;
      const L = UI.lesson = { sid, scope, reveal: 0, given: false, find: false, rule: null, ruleOk: false,
        soloIdx: 0, guided: null, solo: null, guidedState: null, soloState: null };
      if (scope) {
        try {
          const raw = JSON.parse(localStorage.getItem(lessonKey(scope, sid)) || 'null');
          if (raw?.v === 1) {
            L.guided = storedQuestion(sid, raw.guided);
            if (L.guided) {
              L.guidedState = raw.guidedState?.key === L.guided.key ? raw.guidedState : null;
              if (Number.isInteger(raw.rule) && raw.rule >= 0 && raw.rule < (L.guided.ro?.length || 0)) {
                L.rule = raw.rule; L.ruleOk = L.rule === L.guided.rc;
              }
            }
            if (Array.isArray(raw.solo) && raw.solo.length > 0 && raw.solo.length <= 3 && new Set(raw.solo).size === raw.solo.length
              && raw.solo.every(key => typeof key === 'string' && key.startsWith('b'))) {
              const tasks = raw.solo.map(key => storedQuestion(sid, key));
              if (tasks.every(Boolean)) {
                L.solo = tasks;
                const target = limitedCount(raw.idx, tasks.length - 1);
                // Only previously recorded questions may be skipped on resume.
                while (L.soloIdx < target) {
                  const a = lessonAttempt(sid, tasks[L.soloIdx].key, 'solo');
                  if (!a) break;
                  L.soloIdx++;
                }
                L.soloState = raw.soloState?.key === tasks[L.soloIdx].key ? raw.soloState : null;
              }
            }
          }
        } catch (_) { /* Missing or unusable local storage must not block a lesson. */ }
      }
    }
    const L = UI.lesson; L.step = step; return L;
  }
  function lessonExercise(L, key, mode) {
    if (UI.ex?.sid === L.sid && UI.ex.key === key && UI.ex.mode === mode) return UI.ex;
    const ex = UI.ex = newEx(L.sid, key, mode);
    const saved = L[mode + 'State'];
    if (saved?.key === key) {
      ex.hints = limitedCount(saved.hints, 3); ex.wrong = limitedCount(saved.wrong, Number.MAX_SAFE_INTEGER);
      if (ex.wrong) ex.first = false;
    }
    const a = lessonAttempt(L.sid, key, mode);
    if (a) {
      // The completed question already has an attempt. Do not send it again,
      // including when the page reopens between answering and pressing Next.
      Object.assign(ex, { done: true, recorded: true, reopened: true, ok: a.ok === true, first: a.first === true,
        hints: limitedCount(a.h, 3), wrong: limitedCount(a.w, Number.MAX_SAFE_INTEGER), sol: a.sol === true, status: a.ok === true ? 'correct' : 'shown' });
    }
    return ex;
  }
  function persistLesson(L) {
    if (!L.scope || L.scope !== lessonScope() || L.complete || (!L.guided && !L.solo)) return;
    const ex = UI.ex;
    if (ex?.sid === L.sid && ['guided','solo'].includes(ex.mode)) {
      L[ex.mode + 'State'] = { key: ex.key, hints: limitedCount(ex.hints, 3), wrong: limitedCount(ex.wrong, Number.MAX_SAFE_INTEGER) };
    }
    const raw = JSON.stringify({ v: 1, guided: L.guided?.key || null, guidedState: L.guidedState, rule: L.rule,
      solo: L.solo?.map(q => q.key) || null, idx: L.soloIdx, soloState: L.soloState });
    try {
      const key = lessonKey(L.scope, L.sid);
      if (localStorage.getItem(key) !== raw) localStorage.setItem(key, raw);
    } catch (_) { /* Existing attempt storage is unaffected. */ }
  }
  function clearLesson(scope, sid) {
    if (!scope) return;
    try {
      if (sid) localStorage.removeItem(lessonKey(scope, sid));
      else for (const s of E.skillsOf(pid())) localStorage.removeItem(lessonKey(scope,s.id));
    } catch (_) {}
  }
  function focusMainHeading() {
    const heading = app.querySelector('#main h1');
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }
  function viewLesson(sid, step) {
    const s = E.SKILLS[sid];
    if (!s && pid() === 'grade8' && window.MO_CONTENT8?.retiredIds?.includes(sid)) {
      history.replaceState(null, '', '#/k/f8-alg');
      return viewChapter('f8-alg');
    }
    if (!s || s.profile !== pid()) return viewHome();
    step = Math.max(0, Math.min(4, +step || 0));
    if (step > 0 && !E.readyToTrain(pid(),sid)) {
      history.replaceState(null,'','#/l/'+sid+'/0');
      step=0;
    }
    const L = lessonFor(sid, step);
    if (step < 4) {
      const was=E.lessonState(pid(),sid);
      // Reading an example again must not erase the existing resume point.
      const resumeStep = Math.max(step, L.solo ? 3 : L.guided ? 2 : 0);
      if (resumeStep!==was.step||!was.introSeen) E.setLesson(pid(), sid, { step:resumeStep, introSeen:true, done:was.done });
    }
    const head = { title: s.title, sub: `${chName(s.ch)} · ${STEP_NAMES[step]}`, steps: 3, cur: step === 0 || step === 1 ? 0 : step === 2 ? 1 : step === 3 ? 2 : 3, exit: UI.lessonFrom || '#/', formula: sid };
    let c = '';
    if (step === 0) {
      const d = SIMPLE && SIMPLE.DATA[s.id];
      c = '<p class="eyebrow">Förstå · ett exempel i taget</p><h1>'+esc(s.title)+'</h1>'
        + (d ? '<p class="paper-lead">'+esc(d[0])+'</p>'+paperSteps(s)
          : '<p class="paper-lead">'+R(s.idea)+'</p><div class="paper-question"><span class="paper-label">EXEMPEL</span><p>'+R(s.ex.q)+'</p></div><div class="paper-flow">'+s.ex.steps.map(([a,b],i)=>'<div class="paper-step"><span class="paper-num">'+(i+1)+'</span><div><p>'+R(a)+'</p><strong>'+R(b)+'</strong></div></div>').join('')+'<div class="paper-answer"><span>SVAR</span><strong>'+R(s.ex.ans)+'</strong></div></div>')
        + '<details class="paper-more"><summary>Förklara mer eller visa formeln</summary><div class="paper-more-in">'
          + visHTML(s.cvis)
          + '<div class="box neutral"><div class="k">Mer att veta</div>'+R(s.idea)+'</div>'
          + '<ul class="clean">'+s.cue.map(q=>'<li>'+R(q)+'</li>').join('')+'</ul>'
          + '<div class="k">Formeln (valfri)</div><div class="big-f">'+TX(s.f.main)+'</div></div></details>'
        + (KNEP ? KNEP.card(s.id) : '')
        + '<div class="actions"><button class="btn block" data-a="nav" data-h="#/l/'+sid+'/2">Prova med stöd</button>'
          + '<button class="btn ghost block" data-a="nav" data-h="#/l/'+sid+'/1">Se ett exempel till (valfritt)</button></div>';
    } else if (step === 1) {
      const e = s.ex;
      const lines = e.steps.map(([ask,res],i)=>'<div class="paper-step"><span class="paper-num">'+(i+1)+'</span><div><p>'+R(ask)+'</p><strong>'+R(res)+'</strong></div></div>').join('');
      c = '<p class="eyebrow">Extra exempel · valfritt</p><h1>'+esc(s.title)+'</h1>'
        + visHTML(e.vis)
        + '<div class="paper-question"><span class="paper-label">EXEMPEL</span><p>'+R(e.q)+'</p></div>'
        + '<div class="paper-flow">'+lines+'<div class="paper-answer"><span>SVAR</span><strong>'+R(e.ans)+'</strong></div></div>'
        + '<details class="paper-more"><summary>Visa formeln (valfritt)</summary><div class="paper-more-in"><div class="big-f">'+TX(e.rule)+'</div></div></details>'
        + '<div class="actions"><button class="btn block" data-a="nav" data-h="#/l/'+sid+'/2">Prova med stöd</button></div>';
    } else if (step === 2) {
      if(!L.guided)L.guided=E.guidedFresh(pid(),sid);
      const g = L.guided;
      if(!g)return focusShell('<h1>'+esc(s.title)+'</h1><p class="paper-lead">Du har gjort alla nya uppgifter här. Fortsätt med ett annat moment.</p><button class="btn block" data-a="nav" data-h="#/k/'+s.ch+'">Välj annat moment</button>',head);
      lessonExercise(L,g.key,'guided');
      // Visa givet och sökt direkt: två klick färre per uppgift.
      let stage = `<div class="paper-known"><div><span>Vi vet</span><strong>${(g.given||['Läs frågan och titta på alternativen.']).map(esc).join(' · ')}</strong></div><div><span>Vi söker</span><strong>${esc(g.find||'rätt alternativ')}</strong></div></div>`;
      const ready = true;
      if (ready && g.ro) {
        stage += `<details class="paper-more"><summary>Behöver du hjälp att välja uträkning?</summary><div class="paper-more-in"><h3>Vilken uträkning passar?</h3><div class="opts">${g.ro.map((o, i) => {
          const st = L.rule === i ? (i === g.rc ? 'ok' : 'no') : (L.ruleOk && i === g.rc ? 'ok' : '');
          return `<button class="opt ${st}" data-a="rule" data-i="${i}" ${L.ruleOk ? 'disabled' : ''}><span class="dot"></span><span>${TX(o)}</span></button>`;
        }).join('')}</div>
        ${L.rule != null ? (L.ruleOk ? `<div class="box good reveal" style="margin-top:10px"><div class="k">Precis</div>${R(g.why)}</div>` : `<div class="box bad reveal" style="margin-top:10px"><div class="k">Inte den</div>Titta igen på vad du söker: <b>${esc(g.find||'rätt alternativ')}</b>. Vilken uträkning ger just det? Prova ett annat alternativ.</div>`) : ''}</div></details>`;
      }
      const showCalc = ready; // Metodval är stöd, aldrig en spärr för att få räkna.
      c = `<h1 class="eyebrow" aria-label="${esc(s.title)} · Steg 2 av 3 · Prova med stöd">Steg 2 av 3 · Prova med stöd</h1><p class="q">${R(g.q)}</p>${visHTML(g.vis)}${stage}
        ${showCalc ? `<div class="card reveal" style="margin-top:12px"><h3>Din tur. Räkna ett steg i taget.</h3>${exerciseHTML(UI.ex, { hideQ: true, hideVis: true })}</div>` : ''}
        ${UI.ex.done ? `<div class="actions"><button class="btn block" data-a="nav" data-h="#/l/${sid}/3">Gör själv</button></div>` : ''}`;
    } else if (step === 3) {
      if(!L.solo)L.solo=E.soloFresh(pid(),sid);
      if(!L.solo.length)return focusShell('<h1>'+esc(s.title)+'</h1><p class="paper-lead">Du har gjort alla nya uppgifter här. Fortsätt med ett annat moment.</p><button class="btn block" data-a="nav" data-h="#/k/'+s.ch+'">Välj annat moment</button>',head);
      const i = Math.min(L.soloIdx, L.solo.length - 1), x = L.solo[i];
      lessonExercise(L,x.key,'solo');
      const dots = `<div class="dots" aria-label="Uppgift ${i + 1} av ${L.solo.length}">${L.solo.map((_, j) => `<i class="${j < i ? 'on' : j === i ? 'cur' : ''}"></i>`).join('')}</div>`;
      const next = UI.ex.done ? `<div class="actions"><button class="btn block" data-a="solonext">${i + 1 < L.solo.length ? 'Nästa uppgift' : 'Klar'}</button></div>` : '';
      c = `<h1 class="eyebrow" aria-label="${esc(s.title)} · Steg 3 av 3 · Gör själv · Uppgift ${i + 1} av ${L.solo.length}">Steg 3 av 3 · Gör själv · ${i + 1} av ${L.solo.length}</h1>${dots}${exerciseHTML(UI.ex)}${next}`;
    } else {
      const attempts = L.solo?.map(q => lessonAttempt(sid,q.key,'solo')) || [];
      const hasSolo = !!L.solo?.length;
      if (hasSolo ? !attempts.every(Boolean) : !E.lessonState(pid(),sid).done) {
        // Only a completed pass may open its result. A deep link must not
        // change progress or drop an existing, unfinished checkpoint.
        const resume = hasSolo ? 3 : L.guided ? 2 : 0;
        history.replaceState(null,'','#/l/'+sid+'/'+resume);
        return viewLesson(sid,resume);
      }
      const res = attempts.filter(Boolean), firstOk = res.filter(r => r.first && !r.h).length;
      if (hasSolo && !L.complete) {
        E.setLesson(pid(), sid, { step: 0, done: true });
        L.complete = true;
        clearLesson(L.scope, sid);
      }
      const k = E.level(pid(), sid), rec = E.recommend(pid());
      const nextBtn = rec.kind !== 'mixed' && rec.skill.id !== sid ? `<button class="btn block" data-a="nav" data-h="#/l/${rec.skill.id}/0">Nästa: ${esc(rec.skill.title)}</button>` : `<button class="btn block" data-a="startTrain" data-ch="${s.ch}">Blandträna ${esc(chName(s.ch).toLowerCase())}</button>`;
      c = `<div class="center"><div class="done-mark">${I.check}</div><p class="eyebrow">Moment klart</p><h1>${esc(s.title)}</h1>
        <p class="mut">${res.length ? `${firstOk} av ${res.length} rätt helt själv.` : ''} Nivå nu: <b>${E.levelInfo(k).label}</b></p></div>
        <div class="card"><h3>Ta med dig</h3><p style="margin:0">${R(s.anchor)}</p><details class="paper-more"><summary>Visa formeln (valfritt)</summary><div class="paper-more-in"><div class="big-f">${TX(s.f.main)}</div></div></details></div>
        <div class="actions">${nextBtn}<button class="btn ghost block" data-a="startTrain" data-sid="${sid}">Träna 5 till på detta</button><button class="btn text block" data-a="nav" data-h="#/">Till start</button></div>`;
      head.cur = 4;
    }
    // Share only when this original skill actually contains authored multiple-choice practice.
    // Temporary visitors never touch the grade lesson engine or school progress.
    const publicChoices=[s.g,...(s.p||[])].filter(q=>{
      const opts=q&&(q.opts||q.ro);
      return q&&q.type==='choice'&&Array.isArray(opts)&&opts.length>=2&&opts.length<=8
        &&opts.some(x=>String(x)===String(q.a));
    });
    if(publicChoices.length&&(step===0||step===4)){
      c+='<section class="math-guest-link"><strong>Vill du öva det här med en kompis?</strong>'
       +'<p>Joker kan testa frågor från samma moment utan konto eller sparade resultat.</p>'
       +'<a class="btn ghost block" href="tillsammans/?dropin=1&topic=math&ref=math:'+encodeURIComponent(sid)
       +'">Öva som Joker · samma moment</a></section>';
    }
    if (step < 4) persistLesson(L);
    return focusShell(c, head);
  }

  /* ================= TRÄNING / PROV (fokusläge) ================= */
  function startRun(kind, opts) {
    const p = pid();
    if (opts.skill && E.SKILLS[opts.skill]?.profile !== p) return;
    if (kind!=='test'&&opts.skill&&!opts.allowDirect&&!E.readyToTrain(p,opts.skill)) {go('#/l/'+opts.skill+'/0');return;}
    if (kind!=='test'&&!opts.skill&&!opts.skills&&!E.chapterSkills(p,opts.chapter).some(s=>E.readyToTrain(p,s.id))) {go('#/k/'+opts.chapter);return;}
    if (!/^#\/(run|prov)(\/|$)/.test(location.hash)) UI.runFrom = location.hash || '#/trana';
    let items, title;
    if (kind === 'test') { items = E.testSet(p, opts.chapter); title = 'Provläge · ' + chName(opts.chapter); }
    else if (opts.skill) { items = E.trainingSet(p, { skill: opts.skill, n: opts.n || 5 }); title = 'Träna · ' + E.SKILLS[opts.skill].title; }
    else if (opts.skills) { items = E.trainingSet(p, { skills: opts.skills, n: opts.n || 5 }); title = 'Nya frågor på samma moment'; }
    else { items = E.trainingSet(p, { chapter: opts.chapter, n: 5, learnedOnly:true }); title = 'Blandträning · ' + chName(opts.chapter); }
    if(!items.length){toast('Du har gjort alla nya frågor här. Välj ett annat moment.');return;}
    UI.run = { kind, items, idx: 0, res: [], title, chapter: opts.chapter || (opts.skill && E.SKILLS[opts.skill].ch), skill: opts.skill, allowDirect: !!opts.allowDirect };
    UI.ex = null;
    go(kind === 'test' ? '#/prov' : '#/run');
  }
  function viewRun() {
    const run = UI.run; if (!run || !run.items.length) { go('#/trana'); return ''; }
    const test = run.kind === 'test', n = run.items.length;
    if (run.idx >= n) return viewRunDone();
    const it = run.items[run.idx];
    if (!UI.ex || UI.ex.sid !== it.s || UI.ex.key !== it.key || UI.ex.mode !== (test ? 'test' : 'train')) UI.ex = newEx(it.s, it.key, test ? 'test' : 'train');
    const ex = UI.ex;
    const label = test ? `Fråga ${run.idx + 1} av ${n}` : run.skill ? `Fråga ${run.idx + 1} av ${n}` : `Fråga ${run.idx + 1} av ${n} · blandat – välj metod själv`;
    let c = exerciseHTML(ex, { label });
    if (!test && ex.done) c += `<div class="actions"><button class="btn block" data-a="runnext">${run.idx + 1 < n ? 'Nästa fråga' : 'Se resultat'}</button></div>`;
    if (!test && !ex.done && (ex.wrong >= 1 || ex.hints > 0)) c += `<div class="actions"><button class="btn text" data-a="skip">Hoppa över</button></div>`;
    return focusShell(c, { title: run.title, sub: test ? 'Inga ledtrådar' : 'Träning', steps: n, cur: run.idx, exit: UI.runFrom || '#/trana' });
  }
  function viewRunDone() {
    const run = UI.run, test = run.kind === 'test';
    const ok = run.res.filter(r => r.ok).length, n = run.res.length;
    const firstOk = run.res.filter(r => r.first && !r.h).length;
    // analys per moment
    const by = {};
    run.res.forEach(r => { (by[r.s] = by[r.s] || []).push(r); });
    const rows = Object.entries(by).map(([sid, rs]) => {
      const s = E.SKILLS[sid], good = rs.every(r => test ? r.ok : r.first && !r.h);
      const mcs = [...new Set(rs.map(r => r.mc).filter(Boolean))];
      return `<div><span class="mark ${good ? 'ok' : 'no'}">${good ? '✓' : '!'}</span><div><b>${esc(s.title)}</b>${good ? '<div class="mut small">Klarade du själv.</div>' : mcs.length ? mcs.map(m => `<div class="small">${R(m)}</div>`).join('') : `<div class="small mut">${test ? 'Fel svar – repetera metoden.' : 'Vi tränar vidare här.'}</div>`}</div></div>`;
    }).join('');
    const wrong = run.res.filter(r => !(test ? r.ok : r.first && !r.h)).map(r => ({ s: r.s, key: r.key }));
    const nextStep = wrong.length
      ? 'En bra plan: titta på förklaringen för en svår fråga, säg metoden med egna ord och prova igen. Ett försök räcker som nästa steg.'
      : 'Du tog dig igenom passet. Prova att förklara ett av dina svar med egna ord, och testa igen en annan dag för att stärka minnet.';
    const save = run.kind === 'test' && !run.saved; if (save) { run.saved = true; E.prof(pid()).tests.push({ ch: run.chapter, n, ok, t: Date.now() }); E.save(); }
    const c = `<div class="center"><div class="done-mark">${I.check}</div><p class="eyebrow">${test ? 'Provläge klart' : 'Passet klart'}</p>
      <h1>${test ? `${ok} av ${n} rätt` : `${firstOk} av ${n} helt själv`}</h1>
      <p class="mut">${test ? 'Här är analysen per moment – det är den som är viktig, inte poängen.' : `${ok} av ${n} rätt till slut.`}</p></div>
      <div class="joy-reflect" role="note"><strong>En liten sak till</strong><p>${esc(nextStep)}</p></div>
      <div class="card analysis"><h3>Analys</h3>${rows}</div>
      <div class="actions">${wrong.length ? `<button class="btn block" data-a="retrywrong">Öva på det som gick fel (${wrong.length})</button>` : `<button class="btn block" data-a="again">Ett pass till</button>`}<button class="btn ghost block" data-a="nav" data-h="#/">Till start</button></div>`;
    UI.runWrong = wrong;
    return focusShell(c, { title: run.title, sub: 'Resultat', exit: '#/' });
  }

  /* ---------- Kort riktad repetition ---------- */
  function viewMicro() {
    const m=UI.micro;if(!m||!m.item)return viewHome();
    if(m.finished)return focusShell('<div class="mo-micro-end"><p class="eyebrow">Klart för idag</p><h1>Du har testat två nya uppgifter.</h1><p>Det viktigaste är hur metoden fungerar. Testa nya tal en annan dag.</p><div class="actions"><button class="btn block" data-a="nav" data-h="#/">Till start</button></div></div>',{title:'Kort repetition',sub:'Två nya uppgifter',exit:'#/'});
    const item=m.item;
    if (!m.done) window.MO_STUDY?.beginActivity?.(pid(), 'math', m.sid + ':' + item.key);
    const message=m.done?'<div class="box good" role="status"><strong>Rätt!</strong> '+(m.wrong?'Du rättade till metoden.':'Du löste en ny uppgift direkt.')+'<details style="margin-top:8px"><summary>Varför fungerar det?</summary><p>'+esc(item.start||item.method||'Samla likadana termer och kontrollera att uttryckets värde inte ändras.')+'</p></details></div>':m.wrong?'<div class="box bad" role="status"><strong>Prova igen.</strong> '+(m.wrong===1?'Börja med rätt räknesätt – en sak i taget.':'Skriv ett mellanled på papper och kontrollera tecken och parenteser.')+'</div>':'';
    const form=m.done?'':'<form data-form="micro" novalidate><label for="micro-answer" class="mo-micro-label">Ditt svar</label><input id="micro-answer" class="mo-micro-input" inputmode="'+(item.type==='expr'?'text':'decimal')+'" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="'+(item.type==='expr'?'Exempel: 4x+6':'Skriv talet')+'" maxlength="100" value="'+esc(m.value||'')+'"><button class="btn block" type="submit">Kontrollera</button></form>';
    const next=m.done?'<div class="actions"><button class="btn block" data-a="microNext">'+(m.idx===0?'Nästa nya uppgift':'Avsluta')+'</button></div>':'';
    const c='<section class="mo-micro"><p class="eyebrow">Riktad träning · '+(m.idx+1)+' av 2</p><h1>Ett nytt exempel</h1><p class="mo-micro-question">'+esc(item.q)+'</p>'+form+message+next+'<p class="mut small">Inga extra steg krävs. Skriv gärna på papper om det hjälper dig.</p></section>';
    return focusShell(c,{title:'Kort repetition',sub:'Två nya uppgifter',exit:'#/'});
  }
  /* ================= ARK (sök, formel, profil) ================= */
  function openSheet(s) { UI.previousFocus = document.activeElement; UI.sheet = s; renderSheet(); }
  function closeSheet() { UI.sheet = null; renderSheet(); if (UI.previousFocus?.isConnected) UI.previousFocus.focus({preventScroll:true}); UI.previousFocus = null; }
  function renderSheet() {
    const s = UI.sheet;
    if (!s) { sheetRoot.innerHTML = ''; document.body.style.overflow = ''; return; }
    document.body.style.overflow = 'hidden';
    let inner = '';
    if (s.type === 'search') {
      const res = s.q ? E.search(pid(), s.q) : [];
      inner = `<div class="sheet-head"><h2 style="margin:0">Sök</h2><button class="icon-btn" data-a="closesheet" aria-label="Stäng">${I.close}</button></div>
        <div class="searchbox">${I.search}<input id="sq" type="search" placeholder="Skriv med egna ord: triangel sida, rabatt…" value="${esc(s.q || '')}" autocomplete="off" aria-label="Sök"></div>
        <div id="sres">${searchResults(res, s.q)}</div>`;
    } else if (s.type === 'formula') {
      const sk = E.SKILLS[s.sid];
      inner = `<div class="sheet-head"><div><p class="eyebrow">Formelkort</p><h2 style="margin:0">${esc(sk.f.name)}</h2></div><button class="icon-btn" data-a="closesheet" aria-label="Stäng">${I.close}</button></div>
        ${formulaBody(sk, { noLink: !!s.inLesson })}`;
     } else if (s.type === 'profile') {
      inner = window.MOProfileChooser.render({active:pid(),closable:true});
    } else if (s.type === 'profile-manage') {
      inner = window.MOProfileChooser.manage();
    }
    sheetRoot.innerHTML = `<div class="scrim${s.type.startsWith("profile") ? " pc-scrim" : ""}" data-a="scrim"><div class="sheet${s.type.startsWith("profile") ? " pc-sheet" : ""}" role="dialog" aria-modal="true"${s.type.startsWith("profile") ? " aria-labelledby=\"pc-title\"" : ""}><div class="grab"></div>${inner}</div></div>`;
    const f = sheetRoot.querySelector('#sq') || sheetRoot.querySelector('.sheet [data-a=closesheet]'); if (f) { f.focus(); if(f.id==='sq'){ const v = f.value; f.value = ''; f.value = v; } }
  }
  function searchResults(res, q) {
    if (!q) return `<p class="mut small">Du behöver inte kunna det rätta ordet. Prova: <i>triangel sida</i>, <i>x båda sidor</i>, <i>diameter</i>, <i>rabatt</i>.</p>`;
    if (!res.length) return `<p class="mut">Hittade inget för "${esc(q)}". Prova ett annat ord.</p>`;
    return res.map(s => `<button class="tap" data-a="formula" data-sid="${s.id}"><div style="min-width:0"><div class="t">${esc(s.title)}</div><div class="s">${esc(SIMPLE && SIMPLE.DATA[s.id] ? SIMPLE.DATA[s.id][0] : s.anchor)}</div></div><span class="chev">${I.chev}</span></button>`).join('');
  }

  /* ================= ROUTER ================= */
  let lastRoute = '';
  function render() {
    if(window.MO_STUDY?.needsAccountCheck?.()){
      window.MO_STUDY?.endActivity?.();
      app.innerHTML='<main class="container" id="main"><section class="card" aria-live="polite"><h1>Öppnar din studieprofil …</h1><p>Vi kontrollerar att framstegen hör till rätt elev. Dina tidigare svar är bevarade.</p><a class="btn" href="study/">Mitt konto</a></section></main>';return;
    }
    const cloud=window.MO_STUDY?.info?.();
    if(['workspace-blocked','workspace-changed','grade-mismatch'].includes(cloud?.status)){
      window.MO_STUDY?.endActivity?.();
      app.innerHTML='<main id="main" class="container" style="padding:26px 16px"><section class="card" role="alert"><h1>Vi behöver bekräfta ditt konto</h1><p>En annan flik eller enhet kan ha ändrat studieprofilen. Vi skyddar dina sparade resultat tills du öppnar rätt konto igen.</p><a class="btn" href="study/">Öppna mitt konto</a></section></main>';return;
    }
    applyTheme();
    if (!pid()) { window.MO_STUDY?.endActivity?.(); app.innerHTML = viewOnboarding(); return; }
    const h = location.hash.replace(/^#\/?/, '');
    if (h !== lastRoute) window.MO_STUDY?.endActivity?.();
    // Re-enter through the current account/grade's checkpoint, not a stale
    // in-memory lesson. Completing a lesson clears only that checkpoint.
    if (/^l\//.test(h) && (!lastRoute || !/^l\//.test(lastRoute))) { UI.lesson = null; UI.ex = null; }
    if (/^l\//.test(h) && lastRoute && !/^l\//.test(lastRoute)) UI.lessonFrom = '#/' + lastRoute;
    const parts = h.split('/').filter(Boolean);
    let html = '';
    try {
      switch (parts[0]) {
        case undefined: case '': html = viewHome(); break;
        case 'formler': html = viewFormler(); break;
        case 'knep': html = viewKnep(); break;
        case 'trana': html = viewTrana(); break;
        case 'micro': html = viewMicro(); break;
        case 'tabell': {
          const sub = parts.slice(1).join('/');
          const inside = '<div id="arena" aria-label="Tabellarenan"></div>';
          html = ['practice','mixed','duel/play'].includes(sub)
            ? focusShell(inside,{title:'Tabellarenan',sub:'Träna och spela',exit:'#/tabell/home'})
            : shell(inside,'tabell');
          break;
        }
        case 'cup': html = focusShell('<div id="cup" aria-label="Matte OS Cup"></div>', { title: 'Matte OS Cup', sub: 'Spela tillsammans', exit: '#/tabell/home' }); break;
        case 'k': html = viewChapter(parts[1]); break;
        case 'l': html = viewLesson(parts[1], parts[2]); break;
        case 'run': case 'prov': html = viewRun(); break;
        case 'rest': html = viewRest(parts[1]); break;
        case 'installningar': html = viewSettings(); break;
        default: html = viewHome();
      }
    } catch (err) {
      console.error(err);
      html = shell(`<div class="card"><h2>Något gick fel</h2><p class="mut">Sidan kunde inte visas. Dina framsteg är sparade.</p><button class="btn" data-a="nav" data-h="#/">Till start</button></div>`, 'home');
    }
    if (html) app.innerHTML = html;
    if (parts[0] !== 'cup' && window.MOCup) window.MOCup.unmount();
    if (parts[0] === 'cup') {
      try { window.MOCup.mount({ join: parts[1] === 'join' ? parts[2] : null }); }
      catch (error) { console.error('Matte OS Cup could not mount', error); app.innerHTML = shell('<div class="card"><h2>Matte OS Cup kunde inte öppnas</h2><p class="mut">Ladda om sidan.</p><a class="btn" href="#/tabell/home">Till Tabellarenan</a></div>', 'trana'); }
    }
    if(parts[0]==='tabell'){
      try{
        if(!window.MOTabellArena)throw new Error('Tabellarenan module not loaded');
        window.MOTabellArena.mount();
      }catch(error){
        console.error('Tabellarenan could not mount',error);
        app.innerHTML=shell('<div class="card"><h2>Tabellarenan kunde inte öppnas</h2><p class="mut">Prova att ladda om sidan. Dina sparade framsteg finns kvar.</p><a class="btn" href="#/">Till Matte OS</a></div>','trana');
      }
    }
    markReveals(h !== lastRoute);
    if (h !== lastRoute) { window.scrollTo(0, 0); lastRoute = h; if (!['cup','tabell','run','prov'].includes(parts[0])) focusMainHeading(); }
  }
  function markReveals(newRoute) {
    if (newRoute || !UI.seen) UI.seen = new Set();
    app.querySelectorAll('.reveal').forEach(el => { const k = el.className + '|' + el.textContent.slice(0, 80); if (UI.seen.has(k)) el.classList.add('still'); else UI.seen.add(k); });
  }
  function rerenderKeepScroll() { const y = window.scrollY; render(); window.scrollTo(0, y); }
  window.MO_RENDER = rerenderKeepScroll;

  /* ================= HÄNDELSER ================= */
  const actions = {
    appearance:()=>{setMode(mode()==='dark'?'light':'dark');render()},
    nav: b => { closeSheet(); go(b.dataset.h); },
    exit: b => { UI.ex = null; go(b.dataset.h || '#/'); },
    search: () => openSheet({ type: 'search', q: '' }),
    profile: () => { if(signedLearner()){window.location.assign('study/');return;} openSheet({type:'profile'}); },
    closesheet: () => closeSheet(),
    scrim: (b, e) => { if (e.target === b) closeSheet(); },
    pickprofile: b => { if(signedLearner()){closeSheet();return;} if (UI.run && UI.ex && !window.confirm("Du har en pågående uppgift. Byta profil och lämna den?")) return; E.state().active = b.dataset.p; E.save(); UI.lesson = null; UI.run = null; UI.ex = null; UI.fch = null; closeSheet(); go(/^#\/cup(\/|$)/.test(location.hash) ? location.hash : '#/'); render(); },
    profilemanage: () => { if (!UI.sheet) openSheet({type:'profile-manage'}); else {UI.sheet={type:'profile-manage'};renderSheet();} },
    profileback: () => {UI.sheet={type:'profile'};renderSheet();},
    profilenew: () => {
      const guests = window.MOTogether;
      if (!guests || !guests.status().storageOk) {toast('Gästprofilen kan inte sparas på den här enheten.');return;}
      const g = guests.addGuest('Joker ' + (guests.load().guests.length + 1));
      if (!g) {toast('Maximalt antal lokala gästprofiler är nått.');return;}
      window.location.assign('tillsammans/?guest=' + encodeURIComponent(g.id) + '&edit=1');
    },
    profilenamesave: b => {
      const id = b.dataset.p;
      if (id !== 'grade8' && id !== 'grade9') return;
      const f = document.getElementById('pc-name-' + id);
      if (!f) return;
      E.prof(id).name = f.value.trim().slice(0, 30);
      E.save();
      render();
      renderSheet();
      const updated = document.getElementById('pc-name-' + id);
      if (updated) updated.setAttribute('aria-label', 'Namn sparat för ' + CORE.profiles[id].label);
      toast('Namnet är sparat, skolresultaten är kvar.');
    },
    ['profile-settings']: () => { if (!pid()) {toast('Välj Åk 8 eller Åk 9 först.');return;} closeSheet();go('#/installningar'); },

    formula: b => openSheet({ type: 'formula', sid: b.dataset.sid, inLesson: /^#\/(l|run|prov)\//.test(location.hash + '/') }),
    ftoggle: b => { const id = b.dataset.sid; UI.fopen.has(id) ? UI.fopen.delete(id) : UI.fopen.add(id); rerenderKeepScroll(); },
    fch: b => { UI.fch = b.dataset.ch; UI.fopen.clear(); render(); },
    startTrain: b => { closeSheet(); startRun('train', b.dataset.sid ? { skill: b.dataset.sid, allowDirect: b.dataset.skipIntro==='1' } : { chapter: b.dataset.ch }); },
    startMicro: b => {
      const sid=b.dataset.sid;closeSheet();
      if(!['f8-expressions','f8-equations'].includes(sid)||E.SKILLS[sid]?.profile!==pid())return;
      if(!E.readyToTrain(pid(),sid)){go('#/l/'+sid+'/0');return;}
      const items=E.trainingSet(pid(),{skill:sid,n:2,openOnly:true}).map(q=>E.item(q.s,q.key));
      if(items.length<2){toast('Välj ett annat moment för fler nya uppgifter.');return;}
      UI.micro={sid,items,idx:0,item:items[0],value:'',wrong:0,done:false,finished:false};
      go('#/micro');
    },
    microNext:()=>{
      const m=UI.micro;if(!m?.done)return;
      if(m.idx===1){m.finished=true;render();return;}
      m.idx=1;m.item=m.items[1];m.value='';m.wrong=0;m.done=false;render();
    },
    startTest: b => { closeSheet(); window.location.assign('prov/?g=' + encodeURIComponent(pid()) + '&ch=' + encodeURIComponent(b.dataset.ch)); },
    reveal: () => { UI.lesson.reveal++; rerenderKeepScroll(); },
    gsr: b => { UI.lesson[b.dataset.k] = true; rerenderKeepScroll(); },
    rule: b => { const L = UI.lesson, i = +b.dataset.i; L.rule = i; if (i === L.guided?.rc) L.ruleOk = true; rerenderKeepScroll(); },
    pick: b => { if (UI.ex && !UI.ex.done) { UI.ex.pick = b.dataset.v; UI.ex.status = null; rerenderKeepScroll(); } },
    hint: () => { if (UI.ex) { UI.ex.hints++; rerenderKeepScroll(); } },
    showsol: () => { const ex = UI.ex; if (!ex) return; ex.sol = true; ex.hints = Math.max(ex.hints, 1); if (!ex.done) { ex.done = true; ex.status = 'shown'; if (ex.first === null) ex.first = false; finishEx(ex); } rerenderKeepScroll(); },
    key: b => { const t = document.getElementById(b.dataset.t); if (!t) return; let k = b.dataset.k; if (k === 'x²') k = 'x²'; const s = t.selectionStart ?? t.value.length, e = t.selectionEnd ?? t.value.length; t.value = t.value.slice(0, s) + k + t.value.slice(e); t.focus(); const p = s + k.length; try { t.setSelectionRange(p, p); } catch (er) { } if (UI.ex) { if (b.dataset.t === 'anse') UI.ex.valE = t.value; else UI.ex.val = t.value; } },
    solonext: () => {
      const L = UI.lesson, ex = UI.ex;
      if (!L?.solo || !ex?.done || ex.mode !== 'solo' || L.scope !== lessonScope() || ex.key !== L.solo[L.soloIdx]?.key) return;
      UI.ex = null;
      if (L.soloIdx + 1 < L.solo.length) { L.soloIdx++; render(); window.scrollTo(0, 0); focusMainHeading(); }
      else go(`#/l/${L.sid}/4`);
    },
    runnext: () => { const run = UI.run, ex = UI.ex; run.res.push({ s: ex.sid, key: ex.key, ok: ex.ok, first: ex.first, h: ex.hints, mc: ex.mc }); run.idx++; UI.ex = null; render(); window.scrollTo(0, 0); },
    skip: () => { const ex = UI.ex; if (!ex) return; ex.done = true; ex.ok = false; if (ex.first === null) ex.first = false; finishEx(ex); actions.runnext(); },
    retrywrong: () => startRun('train', { skills: [...new Set(UI.runWrong.map(x=>x.s))], n: Math.min(6, Math.max(2,UI.runWrong.length)), chapter: UI.run.chapter }),
    again: () => { const r = UI.run; startRun(r.kind === 'test' ? 'test' : 'train', r.skill ? { skill: r.skill, allowDirect: r.allowDirect } : { chapter: r.chapter }); },
    restdone: b => { const pr = E.prof(pid()); pr.rests[b.dataset.id] = { ...(pr.rests[b.dataset.id] || {}), done: true }; E.save(); toast('Restprovet är markerat som gjort.'); go('#/'); },
    savename: () => { const v = (document.getElementById('pname').value || '').trim().slice(0, 30); E.prof(pid()).name = v; E.save(); toast(v ? 'Namnet är sparat på den här enheten.' : 'Namnet är borttaget.'); render(); },
    export: () => {
      const blob = new Blob([E.exportData()], { type: 'application/json' });
      const d = E.now().toISOString().slice(0, 10), name = `matte-os-backup-${d}.json`;
      const file = typeof File === 'function' ? new File([blob], name, { type: 'application/json' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Matte OS säkerhetskopia' }).catch(() => download(blob, name)); }
      else download(blob, name);
    },
    import: () => document.getElementById('importfile').click(),
    reset: () => { if (!UI.confirmReset) { UI.confirmReset = true; render(); setTimeout(() => { UI.confirmReset = false; }, 6000); return; } UI.confirmReset = false; clearLesson(lessonScope()); E.resetProfile(pid()); UI.lesson = null; toast('Framstegen är nollställda.'); go('#/'); }
  };
  function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast('Säkerhetskopian är sparad.'); }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    // The backdrop surrounds ordinary <a> links in the sheet. Do NOT cancel their navigation.
    // Only a direct backdrop click should close the sheet.
    if (b.dataset.a === 'scrim' && e.target !== b) return;
    const a = actions[b.dataset.a]; if (!a) return;
    if (b.tagName === 'INPUT') return;
    e.preventDefault(); a(b, e);
  });
  document.addEventListener('submit', e => {
    const mf=e.target.closest('form[data-form="micro"]');
    if(mf){
      e.preventDefault();
      const m=UI.micro,field=document.getElementById('micro-answer');if(!m||!field||m.done)return;
      const raw=field.value.trim();m.value=raw.slice(0,100);
      const result=M.check(m.item,raw);if(result.status==='empty'||result.status==='invalid'){toast('Skriv ett läsbart svar först.');return;}
      window.MO_STUDY?.capture({grade:pid(),module:'math',question_id:m.sid+':'+m.item.key,question_text:m.item.q,answer:raw,solution_text:String(m.item.a),is_correct:!!result.ok,help_used:false,type:m.item.type,mode:'train',content_version:CORE.version});
      if(result.ok){m.done=true;E.record(pid(),{s:m.sid,x:m.item.key,ok:true,first:m.wrong===0,h:0,w:m.wrong,sol:false,m:'train'});}
      else{m.wrong++;}
      render();return;
    }
    const f = e.target.closest('form[data-form="answer"]'); if (!f) return;
    e.preventDefault();
    const ex = UI.ex; if (!ex) return;
    const now = Date.now(); if (ex._t && now - ex._t < 350) return; ex._t = now; // dubbeltryck
    submitAnswer(ex);
    if (ex.mode === 'test' && ex.done) { const run = UI.run; run.res.push({ s: ex.sid, key: ex.key, ok: ex.ok, first: ex.first, h: 0, mc: ex.mc }); run.idx++; UI.ex = null; render(); window.scrollTo(0, 0); return; }
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    rerenderKeepScroll();
    const fb = document.querySelector('.fb .box'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'ans' && UI.ex) UI.ex.val = t.value;
    if (t.id === 'ansm' && UI.ex) UI.ex.val = t.value;
    if (t.id === 'anse' && UI.ex) UI.ex.valE = t.value;
    if (/^mo-work-[12]$/.test(t.id) && UI.ex) { UI.ex.work = UI.ex.work || []; UI.ex.work[Number(t.id.at(-1))-1] = t.value.slice(0,140); UI.ex.workOpen = true; }
    if (t.id === 'fq') { UI.fq = t.value; const q = t.value.trim(); const list = q ? E.search(pid(), q) : E.chapterSkills(pid(), UI.fch); const fl = document.getElementById('flist'); if (fl) fl.innerHTML = list.map(formulaCard).join('') || '<p class="mut">Inga träffar. Prova ett annat ord.</p>'; }
    if (t.id === 'sq' && UI.sheet) { UI.sheet.q = t.value; document.getElementById('sres').innerHTML = searchResults(t.value.trim() ? E.search(pid(), t.value) : [], t.value.trim()); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'restdate') { const pr = E.prof(pid()); pr.rests[t.dataset.id] = { ...(pr.rests[t.dataset.id] || {}), date: t.value || null }; E.save(); toast(t.value ? 'Datumet är sparat.' : 'Datumet är borttaget.'); render(); }
    if (t.id === 'importfile' && t.files && t.files[0]) { const rd = new FileReader(); rd.onload = () => {
      if (!window.confirm('Återställa säkerhetskopian? Den ersätter befintliga matteframsteg på den här enheten. Spara en kopia av nuvarande framsteg först om du vill behålla dem.')) return;
      const r = E.importData(String(rd.result)); toast(r.msg); render();
    }; rd.readAsText(t.files[0]); t.value = ''; }
    if (t.id === 'fq') { /* hanteras av input */ }
  });
  // iPhone: när tangentbordet öppnas – håll svarsfält + Kontrollera synliga
  document.addEventListener('focusin', e => {
    const t = e.target; if (!t.matches || !t.matches('#ans, #ansm, #anse')) return;
    setTimeout(() => { const f = t.closest('form'); if (!f || !f.getBoundingClientRect) return; const r = f.getBoundingClientRect(), vh = (window.visualViewport ? window.visualViewport.height : window.innerHeight); if (r.top < 60 || r.bottom > vh - 8) f.scrollIntoView({ block: 'end' }); }, 320);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.sheet) closeSheet(); });
  // formelsök-rutan: håll fokus när listan ritas om
  window.addEventListener('hashchange', () => { if (UI.sheet) closeSheet(); render(); });

  /* A persistent warning if the device cannot save progress. */
  document.addEventListener('matte-os-storage-error', () => {
    if (document.getElementById('mo-storage-warning')) return;
    const w = document.createElement('div');
    w.id = 'mo-storage-warning'; w.className = 'storage-warning'; w.setAttribute('role', 'alert');
    w.textContent = 'Framstegen kunde inte sparas på den här enheten. Kontrollera lagringsutrymmet och spara en säkerhetskopia.';
    document.body.prepend(w);
  });
  /* ================= START ================= */
  E.load();
  E.migrateV4().then(n => { if (n) { toast(`Tidigare framsteg flyttades över (${n} svar).`); render(); } });
  render();
  let displayedLearner=(()=>{const p=window.MO_STUDY?.profile?.();const status=window.MO_STUDY?.info?.()?.status||'';const gate=['workspace-blocked','workspace-changed','grade-mismatch'].includes(status)?status:'ready';return (p?.role==='learner'?p.user_id+':'+p.grade:'')+'|'+gate+'|'+(window.MO_STUDY?.needsAccountCheck?.()?'check':'ok');})();window.addEventListener('matte-study-status',()=>{if(document.querySelector('#pc-login button:disabled'))return;const p=window.MO_STUDY?.profile?.();const status=window.MO_STUDY?.info?.()?.status||'';const gate=['workspace-blocked','workspace-changed','grade-mismatch'].includes(status)?status:'ready';const next=(p?.role==='learner'?p.user_id+':'+p.grade:'')+'|'+gate+'|'+(window.MO_STUDY?.needsAccountCheck?.()?'check':'ok');if(next!==displayedLearner){displayedLearner=next;render();}});
  // A single consistent profile chooser across Maths and Lärande.
  if (pid() && new URLSearchParams(location.search).get('profiles') === '1') {
    openSheet({ type: 'profile' });
    try {
      const url = new URL(location.href); url.searchParams.delete('profiles');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (_) { /* choice still works with the query kept */ }
  }

  // Service worker: ny version tas i bruk direkt, men laddar bara om när eleven inte är mitt i en uppgift.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').then(reg => {
      if (reg.waiting) reg.waiting.postMessage('skip');
      reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) w.postMessage('skip'); }); });
      setInterval(() => reg.update().catch(() => { }), 60 * 60 * 1000);
    }).catch(() => { });
    // On first install the current HTML is already fresh. Reloading on the
    // initial claim can drop the first navigation or an unfinished login.
    let controlled=!!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!controlled) { controlled=true; return; }
      if (reloaded) return;
      const busy = /^#\/(l|run|prov|micro)(\/|$)/.test(location.hash + '/') || /^#\/tabell\/(practice|mixed|duel\/play)(\/|$)/.test(location.hash + '/') || /^#\/cup(\/|$)/.test(location.hash + '/');
      if (busy) { window.__moPendingReload = true; return; }
      reloaded = true; location.reload();
    });
    window.addEventListener('hashchange', () => { if (window.__moPendingReload && !(/^#\/(l|run|prov|micro)(\/|$)/.test(location.hash + '/') || /^#\/tabell\/run(\/|$)/.test(location.hash + '/') || /^#\/cup(\/|$)/.test(location.hash + '/'))) { window.__moPendingReload = false; location.reload(); } });
  }
  window.__MO_UI = UI; // för automatiska tester
})();

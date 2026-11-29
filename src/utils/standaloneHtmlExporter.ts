import { TEACHER_CONFIG } from '../config/teacherConfig';

/**
 * Menghasilkan 1 berkas HTML mandiri lengkap (HTML + CSS + JS inline)
 * yang dapat dibuka luring di HP siswa maupun laptop sekolah tanpa backend.
 */
export function downloadStandaloneHtmlFile() {
  const configJson = JSON.stringify(TEACHER_CONFIG, null, 2).replace(/<\/script>/gi, '<\\/script>');

  const htmlContent = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${TEACHER_CONFIG.appTitle} — ${TEACHER_CONFIG.schoolName}</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"><\/script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"><\/script>
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
      --accent: #0284c7;
      --accent-hover: #0369a1;
      --emerald: #059669;
      --amber: #d97706;
      --rose: #dc2626;
      --radius: 12px;
      --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--font-sans);
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
    }
    body.large-font { font-size: 18px; }
    body.large-font p, body.large-font li, body.large-font input, body.large-font textarea, body.large-font select {
      font-size: 1.05rem;
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { transition: none !important; animation: none !important; }
    }
    :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .container { max-width: 1120px; margin: 0 auto; padding: 16px; }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .topbar {
      max-width: 1120px;
      margin: 0 auto;
      padding: 12px 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand { font-weight: 700; font-size: 1.15rem; color: var(--text); }
    .toolbar {
      background: #f1f5f9;
      border-top: 1px solid var(--border);
      padding: 10px 16px;
    }
    .toolbar-inner {
      max-width: 1120px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 0.85rem;
    }
    .stepper {
      max-width: 1120px;
      margin: 10px auto 0;
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 4px;
    }
    .step-btn {
      padding: 8px 12px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--muted);
      font-size: 0.8rem;
      font-weight: 600;
      white-space: nowrap;
      cursor: pointer;
      min-height: 38px;
    }
    .step-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .step-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      margin-bottom: 18px;
    }
    .mascot {
      display: flex;
      gap: 14px;
      align-items: center;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 16px;
      margin-bottom: 18px;
    }
    .mascot-avatar {
      width: 64px;
      height: 64px;
      border-radius: 12px;
      background: #e0f2fe;
      border: 1px solid #bae6fd;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .grid-2 { display: grid; grid-template-columns: 1fr; gap: 16px; }
    @media (min-width: 820px) { .grid-2 { grid-template-columns: 1fr 1fr; } }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 10px 16px;
      min-height: 44px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
    }
    .btn-primary { background: var(--accent); color: #fff; border-color: var(--accent); }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-emerald { background: var(--emerald); color: #fff; border-color: var(--emerald); }
    .btn-danger { color: var(--rose); border-color: #fecdd3; background: #fff1f2; }
    .btn-sm { min-height: 36px; padding: 6px 12px; font-size: 0.8rem; }
    label { display: block; font-weight: 600; font-size: 0.9rem; margin-bottom: 6px; }
    input, select, textarea {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-family: inherit;
      font-size: 0.92rem;
      background: #f8fafc;
      color: var(--text);
    }
    .mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
    .alert-error {
      background: #fff1f2;
      border: 1px solid #fecdd3;
      color: #9f1239;
      padding: 12px;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 600;
      margin-bottom: 14px;
    }
    .alert-info {
      background: #fffbeb;
      border: 1px solid #fde68a;
      color: #78350f;
      padding: 12px;
      border-radius: 8px;
      font-size: 0.85rem;
      margin-top: 12px;
    }
    table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
    th, td { border: 1px solid var(--border); padding: 8px; text-align: left; }
    th { background: #f1f5f9; }
    .punnett-table th, .punnett-table td { text-align: center; }
    .nav-footer { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 14px; }
    .opt-btn {
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      margin-bottom: 8px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: #fff;
      cursor: pointer;
      min-height: 44px;
      font-size: 0.9rem;
    }
    .opt-btn.selected { border-color: var(--accent); background: #f0f9ff; font-weight: 600; }
    .opt-btn.correct { border-color: var(--emerald); background: #ecfdf5; }
    .opt-btn.wrong { border-color: var(--rose); background: #fff1f2; }
    .progress-bar { width: 100%; height: 6px; background: #e2e8f0; border-radius: 99px; overflow: hidden; margin-top: 8px; }
    .progress-fill { height: 100%; background: var(--accent); transition: width 0.25s; }
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(15,23,42,0.55);
      display: none; align-items: center; justify-content: center; padding: 16px; z-index: 50;
    }
    .modal-backdrop.open { display: flex; }
    .modal-box {
      background: #fff; border-radius: 14px; max-width: 720px; width: 100%;
      max-height: 85vh; overflow-y: auto; padding: 20px; border: 1px solid var(--border);
    }
  </style>
</head>
<body>
  <header>
    <div class="topbar">
      <div class="brand">${TEACHER_CONFIG.appTitle}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm" onclick="openModal('scienceModal')">Rujukan Sains</button>
        <button type="button" class="btn btn-sm" onclick="toggleFont()">Perbesar Teks</button>
        <button type="button" class="btn btn-sm" id="bgmBtn" onclick="toggleBgm()">Musik OST: Nyala</button>
        <button type="button" class="btn btn-sm" id="muteBtn" onclick="toggleMute()">Suara Aktif</button>
        <button type="button" class="btn btn-sm btn-danger" onclick="openModal('resetModal')">Mulai Ulang</button>
      </div>
    </div>
    <div class="toolbar">
      <div class="toolbar-inner">
        <span><strong>${TEACHER_CONFIG.schoolName}</strong> · ${TEACHER_CONFIG.gradePhase} · <span class="mono" id="pointsDisplay">0 Poin</span></span>
        <span class="mono" id="progressLabel">Tahap 0 / 8</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" id="progressFill" style="width:11%"></div></div>
      <div class="stepper" id="stepper"></div>
    </div>
  </header>

  <main class="container">
    <div class="mascot">
      <div class="mascot-avatar" aria-hidden="true">
        <svg viewBox="0 0 80 80" width="52" height="52">
          <path d="M18 76 C18 58 26 52 40 52 C54 52 62 58 62 76 Z" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.2"/>
          <circle cx="40" cy="31" r="16" fill="#FEF3C7" stroke="#0F172A" stroke-width="1.8"/>
          <path d="M24 29 C24 16 32 12 40 12 C49 12 56 17 56 29 C52 22 46 20 40 20 C33 20 27 23 24 29 Z" fill="#0F172A"/>
          <rect x="27" y="26" width="11" height="8" rx="2" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
          <rect x="42" y="26" width="11" height="8" rx="2" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
          <line x1="38" y1="30" x2="42" y2="30" stroke="#0284C7" stroke-width="2"/>
          <path d="M35 38 Q40 42 45 38" fill="none" stroke="#0F172A" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      </div>
      <div>
        <div style="font-size:0.8rem;color:#0369a1;font-weight:700;">${TEACHER_CONFIG.mascotName} · ${TEACHER_CONFIG.mascotRole}</div>
        <div id="mascotMsg" style="font-size:0.92rem;color:#334155;"></div>
      </div>
    </div>

    <div id="errorBox" class="alert-error" style="display:none;"></div>
    <div id="stageRoot"></div>
  </main>

  <!-- Modal Rujukan Sains & Asumsi -->
  <div id="scienceModal" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal-box">
      <h2 style="margin-top:0;">Peta Konsep, Model Ilmiah & Sumber Rujukan</h2>
      <div id="scienceModalBody"></div>
      <div style="text-align:right;margin-top:14px;">
        <button type="button" class="btn btn-primary" onclick="closeModal('scienceModal')">Tutup</button>
      </div>
    </div>
  </div>

  <!-- Modal Konfirmasi Reset -->
  <div id="resetModal" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal-box" style="max-width:440px;">
      <h2 style="margin-top:0;">Mulai Ulang LKPD?</h2>
      <p>Seluruh jawaban dan rekaman percobaan Lab Maya akan dihapus dari perangkat ini.</p>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button type="button" class="btn" onclick="closeModal('resetModal')">Batal</button>
        <button type="button" class="btn btn-danger" onclick="confirmReset()">Ya, Hapus</button>
      </div>
    </div>
  </div>

  <script>
    // =========================================================================
    // KONFIGURASI GURU (MUDAH DIEDIT OLEH GURU IPA)
    // =========================================================================
    const TEACHER_CONFIG = ${configJson};

    const STORAGE_KEY = 'lkpd_punnett_smpn10_jember_v1';
    const MASCOT_TIPS = [
      'Selamat datang! Isi identitasmu dulu sebelum memulai petualangan Lab Maya Pewarisan Sifat.',
      'Amati fenomena edamame Jember dan ciri keluarga, lalu rumuskan pertanyaan serta hipotesis awalmu.',
      'Pelajari kartu konsep genetika, jodohkan istilah, dan jawab mini-kuis berpetunjuk.',
      'Bereksperimenlah di Lab Maya! Rekam minimal 3 percobaan Data Simulasi ke tabel.',
      'Analisis perbandingan peluang teoretis dan data simulasi pada grafik batang otomatis.',
      'Rancang strategi pemuliaan edamame 100% polong hijau untuk petani Jember.',
      'Simpulkan hasil labmu dan tegaskan komitmen menghargai keberagaman fisik manusia.',
      'Jawab 5 soal evaluasi dengan cermat menggunakan analisis Tabel Punnett.',
      'Selamat! Unduh laporan LKPD PDF kamu untuk diserahkan kepada Bapak/Ibu Guru.'
    ];

    function defaultState() {
      return {
        currentMission: 0,
        maxUnlockedMission: 0,
        student: {
          name: '',
          className: '',
          absentNumber: '',
          date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
        },
        mission1: { question: '', hypothesis: '' },
        mission2: { activeTab: 0, matchedPairs: {}, quizAnswers: {}, quizHintsUsed: {} },
        mission3: {
          selectedOrganismId: TEACHER_CONFIG.organisms[0].id,
          dominanceMode: 'complete',
          parent1Type: 'Aa',
          parent2Type: 'Aa',
          sampleSize: 40,
          trials: [],
          independentVar: '',
          dependentVar: '',
          controlVar: '',
          observationNote: ''
        },
        mission4: { selectedTrialId: '', patternInterpretation: '', sampleSizeExplanation: '' },
        mission5: { chosenStrategyId: '', engineeringPlan: '', scientificReason: '', predictedRatio: '', humanDiversityNote: '' },
        mission6: { hypothesisComparison: '', dailyApplication: '', antiDiscriminationCommitment: '' },
        mission7: { answers: {}, hintsUsed: {}, submitted: false },
        gamification: { points: 0, badges: [] },
        accessibility: { largeFont: false, muted: false, bgmEnabled: true }
      };
    }

    let state = loadState();
    let currentSim = null;
    let sharedAudioCtx = null;
    let bgmTimer = null;
    let bgmRunning = false;
    let bgmStepIdx = 0;

    const NOTE_MAP = {
      C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
      C5: 523.25, D5: 587.33, E5: 659.25
    };
    const OST_SEQ = [
      { m: 'G4', d: 1, c: ['C3','E3','G3'] }, { m: 'A4', d: 1 }, { m: 'B4', d: 1 }, { m: 'C5', d: 1.5 }, { m: 'E4', d: 3.5, c: ['F3','A3','C4'] },
      { m: 'G4', d: 1, c: ['C3','E3','G3'] }, { m: 'A4', d: 1 }, { m: 'B4', d: 1 }, { m: 'C5', d: 1.5 }, { m: 'F4', d: 3.5, c: ['F3','A3','C4'] },
      { m: 'G4', d: 1, c: ['E3','G3','B3'] }, { m: 'A4', d: 1 }, { m: 'B4', d: 1 }, { m: 'C5', d: 1.5 }, { m: 'D5', d: 3.5, c: ['A3','C4','E4'] },
      { m: 'E5', d: 1, c: ['F3','A3','C4'] }, { m: 'D5', d: 1 }, { m: 'C5', d: 1 }, { m: 'G4', d: 2 },
      { m: 'A4', d: 1, c: ['G3','B3','D4'] }, { m: 'B4', d: 1 }, { m: 'C5', d: 1 }, { m: 'D5', d: 4 },
      { m: 'G4', d: 1, c: ['C3','E3','G3'] }, { m: 'A4', d: 1 }, { m: 'B4', d: 1 }, { m: 'C5', d: 1.5 }, { m: 'E5', d: 3.5, c: ['A3','C4','E4'] },
      { m: 'D5', d: 1, c: ['F3','A3','C4'] }, { m: 'C5', d: 1 }, { m: 'B4', d: 1 }, { m: 'C5', d: 1.5 }, { m: 'A4', d: 3.5, c: ['G3','B3','D4'] },
      { m: 'G4', d: 1.5, c: ['C3','E3','G3'] }, { m: 'F4', d: 1 }, { m: 'E4', d: 1 }, { m: 'D4', d: 1.5 }, { m: 'C4', d: 4, c: ['C3','G3','C4'] }
    ];

    function ensureAudioCtx() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
        if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
        return sharedAudioCtx;
      } catch (e) { return null; }
    }

    function playOstStep() {
      if (!bgmRunning) return;
      const step = OST_SEQ[bgmStepIdx % OST_SEQ.length];
      const dur = step.d * 0.44;
      const ctx = ensureAudioCtx();
      if (ctx && ctx.state === 'running' && state.accessibility.bgmEnabled && !state.accessibility.muted) {
        try {
          const now = ctx.currentTime;
          if (step.c) {
            step.c.forEach(n => {
              const osc = ctx.createOscillator(), g = ctx.createGain();
              osc.type = 'sine'; osc.frequency.value = NOTE_MAP[n];
              g.gain.setValueAtTime(0.0001, now);
              g.gain.linearRampToValueAtTime(0.013, now + 0.2);
              g.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(1.4, dur * 1.4));
              osc.connect(g); g.connect(ctx.destination);
              osc.start(now); osc.stop(now + Math.max(1.45, dur * 1.45));
            });
          }
          if (step.m && NOTE_MAP[step.m]) {
            const osc = ctx.createOscillator(), g = ctx.createGain();
            osc.type = 'sine'; osc.frequency.value = NOTE_MAP[step.m];
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.036, now + 0.035);
            g.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.14);
            osc.connect(g); g.connect(ctx.destination);
            osc.start(now); osc.stop(now + dur + 0.18);
          }
          bgmStepIdx = (bgmStepIdx + 1) % OST_SEQ.length;
        } catch (e) {}
      }
      bgmTimer = setTimeout(playOstStep, dur * 1000);
    }

    function syncBgm() {
      const btn = document.getElementById('bgmBtn');
      if (btn) btn.textContent = (state.accessibility.bgmEnabled && !state.accessibility.muted) ? 'Musik OST: Nyala' : 'Musik OST: Mati';
      if (state.accessibility.bgmEnabled && !state.accessibility.muted) {
        if (!bgmRunning) { bgmRunning = true; ensureAudioCtx(); playOstStep(); }
      } else {
        bgmRunning = false;
        if (bgmTimer) { clearTimeout(bgmTimer); bgmTimer = null; }
      }
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return Object.assign(defaultState(), JSON.parse(raw));
      } catch (e) {}
      return defaultState();
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {}
    }

    function playSound(freq) {
      if (state.accessibility.muted) return;
      try {
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.15);
      } catch (e) {}
    }

    function getOrganism() {
      return TEACHER_CONFIG.organisms.find(o => o.id === state.mission3.selectedOrganismId) || TEACHER_CONFIG.organisms[0];
    }

    function fmtGeno(type, dom, rec) {
      return type === 'AA' ? dom + dom : type === 'Aa' ? dom + rec : rec + rec;
    }

    function getGametes(type, dom, rec) {
      return type === 'AA' ? [dom, dom] : type === 'Aa' ? [dom, rec] : [rec, rec];
    }

    function combine(a, b, dom, rec) {
      if (a === dom && b === dom) return dom + dom;
      if (a === rec && b === rec) return rec + rec;
      return dom + rec;
    }

    function runSimulation() {
      const org = getOrganism();
      const dom = org.dominantSymbol, rec = org.recessiveSymbol;
      const g1 = getGametes(state.mission3.parent1Type, dom, rec);
      const g2 = getGametes(state.mission3.parent2Type, dom, rec);
      const mode = state.mission3.dominanceMode;
      const N = state.mission3.sampleSize;

      const theoGeno = { [dom+dom]: 0, [dom+rec]: 0, [rec+rec]: 0 };
      const cells = [];
      for (let r=0; r<2; r++) {
        for (let c=0; c<2; c++) {
          const g = combine(g1[c], g2[r], dom, rec);
          theoGeno[g]++;
          const type = g === dom+dom ? 'AA' : g === rec+rec ? 'aa' : 'Aa';
          let pheno = org.dominantPhenotype, color = org.dominantColor;
          if (type === 'aa') { pheno = org.recessivePhenotype; color = org.recessiveColor; }
          else if (type === 'Aa' && mode === 'incomplete') { pheno = org.intermediatePhenotype; color = org.intermediateColor; }
          cells.push({ g, type, pheno, color });
        }
      }

      const theoPhenoMap = {};
      cells.forEach(c => {
        if (!theoPhenoMap[c.pheno]) theoPhenoMap[c.pheno] = { label: c.pheno, count: 0, color: c.color };
        theoPhenoMap[c.pheno].count++;
      });
      const theoreticalPhenotypes = Object.values(theoPhenoMap).map(p => ({ label: p.label, percentage: (p.count / 4) * 100, color: p.color }));

      const simGeno = { [dom+dom]: 0, [dom+rec]: 0, [rec+rec]: 0 };
      const simPhenoMap = {};
      theoreticalPhenotypes.forEach(tp => { simPhenoMap[tp.label] = { label: tp.label, count: 0, color: tp.color }; });
      const individuals = [];

      for (let i=0; i<N; i++) {
        const a1 = g1[Math.random() < 0.5 ? 0 : 1];
        const a2 = g2[Math.random() < 0.5 ? 0 : 1];
        const g = combine(a1, a2, dom, rec);
        const type = g === dom+dom ? 'AA' : g === rec+rec ? 'aa' : 'Aa';
        let pheno = org.dominantPhenotype, color = org.dominantColor;
        if (type === 'aa') { pheno = org.recessivePhenotype; color = org.recessiveColor; }
        else if (type === 'Aa' && mode === 'incomplete') { pheno = org.intermediatePhenotype; color = org.intermediateColor; }
        simGeno[g]++;
        simPhenoMap[pheno].count++;
        individuals.push({ g, type, pheno, color });
      }

      const simulatedPhenotypes = Object.values(simPhenoMap).map(p => ({
        label: p.label,
        count: p.count,
        percentage: Number(((p.count / N) * 100).toFixed(1)),
        color: p.color
      }));

      currentSim = {
        cells, g1, g2, individuals,
        trial: {
          id: 'tr_' + Date.now() + '_' + Math.floor(Math.random()*999),
          organismName: org.name,
          traitName: org.traitName,
          parent1: fmtGeno(state.mission3.parent1Type, dom, rec),
          parent2: fmtGeno(state.mission3.parent2Type, dom, rec),
          sampleSize: N,
          theoreticalGenotypes: theoGeno,
          theoreticalPhenotypes,
          simulatedGenotypes: simGeno,
          simulatedPhenotypes
        }
      };
    }

    function openModal(id) { document.getElementById(id).classList.add('open'); }
    function closeModal(id) { document.getElementById(id).classList.remove('open'); }
    function confirmReset() {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      state = defaultState();
      closeModal('resetModal');
      render();
    }
    function toggleFont() {
      state.accessibility.largeFont = !state.accessibility.largeFont;
      document.body.classList.toggle('large-font', state.accessibility.largeFont);
      saveState();
    }
    function toggleMute() {
      state.accessibility.muted = !state.accessibility.muted;
      document.getElementById('muteBtn').textContent = state.accessibility.muted ? 'Suara Bisu' : 'Suara Aktif';
      syncBgm();
      saveState();
    }
    function toggleBgm() {
      state.accessibility.bgmEnabled = !state.accessibility.bgmEnabled;
      if (state.accessibility.bgmEnabled) state.accessibility.muted = false;
      document.getElementById('muteBtn').textContent = state.accessibility.muted ? 'Suara Bisu' : 'Suara Aktif';
      syncBgm();
      saveState();
    }

    function showError(msg) {
      const box = document.getElementById('errorBox');
      if (!msg) { box.style.display = 'none'; box.textContent = ''; return; }
      box.textContent = msg;
      box.style.display = 'block';
      playSound(240);
    }

    function validateAndNext() {
      const m = state.currentMission;
      showError('');
      if (m === 0) {
        if (!state.student.name.trim() || !state.student.className || !state.student.absentNumber.trim()) {
          return showError('Lengkapi Nama Lengkap, Kelas, dan Nomor Absen terlebih dahulu.');
        }
        awardBadge('badge_start', 30);
      } else if (m === 1) {
        if (state.mission1.question.trim().length < 5 || state.mission1.hypothesis.trim().length < 5) {
          return showError('Tuliskan pertanyaan ilmiah dan dugaan awalmu terlebih dahulu.');
        }
        awardBadge('badge_explorer', 60);
      } else if (m === 2) {
        const matched = Object.keys(state.mission2.matchedPairs).length >= TEACHER_CONFIG.conceptMatchPairs.length;
        const quizDone = TEACHER_CONFIG.conceptMiniQuiz.every(q => state.mission2.quizAnswers[q.id] !== undefined);
        if (!matched || !quizDone) {
          return showError('Selesaikan seluruh aktivitas menjodohkan istilah dan mini-kuis terlebih dahulu.');
        }
        awardBadge('badge_theorist', 70);
      } else if (m === 3) {
        if (state.mission3.trials.length < 3) {
          return showError('Rekam minimal 3 percobaan Data Simulasi ke tabel sebelum melanjutkan.');
        }
        if (!state.mission3.independentVar.trim() || !state.mission3.dependentVar.trim() || !state.mission3.controlVar.trim() || !state.mission3.observationNote.trim()) {
          return showError('Lengkapi seluruh identifikasi variabel dan catatan pengamatan.');
        }
        if (!state.mission4.selectedTrialId) state.mission4.selectedTrialId = state.mission3.trials[state.mission3.trials.length - 1].id;
        awardBadge('badge_experimenter', 100);
      } else if (m === 4) {
        if (state.mission4.patternInterpretation.trim().length < 5 || state.mission4.sampleSizeExplanation.trim().length < 5) {
          return showError('Isi kedua kolom interpretasi pola data dan ukuran sampel terlebih dahulu.');
        }
        awardBadge('badge_mathematician', 70);
      } else if (m === 5) {
        if (!state.mission5.chosenStrategyId || !state.mission5.engineeringPlan.trim() || !state.mission5.scientificReason.trim() || !state.mission5.predictedRatio.trim() || !state.mission5.humanDiversityNote.trim()) {
          return showError('Lengkapi seluruh rancangan solusi pemuliaan dan catatan keberagaman manusia.');
        }
        awardBadge('badge_engineer', 80);
      } else if (m === 6) {
        if (!state.mission6.hypothesisComparison.trim() || !state.mission6.dailyApplication.trim() || !state.mission6.antiDiscriminationCommitment.trim()) {
          return showError('Lengkapi kesimpulan, penerapan sehari-hari, dan refleksi anti-diskriminasi.');
        }
        awardBadge('badge_humanist', 70);
      } else if (m === 7) {
        if (!state.mission7.submitted) {
          return showError('Klik tombol "Periksa Jawaban & Hitung Skor" terlebih dahulu.');
        }
      }

      if (state.currentMission < 8) {
        state.currentMission++;
        if (state.currentMission > state.maxUnlockedMission) state.maxUnlockedMission = state.currentMission;
        playSound(660);
        saveState();
        render();
        window.scrollTo(0, 0);
      }
    }

    function awardBadge(id, pts) {
      if (!state.gamification.badges.includes(id)) {
        state.gamification.badges.push(id);
        state.gamification.points += pts;
      }
    }

    function drawLabCanvas() {
      const canvas = document.getElementById('labCanvas');
      if (!canvas || !currentSim) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width = canvas.clientWidth || 560;
      const h = canvas.height = 220;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      const inds = currentSim.individuals;
      const cols = Math.min(20, Math.max(4, Math.ceil(Math.sqrt(inds.length * 2))));
      const rows = Math.ceil(inds.length / cols);
      const cw = (w - 24) / cols, ch = (h - 24) / Math.max(1, rows);
      const r = Math.max(5, Math.min(12, Math.min(cw, ch) * 0.34));
      inds.forEach((ind, i) => {
        const cx = 12 + (i % cols) * cw + cw / 2;
        const cy = 12 + Math.floor(i / cols) * ch + ch / 2;
        ctx.fillStyle = ind.color;
        if (ind.type === 'aa') {
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        } else {
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        }
      });
    }

    function drawM4Chart() {
      const canvas = document.getElementById('m4Chart');
      if (!canvas) return;
      const trial = state.mission3.trials.find(t => t.id === state.mission4.selectedTrialId) || state.mission3.trials[state.mission3.trials.length - 1];
      if (!trial) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width = canvas.clientWidth || 660;
      const h = canvas.height = 270;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('Grafik Perbandingan Peluang Teoretis vs Data Simulasi (' + trial.organismName + ', N=' + trial.sampleSize + ')', 14, 22);

      const labels = trial.theoreticalPhenotypes.map(p => p.label);
      const cLeft = 48, cTop = 42, cW = w - 70, cH = 165;
      ctx.strokeStyle = '#e2e8f0';
      ctx.fillStyle = '#64748b';
      ctx.font = '11px monospace';
      for (let p=0; p<=100; p+=25) {
        const y = cTop + cH - (p/100)*cH;
        ctx.beginPath(); ctx.moveTo(cLeft, y); ctx.lineTo(cLeft + cW, y); ctx.stroke();
        ctx.fillText(p + '%', 10, y + 4);
      }

      const gw = cW / Math.max(1, labels.length);
      const bw = Math.min(42, gw * 0.28);
      labels.forEach((lbl, idx) => {
        const cx = cLeft + idx * gw + gw / 2;
        const tVal = trial.theoreticalPhenotypes[idx].percentage;
        const sObj = trial.simulatedPhenotypes.find(s => s.label === lbl);
        const sVal = sObj ? sObj.percentage : 0;

        const ht = (tVal / 100) * cH;
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(cx - bw - 4, cTop + cH - ht, bw, ht);
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.fillText(tVal.toFixed(0) + '%', cx - bw/2 - 4, cTop + cH - ht - 5);

        const hs = (sVal / 100) * cH;
        ctx.fillStyle = '#059669';
        ctx.fillRect(cx + 4, cTop + cH - hs, bw, hs);
        ctx.fillText(sVal.toFixed(1) + '%', cx + bw/2 + 4, cTop + cH - hs - 5);

        ctx.fillStyle = '#334155';
        ctx.fillText(lbl.slice(0, 22), cx, cTop + cH + 16);
        ctx.textAlign = 'left';
      });
    }

    function exportPdf() {
      if (!window.jspdf) {
        showError('Library PDF belum termuat (perlu koneksi internet saat pertama kali membuka).');
        return;
      }
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      let y = 18;
      doc.setFillColor(2, 132, 199);
      doc.rect(0, 0, 210, 24, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(13);
      doc.text('LKPD LAB MAYA: ' + TEACHER_CONFIG.topic, 14, 11);
      doc.setFontSize(9);
      doc.text(TEACHER_CONFIG.schoolName + ' | ' + TEACHER_CONFIG.gradePhase, 14, 18);
      y = 32; doc.setTextColor(15, 23, 42);

      const addBlock = (title, text) => {
        if (y > 265) { doc.addPage(); y = 18; }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
        doc.text(title, 14, y); y += 5;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
        const lines = doc.splitTextToSize(text || '-', 180);
        lines.forEach(l => {
          if (y > 275) { doc.addPage(); y = 18; }
          doc.text(l, 16, y); y += 4.6;
        });
        y += 3;
      };

      const printDate = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
      addBlock('Identitas Siswa & Tanggal Cetak', state.student.name + ' | Kelas ' + state.student.className + ' | Absen ' + state.student.absentNumber + ' | Cetak: ' + printDate);
      addBlock('Tujuan Pembelajaran', TEACHER_CONFIG.learningObjectives.map((o, i) => (i+1) + '. ' + o).join('\\n'));
      addBlock('Misi 1 - Pertanyaan & Hipotesis', 'Pertanyaan: ' + state.mission1.question + '\\nHipotesis: ' + state.mission1.hypothesis);
      addBlock('Misi 3 - Variabel Eksperimen', 'Bebas: ' + state.mission3.independentVar + ' | Terikat: ' + state.mission3.dependentVar + ' | Kontrol: ' + state.mission3.controlVar + '\\nCatatan: ' + state.mission3.observationNote);

      doc.autoTable({
        startY: y,
        head: [['No', 'Organisme', 'Persilangan', 'Sampel', 'Genotipe (Data Simulasi)', 'Fenotipe (Data Simulasi)']],
        body: state.mission3.trials.map((t, i) => [
          i + 1,
          t.organismName,
          t.parent1 + ' x ' + t.parent2,
          t.sampleSize + ' ind',
          Object.entries(t.simulatedGenotypes).map(([k,v]) => k+':'+v).join(', '),
          t.simulatedPhenotypes.map(p => p.label.split(' (')[0] + ' (' + p.percentage + '%)').join('; ')
        ]),
        styles: { fontSize: 8 }
      });
      y = doc.lastAutoTable.finalY + 6;

      // Gambar grafik offscreen dari data Misi 4
      const trial = state.mission3.trials.find(t => t.id === state.mission4.selectedTrialId) || state.mission3.trials[state.mission3.trials.length - 1];
      if (trial) {
        const c = document.createElement('canvas');
        c.width = 660; c.height = 270;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 660, 270);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px sans-serif';
        ctx.fillText('Grafik Perbandingan Teoretis vs Data Simulasi (' + trial.organismName + ', N=' + trial.sampleSize + ')', 14, 22);
        const labels = trial.theoreticalPhenotypes.map(p => p.label);
        const gw = 580 / Math.max(1, labels.length);
        const bw = Math.min(42, gw * 0.28);
        labels.forEach((lbl, idx) => {
          const cx = 48 + idx * gw + gw / 2;
          const tVal = trial.theoreticalPhenotypes[idx].percentage;
          const sObj = trial.simulatedPhenotypes.find(s => s.label === lbl);
          const sVal = sObj ? sObj.percentage : 0;
          const ht = (tVal / 100) * 165, hs = (sVal / 100) * 165;
          ctx.fillStyle = '#0284c7'; ctx.fillRect(cx - bw - 4, 42 + 165 - ht, bw, ht);
          ctx.fillStyle = '#059669'; ctx.fillRect(cx + 4, 42 + 165 - hs, bw, hs);
          ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.font = '11px monospace';
          ctx.fillText(tVal.toFixed(0) + '%', cx - bw/2 - 4, 42 + 165 - ht - 4);
          ctx.fillText(sVal.toFixed(1) + '%', cx + bw/2 + 4, 42 + 165 - hs - 4);
          ctx.fillText(lbl.slice(0, 22), cx, 42 + 165 + 16);
        });
        if (y > 205) { doc.addPage(); y = 18; }
        doc.addImage(c.toDataURL('image/png'), 'PNG', 14, y, 180, 64);
        y += 68;
      }

      addBlock('Misi 4 - Olah Data', 'Pola: ' + state.mission4.patternInterpretation + '\\nUkuran Sampel: ' + state.mission4.sampleSizeExplanation);
      addBlock('Misi 5 - Solusi & Keberagaman', 'Rancangan: ' + state.mission5.engineeringPlan + '\\nAlasan: ' + state.mission5.scientificReason + '\\nEtika Manusia: ' + state.mission5.humanDiversityNote);
      addBlock('Misi 6 - Simpulan & Refleksi', 'Kesimpulan: ' + state.mission6.hypothesisComparison + '\\nPenerapan: ' + state.mission6.dailyApplication + '\\nKomitmen Anti-Diskriminasi: ' + state.mission6.antiDiscriminationCommitment);

      const correctCount = TEACHER_CONFIG.evaluationQuestions.filter(q => state.mission7.answers[q.id] === q.correctIndex).length;
      const pct = Math.round((correctCount / TEACHER_CONFIG.evaluationQuestions.length) * 100);
      addBlock('Misi 7 & Pencapaian', 'Skor Evaluasi: ' + pct + '/100 (' + correctCount + '/' + TEACHER_CONFIG.evaluationQuestions.length + ' benar) | Total Poin: ' + state.gamification.points + ' | Lencana: ' + state.gamification.badges.length);
      addBlock('Catatan Asumsi Simulasi', 'Seluruh hasil lab merupakan data simulasi berbasis model monohibrid Hukum Mendel I (1 lokus, 2 alel, segregasi acak sempurna, tanpa mutasi dan tanpa pengaruh lingkungan).');

      const safeName = (state.student.name || 'Siswa').replace(/[^a-zA-Z0-9_-]+/g, '_');
      doc.save('LKPD_PewarisanSifat_' + safeName + '.pdf');
    }

    function render() {
      document.body.classList.toggle('large-font', state.accessibility.largeFont);
      document.getElementById('pointsDisplay').textContent = state.gamification.points + ' Poin';
      document.getElementById('progressLabel').textContent = 'Tahap ' + state.currentMission + ' / 8';
      document.getElementById('progressFill').style.width = Math.round(((state.currentMission + 1) / 9) * 100) + '%';
      document.getElementById('mascotMsg').textContent = MASCOT_TIPS[state.currentMission];

      const labels = ['0. Identitas','1. Masalah','2. Konsep','3. Lab Maya','4. Olah Data','5. Solusi','6. Simpulkan','7. Evaluasi','8. Rekap PDF'];
      document.getElementById('stepper').innerHTML = labels.map((lbl, idx) =>
        '<button type="button" class="step-btn ' + (state.currentMission===idx?'active':'') + '" ' +
        (idx > state.maxUnlockedMission ? 'disabled' : '') +
        ' onclick="state.currentMission=' + idx + ';showError(\\'\\');render();">' + lbl + '</button>'
      ).join('');

      // Isi modal rujukan sains
      const f = TEACHER_CONFIG.pedagogicalFoundation;
      document.getElementById('scienceModalBody').innerHTML =
        '<h3>Peta Konsep</h3><ul>' + f.conceptMap.map(c => '<li>'+c+'</li>').join('') + '</ul>' +
        '<h3>Miskonsepsi yang Diluruskan</h3>' + f.commonMisconceptions.map(x => '<p><strong>Keliru:</strong> '+x.myth+'<br><strong>Benar:</strong> '+x.correction+'</p>').join('') +
        '<h3>Asumsi Model Matematis</h3><ul>' + f.scientificModel.assumptions.map(a => '<li>'+a+'</li>').join('') + '</ul>' +
        '<h3>Sumber Rujukan</h3><ul>' + f.references.map(r => '<li>'+r+'</li>').join('') + '</ul>';

      const root = document.getElementById('stageRoot');
      const m = state.currentMission;

      if (m === 0) {
        root.innerHTML = '<div class="card"><h2>Tahap 0: Identitas Peneliti Muda</h2><p>' + TEACHER_CONFIG.topic + '</p>' +
          '<div class="grid-2"><div><label>Nama Lengkap *</label><input id="inpName" value="' + state.student.name + '" oninput="state.student.name=this.value;saveState()"/></div>' +
          '<div><label>Kelas *</label><select id="inpCls" onchange="state.student.className=this.value;saveState()"><option value="">Pilih Kelas</option>' +
          ['9A','9B','9C','9D','9E','9F','9G','9H'].map(c => '<option value="'+c+'" '+(state.student.className===c?'selected':'')+'>Kelas '+c+'</option>').join('') +
          '</select></div><div><label>Nomor Absen *</label><input type="number" value="'+state.student.absentNumber+'" oninput="state.student.absentNumber=this.value;saveState()"/></div>' +
          '<div><label>Tanggal</label><input readonly value="'+state.student.date+'"/></div></div>' +
          '<div class="nav-footer"><span></span><button type="button" class="btn btn-primary" onclick="validateAndNext()">Mulai Misi 1</button></div></div>';
      } else if (m === 1) {
        root.innerHTML = '<div class="card"><h2>Misi 1: Temukan Masalah Kontekstual Jember</h2>' +
          '<p>Petani edamame di Jember menyilangkan dua tanaman polong hijau, namun sebagian keturunannya berpolong kuning. Di keluarga siswa SMPN 10 Jember, dua orang tua berlesung pipi bisa memiliki anak tanpa lesung pipi.</p>' +
          '<label>Pertanyaan Ilmiahmu *</label><textarea rows="3" oninput="state.mission1.question=this.value;saveState()">'+state.mission1.question+'</textarea>' +
          '<label style="margin-top:12px;">Dugaan Awal (Hipotesis) *</label><textarea rows="3" oninput="state.mission1.hypothesis=this.value;saveState()">'+state.mission1.hypothesis+'</textarea>' +
          '<div class="nav-footer"><button type="button" class="btn" onclick="state.currentMission=0;render()">Kembali</button><button type="button" class="btn btn-primary" onclick="validateAndNext()">Lanjut ke Misi 2</button></div></div>';
      } else if (m === 2) {
        const card = TEACHER_CONFIG.conceptCards[state.mission2.activeTab];
        root.innerHTML = '<div class="card"><h2>Misi 2: Pelajari Konsep</h2><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">' +
          TEACHER_CONFIG.conceptCards.map((c, i) => '<button type="button" class="btn btn-sm '+(state.mission2.activeTab===i?'btn-primary':'')+'" onclick="state.mission2.activeTab='+i+';render()">'+c.title+'</button>').join('') +
          '</div><h3>'+card.title+'</h3><ul>'+card.points.map(p=>'<li>'+p+'</li>').join('')+'</ul></div>' +
          '<div class="card"><h3>Jodohkan Istilah *</h3>' + TEACHER_CONFIG.conceptMatchPairs.map(p =>
            '<div style="margin-bottom:10px;"><label>'+p.term+'</label><select onchange="state.mission2.matchedPairs[\\''+p.id+'\\']=this.value;saveState();render()">' +
            '<option value="">-- Pilih definisi --</option>' + TEACHER_CONFIG.conceptMatchPairs.map(o => '<option value="'+o.id+'" '+(state.mission2.matchedPairs[p.id]===o.id?'selected':'')+'>'+o.definition+'</option>').join('') +
            '</select></div>'
          ).join('') + '</div>' +
          '<div class="card"><h3>Mini-Kuis Konsep *</h3>' + TEACHER_CONFIG.conceptMiniQuiz.map((q, qi) => {
            const ans = state.mission2.quizAnswers[q.id];
            return '<div style="margin-bottom:14px;"><p><strong>'+(qi+1)+'. '+q.question+'</strong></p>' +
              q.options.map((o, oi) => '<button type="button" class="opt-btn '+(ans===oi?(oi===q.correctIndex?'correct':'wrong'):'')+'" onclick="state.mission2.quizAnswers[\\''+q.id+'\\']='+oi+';saveState();render()">'+o+'</button>').join('') +
              (ans !== undefined ? '<p style="font-size:0.85rem;color:#0369a1;">'+q.explanation+'</p>' : '') + '</div>';
          }).join('') +
          '<div class="nav-footer"><button type="button" class="btn" onclick="state.currentMission=1;render()">Kembali</button><button type="button" class="btn btn-primary" onclick="validateAndNext()">Masuk Lab Maya</button></div></div>';
      } else if (m === 3) {
        if (!currentSim) runSimulation();
        const org = getOrganism();
        const dom = org.dominantSymbol, rec = org.recessiveSymbol;
        root.innerHTML = '<div class="grid-2"><div class="card"><h2>Misi 3: Pengaturan Lab Maya</h2>' +
          '<label>Organisme & Sifat</label><select onchange="state.mission3.selectedOrganismId=this.value;runSimulation();saveState();render()">' +
          TEACHER_CONFIG.organisms.map(o => '<option value="'+o.id+'" '+(o.id===org.id?'selected':'')+'>['+o.category+'] '+o.name+' — '+o.traitName+'</option>').join('') +
          '</select><p style="font-size:0.82rem;color:#475569;">'+org.localContext+'</p>' +
          '<label>Pola Dominansi</label><select onchange="state.mission3.dominanceMode=this.value;runSimulation();saveState();render()">' +
          '<option value="complete" '+(state.mission3.dominanceMode==='complete'?'selected':'')+'>Dominansi Penuh</option>' +
          '<option value="incomplete" '+(state.mission3.dominanceMode==='incomplete'?'selected':'')+'>Dominansi Tidak Penuh (Intermediet)</option></select>' +
          '<div class="grid-2" style="margin-top:10px;"><div><label>Induk 1 (P1)</label><select onchange="state.mission3.parent1Type=this.value;runSimulation();saveState();render()">' +
          ['AA','Aa','aa'].map(g => '<option value="'+g+'" '+(state.mission3.parent1Type===g?'selected':'')+'>'+fmtGeno(g,dom,rec)+'</option>').join('') +
          '</select></div><div><label>Induk 2 (P2)</label><select onchange="state.mission3.parent2Type=this.value;runSimulation();saveState();render()">' +
          ['AA','Aa','aa'].map(g => '<option value="'+g+'" '+(state.mission3.parent2Type===g?'selected':'')+'>'+fmtGeno(g,dom,rec)+'</option>').join('') +
          '</select></div></div>' +
          '<label style="margin-top:10px;">Jumlah Keturunan Uji: <span class="mono">'+state.mission3.sampleSize+' individu</span></label>' +
          '<input type="range" min="4" max="200" step="4" value="'+state.mission3.sampleSize+'" oninput="state.mission3.sampleSize=Number(this.value);runSimulation();saveState();render()"/>' +
          '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-primary" onclick="runSimulation();render()">Jalankan Simulasi</button>' +
          '<button type="button" class="btn btn-emerald" onclick="state.mission3.trials.push(currentSim.trial);playSound(720);saveState();render()">Rekam Data ('+state.mission3.trials.length+'/3 min)</button>' +
          '</div></div>' +
          '<div class="card"><h3>Tabel Punnett 2×2</h3><table class="punnett-table"><tr><th>P2 \\ P1</th><th>'+currentSim.g1[0]+'</th><th>'+currentSim.g1[1]+'</th></tr>' +
          '<tr><th>'+currentSim.g2[0]+'</th><td><strong>'+currentSim.cells[0].g+'</strong><br><small>'+currentSim.cells[0].pheno.split(' (')[0]+'</small></td><td><strong>'+currentSim.cells[1].g+'</strong><br><small>'+currentSim.cells[1].pheno.split(' (')[0]+'</small></td></tr>' +
          '<tr><th>'+currentSim.g2[1]+'</th><td><strong>'+currentSim.cells[2].g+'</strong><br><small>'+currentSim.cells[2].pheno.split(' (')[0]+'</small></td><td><strong>'+currentSim.cells[3].g+'</strong><br><small>'+currentSim.cells[3].pheno.split(' (')[0]+'</small></td></tr></table>' +
          '<h3 style="margin-top:14px;">Visualisasi Populasi — Label: Data Simulasi</h3><canvas id="labCanvas" style="width:100%;height:220px;border:1px solid #e2e8f0;border-radius:8px;"></canvas>' +
          '<div class="alert-info"><strong>Asumsi Simulasi:</strong> Model monohibrid 1 gen, 2 alel, segregasi acak sempurna, tanpa mutasi dan tanpa pengaruh lingkungan. Seluruh angka adalah <strong>data simulasi</strong>.</div></div></div>' +
          '<div class="card"><h3>Tabel Rekaman Data Simulasi ('+state.mission3.trials.length+' percobaan)</h3><table><thead><tr><th>No</th><th>Organisme</th><th>Persilangan</th><th>Sampel</th><th>Fenotipe (Data Simulasi)</th></tr></thead><tbody>' +
          (state.mission3.trials.length ? state.mission3.trials.map((t,i)=>'<tr><td>'+(i+1)+'</td><td>'+t.organismName+'</td><td class="mono">'+t.parent1+' × '+t.parent2+'</td><td>'+t.sampleSize+' ind</td><td>'+t.simulatedPhenotypes.map(p=>p.label.split(' (')[0]+' ('+p.count+' | '+p.percentage+'%)').join(', ')+'</td></tr>').join('') : '<tr><td colspan="5">Belum ada data.</td></tr>') +
          '</tbody></table><div class="grid-2" style="margin-top:14px;">' +
          '<div><label>Variabel Bebas *</label><input value="'+state.mission3.independentVar+'" oninput="state.mission3.independentVar=this.value;saveState()"/></div>' +
          '<div><label>Variabel Terikat *</label><input value="'+state.mission3.dependentVar+'" oninput="state.mission3.dependentVar=this.value;saveState()"/></div>' +
          '<div><label>Variabel Kontrol *</label><input value="'+state.mission3.controlVar+'" oninput="state.mission3.controlVar=this.value;saveState()"/></div>' +
          '<div><label>Catatan Pengamatan *</label><input value="'+state.mission3.observationNote+'" oninput="state.mission3.observationNote=this.value;saveState()"/></div></div>' +
          '<div class="nav-footer"><button type="button" class="btn" onclick="state.currentMission=2;render()">Kembali</button><button type="button" class="btn btn-primary" onclick="validateAndNext()">Lanjut ke Misi 4</button></div></div>';
        setTimeout(drawLabCanvas, 20);
      } else if (m === 4) {
        root.innerHTML = '<div class="card"><h2>Misi 4: Olah Data & Grafik Otomatis</h2>' +
          '<label>Pilih Percobaan</label><select onchange="state.mission4.selectedTrialId=this.value;saveState();render()">' +
          state.mission3.trials.map((t,i) => '<option value="'+t.id+'" '+(t.id===state.mission4.selectedTrialId?'selected':'')+'>Percobaan '+(i+1)+': '+t.organismName+' ('+t.parent1+' × '+t.parent2+', N='+t.sampleSize+')</option>').join('') +
          '</select><canvas id="m4Chart" style="width:100%;height:270px;border:1px solid #e2e8f0;border-radius:8px;margin-top:12px;"></canvas>' +
          '<label style="margin-top:12px;">Interpretasi Pola Rasio Teoretis vs Simulasi *</label><textarea rows="3" oninput="state.mission4.patternInterpretation=this.value;saveState()">'+state.mission4.patternInterpretation+'</textarea>' +
          '<label style="margin-top:12px;">Mengapa Sampel Kecil Bisa Menyimpang dari Rasio Ideal? *</label><textarea rows="3" oninput="state.mission4.sampleSizeExplanation=this.value;saveState()">'+state.mission4.sampleSizeExplanation+'</textarea>' +
          '<div class="nav-footer"><button type="button" class="btn" onclick="state.currentMission=3;render()">Kembali</button><button type="button" class="btn btn-primary" onclick="validateAndNext()">Lanjut ke Misi 5</button></div></div>';
        setTimeout(drawM4Chart, 20);
      } else if (m === 5) {
        root.innerHTML = '<div class="card"><h2>Misi 5: Rancang Solusi Pemuliaan Edamame Jember</h2>' +
          '<label>Pilih Strategi Persilangan Terbaik (Target: 100% Polong Hijau) *</label>' +
          TEACHER_CONFIG.engineeringStrategies.map(s => '<button type="button" class="opt-btn '+(state.mission5.chosenStrategyId===s.id?'selected':'')+'" onclick="state.mission5.chosenStrategyId=\\''+s.id+'\\';saveState();render()"><strong>'+s.label+'</strong><br><small>'+s.summary+'</small></button>').join('') +
          '<label>Rancangan Langkah Pemuliaan *</label><textarea rows="2" oninput="state.mission5.engineeringPlan=this.value;saveState()">'+state.mission5.engineeringPlan+'</textarea>' +
          '<label style="margin-top:10px;">Alasan Ilmiah Berdasar Tabel Punnett *</label><textarea rows="2" oninput="state.mission5.scientificReason=this.value;saveState()">'+state.mission5.scientificReason+'</textarea>' +
          '<label style="margin-top:10px;">Prediksi Persentase Hasil *</label><input value="'+state.mission5.predictedRatio+'" oninput="state.mission5.predictedRatio=this.value;saveState()"/>' +
          '<label style="margin-top:10px;">Etika Sains: Mengapa Variasi Sifat Manusia Tidak Boleh Didiskriminasi? *</label><textarea rows="2" oninput="state.mission5.humanDiversityNote=this.value;saveState()">'+state.mission5.humanDiversityNote+'</textarea>' +
          '<div class="nav-footer"><button type="button" class="btn" onclick="state.currentMission=4;render()">Kembali</button><button type="button" class="btn btn-primary" onclick="validateAndNext()">Lanjut ke Misi 6</button></div></div>';
      } else if (m === 6) {
        root.innerHTML = '<div class="card"><h2>Misi 6: Simpulkan & Refleksi</h2>' +
          '<p><em>Hipotesis awalmu di Misi 1: "' + state.mission1.hypothesis + '"</em></p>' +
          '<label>Kesimpulan Akhir Terhadap Dugaan Awal *</label><textarea rows="3" oninput="state.mission6.hypothesisComparison=this.value;saveState()">'+state.mission6.hypothesisComparison+'</textarea>' +
          '<label style="margin-top:10px;">Penerapan Pewarisan Sifat Sehari-hari *</label><textarea rows="3" oninput="state.mission6.dailyApplication=this.value;saveState()">'+state.mission6.dailyApplication+'</textarea>' +
          '<label style="margin-top:10px;">Komitmen Menghargai Keberagaman Fisik Manusia *</label><textarea rows="3" oninput="state.mission6.antiDiscriminationCommitment=this.value;saveState()">'+state.mission6.antiDiscriminationCommitment+'</textarea>' +
          '<div class="nav-footer"><button type="button" class="btn" onclick="state.currentMission=5;render()">Kembali</button><button type="button" class="btn btn-primary" onclick="validateAndNext()">Lanjut ke Misi 7</button></div></div>';
      } else if (m === 7) {
        root.innerHTML = '<div class="card"><h2>Misi 7: Evaluasi Akhir (5 Soal)</h2>' +
          TEACHER_CONFIG.evaluationQuestions.map((q, qi) => {
            const ans = state.mission7.answers[q.id];
            return '<div style="margin-bottom:16px;"><p><strong>'+(qi+1)+'. '+q.question+'</strong></p>' +
              q.options.map((o, oi) => '<button type="button" class="opt-btn '+(state.mission7.submitted?(oi===q.correctIndex?'correct':ans===oi?'wrong':''):(ans===oi?'selected':''))+'" '+(state.mission7.submitted?'disabled':'')+' onclick="state.mission7.answers[\\''+q.id+'\\']='+oi+';saveState();render()">'+o+'</button>').join('') +
              (state.mission7.submitted ? '<p style="font-size:0.85rem;color:#0369a1;">'+q.explanation+'</p>' : '') + '</div>';
          }).join('') +
          (!state.mission7.submitted ? '<button type="button" class="btn btn-emerald" onclick="submitEval()">Periksa Jawaban & Hitung Skor</button>' : '') +
          '<div class="nav-footer"><button type="button" class="btn" onclick="state.currentMission=6;render()">Kembali</button><button type="button" class="btn btn-primary" onclick="validateAndNext()">Rekap & Unduh PDF</button></div></div>';
      } else {
        const correctCount = TEACHER_CONFIG.evaluationQuestions.filter(q => state.mission7.answers[q.id] === q.correctIndex).length;
        const pct = Math.round((correctCount / TEACHER_CONFIG.evaluationQuestions.length) * 100);
        root.innerHTML = '<div class="card"><h2>Tahap 8: Rekap, Lencana & Unduh PDF</h2>' +
          '<p><strong>Nama:</strong> '+state.student.name+' ('+state.student.className+' / Absen '+state.student.absentNumber+')</p>' +
          '<p><strong>Skor Evaluasi:</strong> <span class="mono">'+pct+'/100</span> · <strong>Total Poin:</strong> <span class="mono">'+state.gamification.points+'</span></p>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">' +
          '<button type="button" class="btn btn-primary" onclick="exportPdf()">Unduh Laporan PDF (LKPD)</button>' +
          '<button type="button" class="btn btn-danger" onclick="openModal(\\'resetModal\\')">Mulai Ulang</button>' +
          '</div></div>';
      }
    }

    function submitEval() {
      const ok = TEACHER_CONFIG.evaluationQuestions.every(q => state.mission7.answers[q.id] !== undefined);
      if (!ok) return showError('Jawab semua 5 soal evaluasi terlebih dahulu.');
      const correctCount = TEACHER_CONFIG.evaluationQuestions.filter(q => state.mission7.answers[q.id] === q.correctIndex).length;
      state.mission7.submitted = true;
      awardBadge('badge_master', correctCount * 30 + 50);
      playSound(880);
      saveState();
      render();
    }

    render();
    syncBgm();
    window.addEventListener('pointerdown', () => { ensureAudioCtx(); syncBgm(); }, { passive: true });
    window.addEventListener('keydown', () => { ensureAudioCtx(); syncBgm(); }, { passive: true });
  <\/script>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'LKPD_LabMaya_Punnett_SMPN10Jember.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

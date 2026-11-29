import React, { useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  FileCode2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import { TEACHER_CONFIG } from '../config/teacherConfig';
import { AppState } from '../types/learning';
import { simplifyRatio } from '../utils/genetics';
import { computeEvaluationScore, getScientistLevel } from '../utils/pdfExporter';
import { playFeedbackSound } from '../utils/sound';

interface MissionsFlowProps {
  state: AppState;
  chartCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  validationError: string | null;
  onUpdateState: (updater: (prev: AppState) => AppState) => void;
  onNextMission: () => void;
  onPrevMission: () => void;
  onExportPdf: () => void;
  onDownloadStandaloneHtml: () => void;
  onRequestReset: () => void;
}

export const MissionsFlow: React.FC<MissionsFlowProps> = ({
  state,
  chartCanvasRef,
  validationError,
  onUpdateState,
  onNextMission,
  onPrevMission,
  onExportPdf,
  onDownloadStandaloneHtml,
  onRequestReset,
}) => {
  const m = state.currentMission;

  // Gambar grafik batang Misi 4 pada Canvas
  useEffect(() => {
    if (m !== 4) return;
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const trial =
      state.mission3.trials.find((t) => t.id === state.mission4.selectedTrialId) ||
      state.mission3.trials[state.mission3.trials.length - 1];
    if (!trial) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 680;
    const height = 290;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(
      `Perbandingan Peluang Teoretis vs Data Simulasi (${trial.organismName}, ${trial.parent1} × ${trial.parent2}, N=${trial.sampleSize})`,
      16,
      24
    );

    const labels = trial.theoreticalPhenotypes.map((p) => p.label);
    const theoVals = trial.theoreticalPhenotypes.map((p) => p.percentage);
    const simVals = labels.map((lbl) => {
      const found = trial.simulatedPhenotypes.find((s) => s.label === lbl);
      return found ? found.percentage : 0;
    });

    const chartLeft = 52;
    const chartTop = 48;
    const chartWidth = width - chartLeft - 24;
    const chartHeight = 175;

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748B';
    ctx.font = '11px monospace';

    for (let pct = 0; pct <= 100; pct += 25) {
      const y = chartTop + chartHeight - (pct / 100) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(chartLeft, y);
      ctx.lineTo(chartLeft + chartWidth, y);
      ctx.stroke();
      ctx.fillText(`${pct}%`, 12, y + 4);
    }

    const groupWidth = chartWidth / Math.max(1, labels.length);
    const barW = Math.min(46, groupWidth * 0.28);

    labels.forEach((lbl, idx) => {
      const cx = chartLeft + idx * groupWidth + groupWidth / 2;

      const hTheo = (theoVals[idx] / 100) * chartHeight;
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(cx - barW - 5, chartTop + chartHeight - hTheo, barW, hTheo);
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `${theoVals[idx].toFixed(0)}%`,
        cx - barW / 2 - 5,
        chartTop + chartHeight - hTheo - 6
      );

      const hSim = (simVals[idx] / 100) * chartHeight;
      ctx.fillStyle = '#059669';
      ctx.fillRect(cx + 5, chartTop + chartHeight - hSim, barW, hSim);
      ctx.fillStyle = '#0F172A';
      ctx.fillText(
        `${simVals[idx].toFixed(1)}%`,
        cx + barW / 2 + 5,
        chartTop + chartHeight - hSim - 6
      );

      ctx.fillStyle = '#334155';
      ctx.font = '11px sans-serif';
      const shortLbl = lbl.length > 24 ? lbl.slice(0, 22) + '…' : lbl;
      ctx.fillText(shortLbl, cx, chartTop + chartHeight + 18);
      ctx.textAlign = 'left';
    });

    // Legend
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(chartLeft, 260, 12, 12);
    ctx.fillStyle = '#334155';
    ctx.font = '11px sans-serif';
    ctx.fillText('Peluang Teoretis Tabel Punnett (%)', chartLeft + 18, 270);

    ctx.fillStyle = '#059669';
    ctx.fillRect(chartLeft + 240, 260, 12, 12);
    ctx.fillStyle = '#334155';
    ctx.fillText('Hasil Data Simulasi (%)', chartLeft + 258, 270);
  }, [m, state.mission3.trials, state.mission4.selectedTrialId, chartCanvasRef]);

  // =========================================================================
  // TAHAP 0: PEMBUKA & IDENTITAS SISWA
  // =========================================================================
  if (m === 0) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-mono text-sky-700 font-semibold">
              TAHAP 0 · {TEACHER_CONFIG.schoolName.toUpperCase()} · {TEACHER_CONFIG.gradePhase}
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 leading-tight">
              Misi Genetika Jember: Menyingkap Rahasia Pewarisan Sifat dengan Tabel Punnett
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Selamat datang di laboratorium virtual IPA {TEACHER_CONFIG.schoolName}. Dalam durasi {TEACHER_CONFIG.duration}, kamu akan berperan sebagai peneliti muda untuk memecahkan teka-teki pewarisan sifat pada komoditas unggulan Jember (edamame, kopi, kakao), hewan ternak, dan keberagaman sifat fisik manusia.
            </p>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h2 className="text-sm font-display font-bold text-slate-900">
                Tujuan Pembelajaran
              </h2>
              <ul className="list-disc pl-5 text-xs sm:text-sm text-slate-700 space-y-1.5">
                {TEACHER_CONFIG.learningObjectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Identitas Siswa (Tanpa tag <form>) */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-display font-bold text-slate-900">
              Identitas Peneliti Muda (Wajib Diisi)
            </h2>
            <div>
              <label htmlFor="student-name" className="block text-sm font-medium text-slate-800 mb-1">
                Nama Lengkap Siswa *
              </label>
              <input
                id="student-name"
                type="text"
                value={state.student.name}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    student: { ...prev.student, name: e.target.value },
                  }))
                }
                placeholder="Contoh: Siti Aisyah Putri"
                className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg min-h-[44px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="student-class"
                  className="block text-sm font-medium text-slate-800 mb-1"
                >
                  Kelas *
                </label>
                <select
                  id="student-class"
                  value={state.student.className}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      student: { ...prev.student, className: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg min-h-[44px]"
                >
                  <option value="">Pilih Kelas</option>
                  {['9A', '9B', '9C', '9D', '9E', '9F', '9G', '9H'].map((cls) => (
                    <option key={cls} value={cls}>
                      Kelas {cls}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="student-absent"
                  className="block text-sm font-medium text-slate-800 mb-1"
                >
                  Nomor Absen *
                </label>
                <input
                  id="student-absent"
                  type="number"
                  min={1}
                  max={45}
                  value={state.student.absentNumber}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      student: { ...prev.student, absentNumber: e.target.value },
                    }))
                  }
                  placeholder="01 - 40"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg font-mono min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="student-date" className="block text-sm font-medium text-slate-800 mb-1">
                Tanggal Pengerjaan (Otomatis)
              </label>
              <input
                id="student-date"
                type="text"
                readOnly
                value={state.student.date}
                className="w-full px-3 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-600 min-h-[44px]"
              />
            </div>

            {validationError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium"
              >
                {validationError}
              </div>
            )}

            <button
              type="button"
              onClick={onNextMission}
              className="w-full py-3 px-4 text-sm font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors cursor-pointer min-h-[44px]"
            >
              Mulai Petualangan ke Misi 1
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MISI 1: TEMUKAN MASALAH
  // =========================================================================
  if (m === 1) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="text-xs font-mono text-sky-700 font-semibold">
            MISI 1 · TEMUKAN MASALAH KONTEKSTUAL JEMBER
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
            Mengapa Sifat Anak Tanaman & Manusia Bisa Berbeda dari Induknya?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="font-display font-semibold text-slate-900 text-sm">
                Fenomena 1: Kebun Edamame di Jember
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Pak Budi, petani mitra edamame di Kabupaten Jember, menyilangkan dua tanaman edamame yang keduanya berpolong hijau cerah. Anehnya, saat panen tiba, sekitar seperempat dari tanaman keturunannya justru menghasilkan polong berwarna kuning pucat!
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="font-display font-semibold text-slate-900 text-sm">
                Fenomena 2: Variasi Sifat dalam Keluarga
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Di SMP Negeri 10 Jember, Raka memiliki ayah dan ibu yang sama-sama memiliki lesung pipi saat tersenyum. Kakak Raka memiliki lesung pipi, tetapi Raka sendiri tidak memiliki lesung pipi. Bagaimana sifat yang tidak tampak pada orang tua bisa muncul pada anaknya?
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <label htmlFor="m1-question" className="block text-sm font-semibold text-slate-900 mb-1">
                1. Tuliskan Pertanyaan Ilmiahmu dari Fenomena di Atas *
              </label>
              <textarea
                id="m1-question"
                rows={3}
                value={state.mission1.question}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    mission1: { ...prev.mission1, question: e.target.value },
                  }))
                }
                placeholder="Contoh: Mengapa dua induk edamame berpolong hijau dapat menghasilkan keturunan berpolong kuning, dan bagaimana cara memprediksi peluangnya?"
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
              />
            </div>

            <div>
              <label htmlFor="m1-hypothesis" className="block text-sm font-semibold text-slate-900 mb-1">
                2. Tuliskan Dugaan Awal (Hipotesis) Kamu *
              </label>
              <textarea
                id="m1-hypothesis"
                rows={3}
                value={state.mission1.hypothesis}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    mission1: { ...prev.mission1, hypothesis: e.target.value },
                  }))
                }
                placeholder="Contoh: Menurut saya, kedua induk hijau masih menyimpan sifat tersembunyi (resesif) warna kuning yang dapat bertemu pada keturunannya."
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
              />
            </div>
          </div>
        </div>

        {validationError && (
          <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
            {validationError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onPrevMission}
            className="px-5 py-2.5 text-sm font-medium bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer min-h-[44px]"
          >
            Kembali ke Identitas
          </button>
          <button
            type="button"
            onClick={onNextMission}
            className="px-6 py-2.5 text-sm font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer min-h-[44px]"
          >
            Lanjut ke Misi 2: Pelajari Konsep
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MISI 2: PELAJARI KONSEP + MENJODOHKAN + MINI KUIS BER-HINT
  // =========================================================================
  if (m === 2) {
    const activeCard =
      TEACHER_CONFIG.conceptCards[state.mission2.activeTab] || TEACHER_CONFIG.conceptCards[0];

    return (
      <div className="space-y-6">
        {/* Materi Interaktif Bertab */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <div className="text-xs font-mono text-sky-700 font-semibold">
              MISI 2 · PELAJARI KONSEP GENETIKA
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 mt-1">
              Bekal Konsep Sebelum Masuk Lab Maya
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kartu Konsep Genetika">
            {TEACHER_CONFIG.conceptCards.map((card, idx) => (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={state.mission2.activeTab === idx}
                onClick={() => {
                  playFeedbackSound('click', state.accessibility.muted);
                  onUpdateState((prev) => ({
                    ...prev,
                    mission2: { ...prev.mission2, activeTab: idx },
                  }));
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer min-h-[40px] ${
                  state.mission2.activeTab === idx
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {card.title}
              </button>
            ))}
          </div>

          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h3 className="text-lg font-display font-bold text-slate-900">{activeCard.title}</h3>
            <p className="text-sm text-sky-800 font-medium">{activeCard.summary}</p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
              {activeCard.points.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Aktivitas Menjodohkan Istilah */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-display font-bold text-slate-900">
            Aktivitas 2A: Jodohkan Istilah Genetika dengan Artinya *
          </h3>
          <p className="text-sm text-slate-600">
            Pilih pasangan definisi yang paling tepat untuk setiap istilah genetika berikut.
          </p>
          <div className="space-y-3">
            {TEACHER_CONFIG.conceptMatchPairs.map((pair) => {
              const selectedDefId = state.mission2.matchedPairs[pair.id] || '';
              const isCorrect = selectedDefId === pair.id;
              return (
                <div
                  key={pair.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
                >
                  <div className="md:col-span-4 font-semibold text-sm text-slate-900">
                    {pair.term}
                  </div>
                  <div className="md:col-span-6">
                    <select
                      aria-label={`Definisi untuk ${pair.term}`}
                      value={selectedDefId}
                      onChange={(e) => {
                        const val = e.target.value;
                        playFeedbackSound(
                          val === pair.id ? 'success' : 'click',
                          state.accessibility.muted
                        );
                        onUpdateState((prev) => ({
                          ...prev,
                          mission2: {
                            ...prev.mission2,
                            matchedPairs: { ...prev.mission2.matchedPairs, [pair.id]: val },
                          },
                        }));
                      }}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg min-h-[44px]"
                    >
                      <option value="">-- Pilih definisi yang sesuai --</option>
                      {TEACHER_CONFIG.conceptMatchPairs.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.definition}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2 text-xs font-medium">
                    {selectedDefId && (
                      <span
                        className={`inline-flex items-center gap-1 ${
                          isCorrect ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Tepat</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Cek lagi</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mini-Kuis Konsep dengan Petunjuk Bertingkat */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h3 className="text-lg font-display font-bold text-slate-900">
            Aktivitas 2B: Mini-Kuis Pemahaman Konsep *
          </h3>
          {TEACHER_CONFIG.conceptMiniQuiz.map((q, qIdx) => {
            const chosen = state.mission2.quizAnswers[q.id];
            const hintLevel = state.mission2.quizHintsUsed[q.id] || 0;
            const hasAnswered = chosen !== undefined;
            const isRight = chosen === q.correctIndex;

            return (
              <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-sm font-semibold text-slate-900">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => {
                        const right = optIdx === q.correctIndex;
                        playFeedbackSound(right ? 'success' : 'error', state.accessibility.muted);
                        onUpdateState((prev) => ({
                          ...prev,
                          mission2: {
                            ...prev.mission2,
                            quizAnswers: { ...prev.mission2.quizAnswers, [q.id]: optIdx },
                          },
                        }));
                      }}
                      className={`text-left px-3.5 py-2.5 text-sm rounded-lg border transition-colors cursor-pointer min-h-[44px] ${
                        chosen === optIdx
                          ? optIdx === q.correctIndex
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium'
                            : 'bg-rose-50 border-rose-400 text-rose-950'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}. {opt}
                    </button>
                  ))}
                </div>

                {/* Tombol Petunjuk Bertingkat */}
                <div className="flex flex-wrap items-center gap-2">
                  {hintLevel < 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        playFeedbackSound('click', state.accessibility.muted);
                        onUpdateState((prev) => ({
                          ...prev,
                          mission2: {
                            ...prev.mission2,
                            quizHintsUsed: {
                              ...prev.mission2.quizHintsUsed,
                              [q.id]: hintLevel + 1,
                            },
                          },
                        }));
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-white border border-sky-300 text-sky-800 rounded-lg hover:bg-sky-50 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tampilkan Petunjuk {hintLevel + 1}</span>
                    </button>
                  )}
                </div>

                {hintLevel >= 1 && (
                  <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900">
                    <strong>Petunjuk 1:</strong> {q.hint1}
                  </div>
                )}
                {hintLevel >= 2 && (
                  <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900">
                    <strong>Petunjuk 2:</strong> {q.hint2}
                  </div>
                )}

                {hasAnswered && (
                  <div
                    className={`p-3 rounded-lg border text-xs leading-relaxed ${
                      isRight
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    <strong>{isRight ? 'Benar!' : 'Belum tepat.'}</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {validationError && (
          <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
            {validationError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onPrevMission}
            className="px-5 py-2.5 text-sm font-medium bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer min-h-[44px]"
          >
            Kembali ke Misi 1
          </button>
          <button
            type="button"
            onClick={onNextMission}
            className="px-6 py-2.5 text-sm font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer min-h-[44px]"
          >
            Masuk ke Misi 3: Lab Maya
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MISI 4: OLAH DATA & GRAFIK OTOMATIS
  // =========================================================================
  if (m === 4) {
    const selectedTrial =
      state.mission3.trials.find((t) => t.id === state.mission4.selectedTrialId) ||
      state.mission3.trials[state.mission3.trials.length - 1];

    const theoGenoRatio = selectedTrial
      ? simplifyRatio(Object.values(selectedTrial.theoreticalGenotypes))
      : '-';
    const simGenoRatio = selectedTrial
      ? simplifyRatio(Object.values(selectedTrial.simulatedGenotypes))
      : '-';

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <div className="text-xs font-mono text-sky-700 font-semibold">
              MISI 4 · OLAH DATA (MATEMATIKA & GRAFIK OTOMATIS)
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 mt-1">
              Analisis Rasio Teoretis vs Hasil Data Simulasi
            </h2>
          </div>

          {selectedTrial && (
            <>
              <div>
                <label
                  htmlFor="trial-select"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Pilih Percobaan Lab Maya untuk Dianalisis:
                </label>
                <select
                  id="trial-select"
                  value={selectedTrial.id}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      mission4: { ...prev.mission4, selectedTrialId: e.target.value },
                    }))
                  }
                  className="w-full sm:w-auto px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg min-h-[44px]"
                >
                  {state.mission3.trials.map((t, idx) => (
                    <option key={t.id} value={t.id}>
                      Percobaan {idx + 1}: {t.organismName} ({t.parent1} × {t.parent2}, N={t.sampleSize})
                    </option>
                  ))}
                </select>
              </div>

              {/* Ringkasan Rasio Matematika */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="text-xs font-medium text-slate-500">
                    Rasio Genotipe Teoretis (Tabel Punnett)
                  </div>
                  <div className="text-lg font-mono font-bold text-sky-700 tabular-nums">
                    {Object.entries(selectedTrial.theoreticalGenotypes)
                      .map(([k, v]) => `${k} (${(v / 4) * 100}%)`)
                      .join(' · ')}
                  </div>
                  <div className="text-xs font-mono text-slate-600">
                    Perbandingan bulat: {theoGenoRatio}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="text-xs font-medium text-slate-500">
                    Rasio Genotipe Hasil Data Simulasi (N = {selectedTrial.sampleSize} individu)
                  </div>
                  <div className="text-lg font-mono font-bold text-emerald-700 tabular-nums">
                    {Object.entries(selectedTrial.simulatedGenotypes)
                      .map(
                        ([k, v]) =>
                          `${k} (${((v / selectedTrial.sampleSize) * 100).toFixed(1)}%)`
                      )
                      .join(' · ')}
                  </div>
                  <div className="text-xs font-mono text-slate-600">
                    Perbandingan tersederhana: {simGenoRatio}
                  </div>
                </div>
              </div>

              {/* Grafik Canvas Otomatis */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <canvas
                  ref={chartCanvasRef}
                  className="w-full h-[290px] block"
                  aria-label="Grafik batang perbandingan peluang teoretis Tabel Punnett dengan data simulasi"
                />
              </div>
            </>
          )}

          {/* Interpretasi Siswa */}
          <div className="space-y-4 pt-2">
            <div>
              <label htmlFor="m4-pattern" className="block text-sm font-semibold text-slate-900 mb-1">
                1. Bagaimana Pola Perbandingan antara Hasil Teoretis Tabel Punnett dan Data Simulasimu? *
              </label>
              <textarea
                id="m4-pattern"
                rows={3}
                value={state.mission4.patternInterpretation}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    mission4: { ...prev.mission4, patternInterpretation: e.target.value },
                  }))
                }
                placeholder="Contoh: Pada persilangan Hh × Hh, peluang teoretis fenotipe adalah 75% hijau : 25% kuning (3:1), sedangkan hasil simulasi mendekati rasio tersebut..."
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
              />
            </div>

            <div>
              <label htmlFor="m4-sample" className="block text-sm font-semibold text-slate-900 mb-1">
                2. Mengapa pada Jumlah Sampel Kecil (misal N=8) Hasil Simulasi Sering Menyimpang dari Rasio Ideal Dibandingkan Sampel Besar (misal N=160)? *
              </label>
              <textarea
                id="m4-sample"
                rows={3}
                value={state.mission4.sampleSizeExplanation}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    mission4: { ...prev.mission4, sampleSizeExplanation: e.target.value },
                  }))
                }
                placeholder="Jelaskan hubungannya dengan sifat peluang acak setiap individu keturunan..."
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
              />
            </div>
          </div>
        </div>

        {validationError && (
          <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
            {validationError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onPrevMission}
            className="px-5 py-2.5 text-sm font-medium bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer min-h-[44px]"
          >
            Kembali ke Lab Maya
          </button>
          <button
            type="button"
            onClick={onNextMission}
            className="px-6 py-2.5 text-sm font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer min-h-[44px]"
          >
            Lanjut ke Misi 5: Rancang Solusi
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MISI 5: RANCANG SOLUSI (REKAYASA STEM & PEMULIAAN LOKAL JEMBER)
  // =========================================================================
  if (m === 5) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <div className="text-xs font-mono text-sky-700 font-semibold">
              MISI 5 · RANCANG SOLUSI REKAYASA PEMULIAAN & KEBERAGAMAN
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 mt-1">
              Tantangan Agronomi Jember: Menghasilkan 100% Bibit Edamame Unggul
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Koperasi tani di Jember meminta bantuanmu merancang strategi persilangan agar seluruh keturunan (F1) dijamin memiliki polong hijau cerah (alel dominan <span className="font-mono font-semibold">H</span>) dan tidak memunculkan polong kuning (<span className="font-mono font-semibold">hh</span>) yang menurunkan nilai jual.
            </p>
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-900 mb-2">
              1. Pilih Strategi Persilangan yang Kamu Rancang *
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {TEACHER_CONFIG.engineeringStrategies.map((strat) => {
                const active = state.mission5.chosenStrategyId === strat.id;
                return (
                  <button
                    key={strat.id}
                    type="button"
                    onClick={() => {
                      playFeedbackSound('click', state.accessibility.muted);
                      onUpdateState((prev) => ({
                        ...prev,
                        mission5: { ...prev.mission5, chosenStrategyId: strat.id },
                      }));
                    }}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-50 border-sky-600 text-slate-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-semibold text-sm text-slate-900">{strat.label}</div>
                    <div className="text-xs text-slate-600 mt-1">{strat.summary}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="m5-plan" className="block text-sm font-semibold text-slate-900 mb-1">
                2. Uraikan Rancangan Langkah Pemuliaan untuk Petani Jember *
              </label>
              <textarea
                id="m5-plan"
                rows={3}
                value={state.mission5.engineeringPlan}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    mission5: { ...prev.mission5, engineeringPlan: e.target.value },
                  }))
                }
                placeholder="Bagaimana cara memastikan induk yang disilangkan benar-benar galur murni (HH) dan bagaimana proses penyerbukannya?"
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="m5-reason" className="block text-sm font-semibold text-slate-900 mb-1">
                  3. Alasan Ilmiah Berdasar Tabel Punnett *
                </label>
                <textarea
                  id="m5-reason"
                  rows={3}
                  value={state.mission5.scientificReason}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      mission5: { ...prev.mission5, scientificReason: e.target.value },
                    }))
                  }
                  placeholder="Jelaskan jenis gamet yang dihasilkan dan hasil pengisian 4 kotak Punnett-nya..."
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>

              <div>
                <label htmlFor="m5-predict" className="block text-sm font-semibold text-slate-900 mb-1">
                  4. Prediksi Persentase Genotipe & Fenotipe *
                </label>
                <textarea
                  id="m5-predict"
                  rows={3}
                  value={state.mission5.predictedRatio}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      mission5: { ...prev.mission5, predictedRatio: e.target.value },
                    }))
                  }
                  placeholder="Contoh: 100% polong hijau cerah (HH atau Hh), 0% polong kuning (hh)."
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <label htmlFor="m5-human" className="block text-sm font-semibold text-emerald-950">
                5. Kaitan Etika Sains: Bolehkah Konsep &ldquo;Bibit Unggul&rdquo; pada Tanaman Diterapkan untuk Membeda-bedakan Sifat Fisik Manusia? Jelaskan! *
              </label>
              <textarea
                id="m5-human"
                rows={2}
                value={state.mission5.humanDiversityNote}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    mission5: { ...prev.mission5, humanDiversityNote: e.target.value },
                  }))
                }
                placeholder="Jelaskan mengapa variasi sifat manusia (bentuk rambut, warna kulit, lesung pipi) tidak mengenal 'bibit unggul' maupun diskriminasi..."
                className="w-full px-3 py-2.5 text-sm border border-emerald-300 rounded-lg bg-white"
              />
            </div>
          </div>
        </div>

        {validationError && (
          <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
            {validationError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onPrevMission}
            className="px-5 py-2.5 text-sm font-medium bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer min-h-[44px]"
          >
            Kembali ke Misi 4
          </button>
          <button
            type="button"
            onClick={onNextMission}
            className="px-6 py-2.5 text-sm font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer min-h-[44px]"
          >
            Lanjut ke Misi 6: Simpulkan
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MISI 6: SIMPULKAN & REFLEKSI
  // =========================================================================
  if (m === 6) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <div className="text-xs font-mono text-sky-700 font-semibold">
              MISI 6 · KESIMPULAN ILMIAH & REFLEKSI SIKAP
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 mt-1">
              Menyimpulkan Temuan & Menghargai Keberagaman Genetik
            </h2>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 mb-1">
              Mengingat Dugaan Awal (Hipotesis) Kamu di Misi 1:
            </div>
            <p className="text-sm text-slate-800 italic">
              &ldquo;{state.mission1.hypothesis || '-'}&rdquo;
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="m6-comp" className="block text-sm font-semibold text-slate-900 mb-1">
                1. Kesimpulan Akhir: Apakah Dugaan Awalmu Terbukti oleh Hasil Lab Maya? Jelaskan! *
              </label>
              <textarea
                id="m6-comp"
                rows={3}
                value={state.mission6.hypothesisComparison}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    mission6: { ...prev.mission6, hypothesisComparison: e.target.value },
                  }))
                }
                placeholder="Tuliskan kesimpulan tentang bagaimana alel bersegregasi dan bertemu pada Tabel Punnett..."
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
              />
            </div>

            <div>
              <label htmlFor="m6-daily" className="block text-sm font-semibold text-slate-900 mb-1">
                2. Manfaat Memahami Pewarisan Sifat dalam Kehidupan Sehari-hari (Pertanian, Peternakan, Keluarga) *
              </label>
              <textarea
                id="m6-daily"
                rows={3}
                value={state.mission6.dailyApplication}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    mission6: { ...prev.mission6, dailyApplication: e.target.value },
                  }))
                }
                placeholder="Contoh: Memilih bibit kopi/edamame unggul, mengelola ternak, serta memahami kemiripan & variasi di keluarga..."
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
              />
            </div>

            <div>
              <label htmlFor="m6-ethics" className="block text-sm font-semibold text-slate-900 mb-1">
                3. Refleksi Sikap: Bagaimana Komitmenmu untuk Menghargai Keberagaman Sifat Fisik Manusia & Mencegah Diskriminasi Genetik di Sekolah? *
              </label>
              <textarea
                id="m6-ethics"
                rows={3}
                value={state.mission6.antiDiscriminationCommitment}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    mission6: { ...prev.mission6, antiDiscriminationCommitment: e.target.value },
                  }))
                }
                placeholder="Tuliskan sikap nyata yang akan kamu lakukan terhadap teman dengan berbagai ciri fisik..."
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
              />
            </div>
          </div>
        </div>

        {validationError && (
          <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
            {validationError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onPrevMission}
            className="px-5 py-2.5 text-sm font-medium bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer min-h-[44px]"
          >
            Kembali ke Misi 5
          </button>
          <button
            type="button"
            onClick={onNextMission}
            className="px-6 py-2.5 text-sm font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer min-h-[44px]"
          >
            Lanjut ke Misi 7: Evaluasi
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MISI 7: EVALUASI AKHIR (5 SOAL + PEMBAHASAN + HINT BERTINGKAT)
  // =========================================================================
  if (m === 7) {
    const evalScore = computeEvaluationScore(state);

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono text-sky-700 font-semibold">
                MISI 7 · EVALUASI PEMAHAMAN KONSEP
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 mt-1">
                Uji Kemampuan Analisis Tabel Punnett & Pewarisan Sifat
              </h2>
            </div>
            {state.mission7.submitted && (
              <div className="px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 font-mono text-sm font-bold">
                Skor: {evalScore.scorePercent} / 100 ({evalScore.correct}/{evalScore.total})
              </div>
            )}
          </div>

          <div className="space-y-4">
            {TEACHER_CONFIG.evaluationQuestions.map((q, idx) => {
              const chosen = state.mission7.answers[q.id];
              const hintLevel = state.mission7.hintsUsed[q.id] || 0;
              const isSubmitted = state.mission7.submitted;
              const isCorrect = chosen === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <p className="text-sm sm:text-base font-semibold text-slate-900">
                    Soal {idx + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      let btnStyle = 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100';
                      if (isSubmitted) {
                        if (optIdx === q.correctIndex) {
                          btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                        } else if (chosen === optIdx) {
                          btnStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                        }
                      } else if (chosen === optIdx) {
                        btnStyle = 'bg-sky-50 border-sky-600 text-sky-950 font-medium';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => {
                            playFeedbackSound('click', state.accessibility.muted);
                            onUpdateState((prev) => ({
                              ...prev,
                              mission7: {
                                ...prev.mission7,
                                answers: { ...prev.mission7.answers, [q.id]: optIdx },
                              },
                            }));
                          }}
                          className={`w-full text-left px-3.5 py-2.5 text-sm rounded-lg border transition-colors min-h-[44px] ${btnStyle} ${
                            isSubmitted ? 'cursor-default' : 'cursor-pointer'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </button>
                      );
                    })}
                  </div>

                  {!isSubmitted && hintLevel < 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        playFeedbackSound('click', state.accessibility.muted);
                        onUpdateState((prev) => ({
                          ...prev,
                          mission7: {
                            ...prev.mission7,
                            hintsUsed: { ...prev.mission7.hintsUsed, [q.id]: hintLevel + 1 },
                          },
                        }));
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-white border border-sky-300 text-sky-800 rounded-lg hover:bg-sky-50 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Butuh Petunjuk {hintLevel + 1}?</span>
                    </button>
                  )}

                  {hintLevel >= 1 && !isSubmitted && (
                    <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900">
                      <strong>Petunjuk 1:</strong> {q.hint1}
                    </div>
                  )}
                  {hintLevel >= 2 && !isSubmitted && (
                    <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900">
                      <strong>Petunjuk 2:</strong> {q.hint2}
                    </div>
                  )}

                  {isSubmitted && (
                    <div
                      className={`p-3.5 rounded-lg border text-xs sm:text-sm leading-relaxed ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-amber-50 border-amber-200 text-amber-950'
                      }`}
                    >
                      <strong>{isCorrect ? 'Jawabanmu Tepat!' : 'Pembahasan:'}</strong>{' '}
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!state.mission7.submitted && (
            <button
              type="button"
              onClick={() => {
                const answeredAll = TEACHER_CONFIG.evaluationQuestions.every(
                  (q) => state.mission7.answers[q.id] !== undefined
                );
                if (!answeredAll) {
                  playFeedbackSound('error', state.accessibility.muted);
                  onNextMission(); // triggers validation message
                  return;
                }
                playFeedbackSound('complete', state.accessibility.muted);
                const res = computeEvaluationScore(state);
                onUpdateState((prev) => ({
                  ...prev,
                  mission7: { ...prev.mission7, submitted: true },
                  gamification: {
                    points: prev.gamification.points + res.correct * 30 + 50,
                    badges: Array.from(new Set([...prev.gamification.badges, 'badge_master'])),
                  },
                }));
              }}
              className="w-full sm:w-auto px-6 py-3 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer min-h-[44px]"
            >
              Periksa Jawaban & Hitung Skor
            </button>
          )}
        </div>

        {validationError && (
          <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
            {validationError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onPrevMission}
            className="px-5 py-2.5 text-sm font-medium bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer min-h-[44px]"
          >
            Kembali ke Misi 6
          </button>
          <button
            type="button"
            onClick={onNextMission}
            className="px-6 py-2.5 text-sm font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer min-h-[44px]"
          >
            Lanjut ke Tahap 8: Rekap & Unduh PDF
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAHAP 8: REKAP, LENCANA & UNDUH PDF
  // =========================================================================
  const evalResult = computeEvaluationScore(state);
  const stars = Math.max(1, Math.min(5, Math.ceil((evalResult.scorePercent / 100) * 4) + 1));

  return (
    <div className="space-y-6">
      {/* Banner Pencapaian */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="text-xs font-mono text-emerald-700 font-semibold">
              TAHAP 8 · MISI SELESAI · {TEACHER_CONFIG.schoolName.toUpperCase()}
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mt-1">
              Rekap LKPD & Sertifikat Peneliti Muda
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {state.student.name} · Kelas {state.student.className} · Absen {state.student.absentNumber}
            </p>
          </div>

          <div className="flex items-center gap-1" aria-label={`Perolehan ${stars} dari 5 bintang`}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-6 h-6 ${
                  s <= stars ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>

        {/* Metrik Ringkasan */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Skor Evaluasi Akhir</div>
            <div className="text-2xl font-mono font-bold text-sky-700 tabular-nums mt-1">
              {evalResult.scorePercent} / 100
            </div>
            <div className="text-xs text-slate-600 mt-0.5">
              {evalResult.correct} dari {evalResult.total} soal benar
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Total Poin & Level</div>
            <div className="text-2xl font-mono font-bold text-emerald-700 tabular-nums mt-1">
              {state.gamification.points} Poin
            </div>
            <div className="text-xs text-slate-600 mt-0.5">
              {getScientistLevel(state.gamification.points)}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Percobaan Lab Maya</div>
            <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
              {state.mission3.trials.length} Data Simulasi
            </div>
            <div className="text-xs text-slate-600 mt-0.5">
              {state.gamification.badges.length} / {TEACHER_CONFIG.badges.length} Lencana Diraih
            </div>
          </div>
        </div>

        {/* Lencana Misi */}
        <div>
          <h3 className="text-base font-display font-bold text-slate-900 mb-3">
            Koleksi Lencana Misi
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TEACHER_CONFIG.badges.map((badge) => {
              const unlocked = state.gamification.badges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-xl border ${
                    unlocked
                      ? 'bg-sky-50 border-sky-200 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <Award
                      className={`w-4 h-4 shrink-0 ${
                        unlocked ? 'text-sky-600' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{badge.title}</span>
                  </div>
                  <p className="text-xs mt-1 leading-relaxed">{badge.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tombol Aksi Unduh PDF, HTML Mandiri, dan Mulai Ulang */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportPdf}
            className="px-6 py-3 text-sm font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Unduh Laporan PDF (LKPD_PewarisanSifat)</span>
          </button>

          <button
            type="button"
            onClick={onDownloadStandaloneHtml}
            className="px-5 py-3 text-sm font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
          >
            <FileCode2 className="w-4 h-4" aria-hidden="true" />
            <span>Unduh 1 File HTML Mandiri (.html)</span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            className="px-4 py-3 text-sm font-medium bg-white text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Mulai Ulang</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Jawaban LKPD */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-display font-bold text-slate-900">
          Pratinjau Ringkas Jawaban Tersimpan
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Misi 1 · Pertanyaan & Hipotesis</div>
            <p className="text-slate-800 mt-1">{state.mission1.question}</p>
            <p className="text-slate-600 mt-1 text-xs">Hipotesis: {state.mission1.hypothesis}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Misi 4 · Interpretasi Pola Data</div>
            <p className="text-slate-800 mt-1">{state.mission4.patternInterpretation}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Misi 5 · Rancangan Pemuliaan</div>
            <p className="text-slate-800 mt-1">{state.mission5.engineeringPlan}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Misi 6 · Komitmen Anti-Diskriminasi</div>
            <p className="text-slate-800 mt-1">{state.mission6.antiDiscriminationCommitment}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Info, Play, PlusCircle, Trash2 } from 'lucide-react';
import { TEACHER_CONFIG } from '../config/teacherConfig';
import { AppState, DominanceMode, GenotypeOption, LabTrial } from '../types/learning';
import { computePunnettMatrix, formatGenotype, runStochasticSimulation } from '../utils/genetics';
import { playFeedbackSound } from '../utils/sound';

interface PunnettLabMayaProps {
  state: AppState;
  onUpdateMission3: (patch: Partial<AppState['mission3']>) => void;
  onRecordTrial: (trial: LabTrial) => void;
  onDeleteTrial: (trialId: string) => void;
  onNextMission: () => void;
  onPrevMission: () => void;
  validationError: string | null;
}

export const PunnettLabMaya: React.FC<PunnettLabMayaProps> = ({
  state,
  onUpdateMission3,
  onRecordTrial,
  onDeleteTrial,
  onNextMission,
  onPrevMission,
  validationError,
}) => {
  const m3 = state.mission3;
  const organism =
    TEACHER_CONFIG.organisms.find((o) => o.id === m3.selectedOrganismId) ||
    TEACHER_CONFIG.organisms[0];

  const matrix = useMemo(
    () => computePunnettMatrix(organism, m3.parent1Type, m3.parent2Type, m3.dominanceMode),
    [organism, m3.parent1Type, m3.parent2Type, m3.dominanceMode]
  );

  const [simResult, setSimResult] = useState(() =>
    runStochasticSimulation(
      organism,
      m3.parent1Type,
      m3.parent2Type,
      m3.dominanceMode,
      m3.sampleSize
    )
  );
  const [justRecorded, setJustRecorded] = useState(false);
  const [interactiveCheckMode, setInteractiveCheckMode] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Perbarui simulasi otomatis saat parameter organisme / induk / dominansi / ukuran sampel berubah
  useEffect(() => {
    const nextSim = runStochasticSimulation(
      organism,
      m3.parent1Type,
      m3.parent2Type,
      m3.dominanceMode,
      m3.sampleSize
    );
    setSimResult(nextSim);
  }, [organism, m3.parent1Type, m3.parent2Type, m3.dominanceMode, m3.sampleSize]);

  // Gambar populasi individu hasil simulasi pada Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 620;
    const height = 240;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Latar belakang klinis terang
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, width, height);

    const individuals = simResult.individuals;
    const count = individuals.length;
    const padX = 16;
    const padY = 16;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    const cols = Math.min(20, Math.max(4, Math.ceil(Math.sqrt(count * (usableW / usableH)))));
    const rows = Math.ceil(count / cols);
    const cellW = usableW / cols;
    const cellH = usableH / Math.max(1, rows);
    const radius = Math.max(5, Math.min(13, Math.min(cellW, cellH) * 0.34));

    individuals.forEach((ind, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const cx = padX + c * cellW + cellW / 2;
      const cy = padY + r * cellH + cellH / 2;

      ctx.fillStyle = ind.color;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;

      // Bentuk berbeda selain warna untuk aksesibilitas buta warna:
      // Dominan (AA / lengkap) = Lingkaran, Intermediet (Aa pada incomplete) = Belah ketupat, Resesif (aa) = Persegi
      if (ind.type === 'aa') {
        ctx.beginPath();
        ctx.rect(cx - radius, cy - radius, radius * 2, radius * 2);
        ctx.fill();
        ctx.stroke();
      } else if (ind.type === 'Aa' && m3.dominanceMode === 'incomplete') {
        ctx.beginPath();
        ctx.moveTo(cx, cy - radius * 1.15);
        ctx.lineTo(cx + radius * 1.15, cy);
        ctx.lineTo(cx, cy + radius * 1.15);
        ctx.lineTo(cx - radius * 1.15, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (radius >= 9) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ind.genotype, cx, cy);
      }
    });
  }, [simResult, m3.dominanceMode]);

  const handleRunSimulation = () => {
    playFeedbackSound('click', state.accessibility.muted);
    setSimResult(
      runStochasticSimulation(
        organism,
        m3.parent1Type,
        m3.parent2Type,
        m3.dominanceMode,
        m3.sampleSize
      )
    );
  };

  const handleRecordData = () => {
    playFeedbackSound('record', state.accessibility.muted);
    onRecordTrial(simResult.trial);
    setJustRecorded(true);
    setTimeout(() => setJustRecorded(false), 1800);
  };

  const genotypeOptions: GenotypeOption[] = ['AA', 'Aa', 'aa'];
  const possibleGenotypes = [
    `${organism.dominantSymbol}${organism.dominantSymbol}`,
    `${organism.dominantSymbol}${organism.recessiveSymbol}`,
    `${organism.recessiveSymbol}${organism.recessiveSymbol}`,
  ];

  const handleCellGuessCycle = (cellKey: string) => {
    playFeedbackSound('click', state.accessibility.muted);
    const current = m3.punnettGuesses[cellKey] || '';
    const idx = possibleGenotypes.indexOf(current);
    const next = possibleGenotypes[(idx + 1) % possibleGenotypes.length];
    onUpdateMission3({
      punnettGuesses: { ...m3.punnettGuesses, [cellKey]: next },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Misi */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span className="text-xs font-mono text-sky-700 font-semibold">
            MISI 3 · LAB MAYA PERSILANGAN MONOHIBRID
          </span>
          <span className="text-xs font-mono text-slate-500">
            Percobaan terekam: {m3.trials.length} / minimal 3 percobaan
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
          Eksperimen Lab Maya Tabel Punnett
        </h2>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          Pilih organisme lokal Jember atau variasi sifat manusia, atur genotipe induk dan jumlah sampel keturunan, amati hasil <strong>Data Simulasi</strong>, lalu rekam minimal <strong>3 percobaan berbeda</strong> ke dalam tabel data.
        </p>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Control & Parameter Deck (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <label
              htmlFor="organism-select"
              className="block text-sm font-semibold text-slate-900 mb-1.5"
            >
              1. Pilih Organisme & Sifat yang Diamati
            </label>
            <select
              id="organism-select"
              value={m3.selectedOrganismId}
              onChange={(e) => {
                playFeedbackSound('click', state.accessibility.muted);
                onUpdateMission3({ selectedOrganismId: e.target.value, punnettGuesses: {} });
              }}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 min-h-[44px]"
            >
              {TEACHER_CONFIG.organisms.map((org) => (
                <option key={org.id} value={org.id}>
                  [{org.category}] {org.name} — {org.traitName}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">{organism.localContext}</p>
            <p className="text-xs text-sky-800 bg-sky-50 border border-sky-200 rounded-lg p-2.5 mt-2">
              {organism.scientificNote}
            </p>
          </div>

          {/* Mode Dominansi */}
          <div>
            <span className="block text-sm font-semibold text-slate-900 mb-1.5">
              2. Pola Pewarisan (Variabel Perlakuan)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'complete', label: 'Dominansi Penuh' },
                  { id: 'incomplete', label: 'Intermediet' },
                ] as Array<{ id: DominanceMode; label: string }>
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    playFeedbackSound('click', state.accessibility.muted);
                    onUpdateMission3({ dominanceMode: mode.id });
                  }}
                  className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors min-h-[44px] cursor-pointer ${
                    m3.dominanceMode === mode.id
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Genotipe Induk 1 & Induk 2 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-semibold text-slate-900 mb-1.5">
                3a. Genotipe Induk 1 (P1)
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {genotypeOptions.map((opt) => {
                  const label = formatGenotype(
                    opt,
                    organism.dominantSymbol,
                    organism.recessiveSymbol
                  );
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        playFeedbackSound('click', state.accessibility.muted);
                        onUpdateMission3({ parent1Type: opt, punnettGuesses: {} });
                      }}
                      className={`py-2.5 text-sm font-mono font-semibold rounded-lg border transition-colors min-h-[44px] cursor-pointer ${
                        m3.parent1Type === opt
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-900 mb-1.5">
                3b. Genotipe Induk 2 (P2)
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {genotypeOptions.map((opt) => {
                  const label = formatGenotype(
                    opt,
                    organism.dominantSymbol,
                    organism.recessiveSymbol
                  );
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        playFeedbackSound('click', state.accessibility.muted);
                        onUpdateMission3({ parent2Type: opt, punnettGuesses: {} });
                      }}
                      className={`py-2.5 text-sm font-mono font-semibold rounded-lg border transition-colors min-h-[44px] cursor-pointer ${
                        m3.parent2Type === opt
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Slider Jumlah Keturunan Uji */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="sample-slider" className="text-sm font-semibold text-slate-900">
                4. Jumlah Keturunan Uji (Sampel)
              </label>
              <span className="font-mono tabular-nums text-sm font-bold text-sky-700">
                {m3.sampleSize} individu
              </span>
            </div>
            <input
              id="sample-slider"
              type="range"
              min={TEACHER_CONFIG.pedagogicalFoundation.scientificModel.sampleRange.min}
              max={TEACHER_CONFIG.pedagogicalFoundation.scientificModel.sampleRange.max}
              step={4}
              value={m3.sampleSize}
              onChange={(e) => onUpdateMission3({ sampleSize: Number(e.target.value) })}
              className="w-full accent-sky-600 cursor-pointer h-2"
            />
            <div className="flex justify-between text-xs font-mono text-slate-500 mt-1">
              <span>4 individu</span>
              <span>40 individu</span>
              <span>120 individu</span>
              <span>200 individu</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleRunSimulation}
              className="flex-1 px-4 py-2.5 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Jalankan Simulasi Acak</span>
            </button>
            <button
              type="button"
              onClick={handleRecordData}
              className="flex-1 px-4 py-2.5 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Rekam Data ke Tabel</span>
            </button>
          </div>

          {justRecorded && (
            <div
              role="status"
              className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Data simulasi berhasil direkam ke tabel percobaan di bawah!</span>
            </div>
          )}
        </div>

        {/* Right Zone: Interactive Punnett Matrix + Canvas Simulation Stage (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Interactive 2x2 Punnett Square */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-display font-bold text-slate-900 text-base">
                  Diagram Tabel Punnett 2×2 (Peluang Teoretis)
                </h3>
                <p className="text-xs text-slate-500">
                  Persilangan{' '}
                  <span className="font-mono font-semibold text-slate-800">
                    {formatGenotype(m3.parent1Type, organism.dominantSymbol, organism.recessiveSymbol)} ×{' '}
                    {formatGenotype(m3.parent2Type, organism.dominantSymbol, organism.recessiveSymbol)}
                  </span>{' '}
                  · Setiap kotak memiliki peluang 25%
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playFeedbackSound('click', state.accessibility.muted);
                  setInteractiveCheckMode((v) => !v);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer min-h-[36px] ${
                  interactiveCheckMode
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {interactiveCheckMode ? 'Mode Latih Kotak: Aktif' : 'Latih Isi Kotak Punnett'}
              </button>
            </div>

            {interactiveCheckMode && (
              <p className="text-xs text-sky-800 bg-sky-50 border border-sky-200 rounded-lg p-2.5 mb-3">
                Klik setiap kotak hasil persilangan di bawah untuk mencocokkan genotipe hasil pertemuan gamet atas dan gamet kiri!
              </p>
            )}

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center">
                <thead>
                  <tr>
                    <th className="p-2 text-xs text-slate-500 font-medium border border-slate-200 bg-slate-50 w-24">
                      Gamet P2 \ P1
                    </th>
                    {matrix.gametesTop.map((g, cIdx) => (
                      <th
                        key={cIdx}
                        className="p-2.5 border border-slate-200 bg-sky-50 font-mono text-base font-bold text-sky-900"
                      >
                        {g} <span className="text-xs font-normal text-sky-700">(50%)</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[0, 1].map((rowIdx) => (
                    <tr key={rowIdx}>
                      <th className="p-2.5 border border-slate-200 bg-sky-50 font-mono text-base font-bold text-sky-900">
                        {matrix.gametesLeft[rowIdx]}{' '}
                        <span className="block text-xs font-normal text-sky-700">(50%)</span>
                      </th>
                      {[0, 1].map((colIdx) => {
                        const cell = matrix.cells.find(
                          (c) => c.row === rowIdx && c.col === colIdx
                        )!;
                        const cellKey = `${rowIdx}-${colIdx}`;
                        const guess = m3.punnettGuesses[cellKey];
                        const isCorrect = guess === cell.genotype;

                        if (interactiveCheckMode) {
                          return (
                            <td key={colIdx} className="p-2 border border-slate-200 bg-white">
                              <button
                                type="button"
                                onClick={() => handleCellGuessCycle(cellKey)}
                                className={`w-full py-3 px-2 rounded-lg border text-center transition-colors cursor-pointer min-h-[68px] ${
                                  !guess
                                    ? 'bg-slate-50 border-dashed border-slate-300 text-slate-500 hover:bg-slate-100'
                                    : isCorrect
                                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                                    : 'bg-amber-50 border-amber-400 text-amber-900'
                                }`}
                              >
                                <div className="font-mono text-base font-bold">
                                  {guess || 'Klik Pilih'}
                                </div>
                                <div className="text-[11px] mt-0.5">
                                  {!guess
                                    ? `Gabung ${cell.gameteLeft} + ${cell.gameteTop}`
                                    : isCorrect
                                    ? 'Tepat (25%)'
                                    : 'Coba klik lagi'}
                                </div>
                              </button>
                            </td>
                          );
                        }

                        return (
                          <td
                            key={colIdx}
                            className="p-3 border border-slate-200 bg-white align-middle"
                          >
                            <div className="font-mono text-lg font-bold text-slate-900">
                              {cell.genotype}
                            </div>
                            <div className="text-xs font-medium mt-0.5" style={{ color: cell.color }}>
                              {cell.phenotype.split(' (')[0]}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                              P = 25%
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Canvas Populasi Simulasi */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-slate-900 text-base">
                  Visualisasi Populasi Keturunan — Label: Data Simulasi
                </h3>
                <p className="text-xs text-slate-500">
                  Setiap simbol mewakili 1 individu hasil fertilisasi acak independen (Total:{' '}
                  <span className="font-mono tabular-nums font-semibold">{m3.sampleSize} individu</span>).
                </p>
              </div>
            </div>

            <canvas
              ref={canvasRef}
              className="w-full h-[240px] rounded-lg border border-slate-200 block"
              aria-label="Visualisasi kanvas individu hasil simulasi persilangan monohibrid"
            />

            {/* Legenda Bentuk + Warna + Ringkasan Angka */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {simResult.trial.simulatedPhenotypes.map((pheno) => {
                const theo = matrix.theoreticalPhenotypes.find((t) => t.label === pheno.label);
                return (
                  <div
                    key={pheno.label}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0"
                          style={{ backgroundColor: pheno.color }}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-semibold text-slate-800 truncate">
                          {pheno.label}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-1">
                        Teoretis: {theo ? `${theo.percentage.toFixed(0)}%` : '0%'}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div className="text-sm font-bold text-slate-900">
                        {pheno.count} ind
                      </div>
                      <div className="text-xs text-sky-700 font-medium">
                        {pheno.percentage}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Asumsi & Keterbatasan Simulasi (Wajib terlihat oleh siswa) */}
            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                <span>Asumsi & Keterbatasan Simulasi (Data Simulasi)</span>
              </div>
              <p className="leading-relaxed">
                Simulasi ini memakai model genetika Mendel monohibrid (1 gen, 2 alel, segregasi acak sempurna tanpa pautan gen, tanpa mutasi, dan kondisi lingkungan seragam). Angka hasil acak merupakan <strong>data simulasi</strong> untuk mempelajari peluang genetika.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabel Data Percobaan Terekam */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-slate-900 text-base">
              Tabel Rekaman Data Eksperimen (Data Simulasi)
            </h3>
            <p className="text-xs text-slate-500">
              Minimal 3 percobaan harus direkam. Coba ubah kombinasi genotipe induk atau ukuran sampel (misal N=8 vs N=160) lalu klik &ldquo;Rekam Data ke Tabel&rdquo;.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-sky-700">
            {m3.trials.length} / 3 minimal tercapai
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="p-2.5 font-semibold">No</th>
                <th className="p-2.5 font-semibold">Organisme & Sifat</th>
                <th className="p-2.5 font-semibold">Persilangan</th>
                <th className="p-2.5 font-semibold">Sampel (N)</th>
                <th className="p-2.5 font-semibold">Genotipe (Simulasi)</th>
                <th className="p-2.5 font-semibold">Fenotipe (Simulasi)</th>
                <th className="p-2.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {m3.trials.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    Belum ada data percobaan. Atur parameter di atas lalu klik tombol <strong>Rekam Data ke Tabel</strong>.
                  </td>
                </tr>
              ) : (
                m3.trials.map((t, i) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono tabular-nums">{i + 1}</td>
                    <td className="p-2.5">
                      <div className="font-medium text-slate-900">{t.organismName}</div>
                      <div className="text-xs text-slate-500">{t.traitName}</div>
                    </td>
                    <td className="p-2.5 font-mono font-semibold text-sky-800">
                      {t.parent1} × {t.parent2}
                    </td>
                    <td className="p-2.5 font-mono tabular-nums">{t.sampleSize} individu</td>
                    <td className="p-2.5 font-mono text-xs">
                      {Object.entries(t.simulatedGenotypes)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' · ')}
                    </td>
                    <td className="p-2.5 text-xs">
                      {t.simulatedPhenotypes
                        .map((p) => `${p.label.split(' (')[0]} (${p.count} / ${p.percentage}%)`)
                        .join(' · ')}
                    </td>
                    <td className="p-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteTrial(t.id)}
                        aria-label={`Hapus percobaan ${i + 1}`}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Isian Variabel & Catatan Eksperimen */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h3 className="font-display font-bold text-slate-900 text-base">
          Identifikasi Variabel Eksperimen & Catatan Pengamatan (Wajib Diisi)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="var-bebas" className="block text-sm font-medium text-slate-800 mb-1">
              Variabel Bebas (yang kamu ubah) *
            </label>
            <input
              id="var-bebas"
              type="text"
              value={m3.independentVar}
              onChange={(e) => onUpdateMission3({ independentVar: e.target.value })}
              placeholder="Contoh: Genotipe induk dan jumlah sampel N"
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50 min-h-[44px]"
            />
          </div>
          <div>
            <label htmlFor="var-terikat" className="block text-sm font-medium text-slate-800 mb-1">
              Variabel Terikat (yang diamati/diukur) *
            </label>
            <input
              id="var-terikat"
              type="text"
              value={m3.dependentVar}
              onChange={(e) => onUpdateMission3({ dependentVar: e.target.value })}
              placeholder="Contoh: Jumlah & rasio fenotipe/genotipe keturunan"
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50 min-h-[44px]"
            />
          </div>
          <div>
            <label htmlFor="var-kontrol" className="block text-sm font-medium text-slate-800 mb-1">
              Variabel Kontrol (yang dibuat tetap) *
            </label>
            <input
              id="var-kontrol"
              type="text"
              value={m3.controlVar}
              onChange={(e) => onUpdateMission3({ controlVar: e.target.value })}
              placeholder="Contoh: Jenis organisme & pola dominansi"
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50 min-h-[44px]"
            />
          </div>
        </div>
        <div>
          <label htmlFor="obs-note" className="block text-sm font-medium text-slate-800 mb-1">
            Catatan Pengamatan Penting dari Percobaanmu *
          </label>
          <textarea
            id="obs-note"
            rows={3}
            value={m3.observationNote}
            onChange={(e) => onUpdateMission3({ observationNote: e.target.value })}
            placeholder="Tuliskan perbedaan hasil yang kamu lihat saat menyilangkan HH × hh dibanding Hh × Hh, atau saat jumlah sampel diubah..."
            className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50"
          />
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium"
        >
          {validationError}
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onPrevMission}
          className="px-5 py-2.5 text-sm font-medium bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer min-h-[44px]"
        >
          Kembali ke Misi 2
        </button>
        <button
          type="button"
          onClick={onNextMission}
          className="px-6 py-2.5 text-sm font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer min-h-[44px]"
        >
          Lanjut ke Misi 4: Olah Data
        </button>
      </div>
    </div>
  );
};

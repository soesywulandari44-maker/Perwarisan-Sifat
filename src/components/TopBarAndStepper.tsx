import React from 'react';
import { BookOpen, Download, HelpCircle, Music, RotateCcw, Type, Volume2, VolumeX } from 'lucide-react';
import { TEACHER_CONFIG } from '../config/teacherConfig';
import { MissionId } from '../types/learning';
import { getScientistLevel } from '../utils/pdfExporter';

interface TopBarAndStepperProps {
  currentMission: MissionId;
  maxUnlockedMission: MissionId;
  points: number;
  largeFont: boolean;
  muted: boolean;
  bgmEnabled: boolean;
  onSelectMission: (m: MissionId) => void;
  onToggleFont: () => void;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onOpenScienceModal: () => void;
  onOpenTeacherModal: () => void;
  onDownloadStandaloneHtml: () => void;
  onRequestReset: () => void;
}

const MISSION_STEPS: Array<{ id: MissionId; shortLabel: string; fullTitle: string }> = [
  { id: 0, shortLabel: '0. Identitas', fullTitle: 'Pembuka & Identitas Siswa' },
  { id: 1, shortLabel: '1. Masalah', fullTitle: 'Misi 1: Temukan Masalah' },
  { id: 2, shortLabel: '2. Konsep', fullTitle: 'Misi 2: Pelajari Konsep' },
  { id: 3, shortLabel: '3. Lab Maya', fullTitle: 'Misi 3: Lab Maya Tabel Punnett' },
  { id: 4, shortLabel: '4. Olah Data', fullTitle: 'Misi 4: Olah Data & Grafik' },
  { id: 5, shortLabel: '5. Solusi', fullTitle: 'Misi 5: Rancang Solusi STEM' },
  { id: 6, shortLabel: '6. Simpulkan', fullTitle: 'Misi 6: Simpulkan & Refleksi' },
  { id: 7, shortLabel: '7. Evaluasi', fullTitle: 'Misi 7: Evaluasi Akhir' },
  { id: 8, shortLabel: '8. Rekap PDF', fullTitle: 'Rekap, Lencana & Unduh PDF' },
];

export const TopBarAndStepper: React.FC<TopBarAndStepperProps> = ({
  currentMission,
  maxUnlockedMission,
  points,
  largeFont,
  muted,
  bgmEnabled,
  onSelectMission,
  onToggleFont,
  onToggleMute,
  onToggleBgm,
  onOpenScienceModal,
  onOpenTeacherModal,
  onDownloadStandaloneHtml,
  onRequestReset,
}) => {
  const progressPercent = Math.round((maxUnlockedMission / 8) * 100);

  return (
    <div className="bg-white border-b border-slate-200">
      {/* Top Bar Contract: Exactly 3 Zones separated by gap-8 */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectMission(0)}
          className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors cursor-pointer"
        >
          {TEACHER_CONFIG.appTitle}
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => onSelectMission(0)}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Peta Misi
          </button>
          <button
            type="button"
            onClick={() => onSelectMission(maxUnlockedMission >= 3 ? 3 : maxUnlockedMission)}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lab Maya
          </button>
          <button
            type="button"
            onClick={onOpenScienceModal}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Rujukan Sains
          </button>
          <button
            type="button"
            onClick={onOpenTeacherModal}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Panduan Guru
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadStandaloneHtml}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer min-h-[40px]"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Unduh HTML Mandiri</span>
          </button>
        </div>
      </header>

      {/* Workspace Toolbar & Progress Strip (Below Top Bar) */}
      <div className="bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{TEACHER_CONFIG.schoolName}</span>
            <span aria-hidden="true">·</span>
            <span>{TEACHER_CONFIG.gradePhase}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-sky-700 font-medium">
              {points} Poin
            </span>
            <span aria-hidden="true">·</span>
            <span className="hidden sm:inline">{getScientistLevel(points)}</span>
          </div>

          {/* Utility Controls (A11y & Teacher/Science shortcuts on mobile) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenScienceModal}
              className="md:hidden px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer min-h-[36px]"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Rujukan</span>
            </button>
            <button
              type="button"
              onClick={onOpenTeacherModal}
              className="md:hidden px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer min-h-[36px]"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Guru</span>
            </button>
            <button
              type="button"
              onClick={onToggleFont}
              aria-pressed={largeFont}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors flex items-center gap-1.5 cursor-pointer min-h-[36px] whitespace-nowrap ${
                largeFont
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Type className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{largeFont ? 'Teks Besar: Aktif' : 'Perbesar Teks'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleBgm}
              aria-pressed={bgmEnabled && !muted}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors flex items-center gap-1.5 cursor-pointer min-h-[36px] whitespace-nowrap ${
                bgmEnabled && !muted
                  ? 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Music className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{bgmEnabled && !muted ? 'Musik OST: Nyala' : 'Musik OST: Mati'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={muted}
              className="px-2.5 py-1.5 text-xs font-medium bg-white text-slate-700 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors flex items-center gap-1.5 cursor-pointer min-h-[36px] whitespace-nowrap"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
              )}
              <span>{muted ? 'Suara Bisu' : 'Suara Aktif'}</span>
            </button>
            <button
              type="button"
              onClick={onRequestReset}
              className="px-2.5 py-1.5 text-xs font-medium bg-white text-rose-700 border border-rose-200 rounded-md hover:bg-rose-50 transition-colors flex items-center gap-1.5 cursor-pointer min-h-[36px] whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mulai Ulang</span>
            </button>
          </div>
        </div>

        {/* Mission Stepper & Progress Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>Progres Petualangan STEM</span>
            <span className="font-mono tabular-nums font-medium text-slate-700">
              Tahap {currentMission} / 8 · Terbuka {progressPercent}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-sky-600 transition-all duration-300"
              style={{ width: `${Math.max(8, Math.round(((currentMission + 1) / 9) * 100))}%` }}
            />
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Navigasi Tahap Misi"
          >
            {MISSION_STEPS.map((step) => {
              const isActive = currentMission === step.id;
              const isUnlocked = step.id <= maxUnlockedMission;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  disabled={!isUnlocked}
                  title={step.fullTitle}
                  onClick={() => isUnlocked && onSelectMission(step.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[38px] ${
                    isActive
                      ? 'bg-sky-600 text-white'
                      : isUnlocked
                      ? 'bg-white text-slate-700 border border-slate-200 hover:bg-sky-50 hover:text-sky-700 cursor-pointer'
                      : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  }`}
                >
                  {step.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

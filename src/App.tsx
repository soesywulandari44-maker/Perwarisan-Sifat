import { useEffect, useRef, useState } from 'react';
import { Award } from 'lucide-react';
import { MascotDrNala } from './components/MascotDrNala';
import { MissionsFlow } from './components/MissionsFlow';
import { PunnettLabMaya } from './components/PunnettLabMaya';
import {
  ConfirmResetModal,
  ScienceReferenceModal,
  TeacherGuideModal,
} from './components/ReferenceModals';
import { TopBarAndStepper } from './components/TopBarAndStepper';
import { TEACHER_CONFIG } from './config/teacherConfig';
import { AppState, LabTrial, MissionId } from './types/learning';
import { exportWorksheetPdf } from './utils/pdfExporter';
import {
  getAudioContext,
  playFeedbackSound,
  stopBackgroundMusic,
  updateBgmState,
} from './utils/sound';
import { downloadStandaloneHtmlFile } from './utils/standaloneHtmlExporter';

const STORAGE_KEY = 'lab_genetika_jember_state_v1';

function createInitialState(): AppState {
  const today = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return {
    currentMission: 0,
    maxUnlockedMission: 0,
    student: {
      name: '',
      className: '',
      absentNumber: '',
      date: today,
    },
    mission1: {
      question: '',
      hypothesis: '',
    },
    mission2: {
      activeTab: 0,
      matchedPairs: {},
      quizAnswers: {},
      quizHintsUsed: {},
    },
    mission3: {
      selectedOrganismId: TEACHER_CONFIG.organisms[0].id,
      dominanceMode: 'complete',
      parent1Type: 'Aa',
      parent2Type: 'Aa',
      sampleSize: TEACHER_CONFIG.pedagogicalFoundation.scientificModel.sampleRange.default,
      punnettGuesses: {},
      trials: [],
      independentVar: '',
      dependentVar: '',
      controlVar: '',
      observationNote: '',
    },
    mission4: {
      selectedTrialId: '',
      patternInterpretation: '',
      sampleSizeExplanation: '',
    },
    mission5: {
      chosenStrategyId: '',
      engineeringPlan: '',
      scientificReason: '',
      predictedRatio: '',
      humanDiversityNote: '',
    },
    mission6: {
      hypothesisComparison: '',
      dailyApplication: '',
      antiDiscriminationCommitment: '',
    },
    mission7: {
      answers: {},
      hintsUsed: {},
      submitted: false,
    },
    gamification: {
      points: 0,
      badges: [],
    },
    accessibility: {
      largeFont: false,
      muted: false,
      bgmEnabled: true,
    },
  };
}

function loadSavedState(): AppState {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...base,
      ...parsed,
      student: { ...base.student, ...(parsed.student || {}) },
      mission1: { ...base.mission1, ...(parsed.mission1 || {}) },
      mission2: { ...base.mission2, ...(parsed.mission2 || {}) },
      mission3: { ...base.mission3, ...(parsed.mission3 || {}) },
      mission4: { ...base.mission4, ...(parsed.mission4 || {}) },
      mission5: { ...base.mission5, ...(parsed.mission5 || {}) },
      mission6: { ...base.mission6, ...(parsed.mission6 || {}) },
      mission7: { ...base.mission7, ...(parsed.mission7 || {}) },
      gamification: { ...base.gamification, ...(parsed.gamification || {}) },
      accessibility: { ...base.accessibility, ...(parsed.accessibility || {}) },
    };
  } catch {
    return base;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadSavedState());
  const [validationError, setValidationError] = useState<string | null>(null);
  const [badgeToast, setBadgeToast] = useState<string | null>(null);
  const [scienceModalOpen, setScienceModalOpen] = useState(false);
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Simpan otomatis ke localStorage (dibungkus try/catch)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika penyimpanan lokal dibatasi
    }
  }, [state]);

  // Terapkan kelas font besar secara global
  useEffect(() => {
    document.documentElement.classList.toggle('font-scale-large', state.accessibility.largeFont);
  }, [state.accessibility.largeFont]);

  // Putar & loop backsound OST Beauty and the Beast saat MPI dibuka (+ buka kunci autoplay pada interaksi pertama)
  useEffect(() => {
    updateBgmState(state.accessibility.bgmEnabled, state.accessibility.muted);

    const handleFirstInteraction = () => {
      const ctx = getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      updateBgmState(state.accessibility.bgmEnabled, state.accessibility.muted);
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [state.accessibility.bgmEnabled, state.accessibility.muted]);

  useEffect(() => {
    return () => {
      stopBackgroundMusic();
    };
  }, []);

  const unlockBadge = (badgeId: string, pointsToAdd: number) => {
    setState((prev) => {
      if (prev.gamification.badges.includes(badgeId)) return prev;
      const badgeObj = TEACHER_CONFIG.badges.find((b) => b.id === badgeId);
      if (badgeObj) {
        setBadgeToast(`Lencana Terbuka: ${badgeObj.title} (+${pointsToAdd} poin)`);
        setTimeout(() => setBadgeToast(null), 3200);
      }
      return {
        ...prev,
        gamification: {
          points: prev.gamification.points + pointsToAdd,
          badges: [...prev.gamification.badges, badgeId],
        },
      };
    });
  };

  const handleSelectMission = (mission: MissionId) => {
    setValidationError(null);
    playFeedbackSound('click', state.accessibility.muted);
    setState((prev) => ({ ...prev, currentMission: mission }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevMission = () => {
    setValidationError(null);
    playFeedbackSound('click', state.accessibility.muted);
    setState((prev) => ({
      ...prev,
      currentMission: Math.max(0, prev.currentMission - 1) as MissionId,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextMission = () => {
    const m = state.currentMission;
    setValidationError(null);

    if (m === 0) {
      if (
        !state.student.name.trim() ||
        !state.student.className.trim() ||
        !state.student.absentNumber.trim()
      ) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError('Mohon lengkapi Nama Lengkap, Kelas, dan Nomor Absen sebelum memulai misi.');
        return;
      }
      setState((prev) => ({
        ...prev,
        gamification: {
          ...prev.gamification,
          points: Math.max(prev.gamification.points, 30),
        },
      }));
    } else if (m === 1) {
      if (state.mission1.question.trim().length < 5 || state.mission1.hypothesis.trim().length < 5) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError(
          'Tuliskan pertanyaan ilmiah dan dugaan awalmu (minimal beberapa kata) agar kamu bisa lanjut.'
        );
        return;
      }
      unlockBadge('badge_explorer', 60);
    } else if (m === 2) {
      const allMatched = TEACHER_CONFIG.conceptMatchPairs.every(
        (p) => Boolean(state.mission2.matchedPairs[p.id])
      );
      const allQuizAnswered = TEACHER_CONFIG.conceptMiniQuiz.every(
        (q) => state.mission2.quizAnswers[q.id] !== undefined
      );
      if (!allMatched || !allQuizAnswered) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError(
          'Lengkapi seluruh pasangan istilah pada Aktivitas 2A dan jawab semua soal Mini-Kuis 2B terlebih dahulu.'
        );
        return;
      }
      unlockBadge('badge_theorist', 70);
    } else if (m === 3) {
      if (state.mission3.trials.length < 3) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError(
          `Kamu baru merekam ${state.mission3.trials.length} percobaan. Rekam minimal 3 percobaan Data Simulasi ke tabel terlebih dahulu.`
        );
        return;
      }
      if (
        !state.mission3.independentVar.trim() ||
        !state.mission3.dependentVar.trim() ||
        !state.mission3.controlVar.trim() ||
        !state.mission3.observationNote.trim()
      ) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError(
          'Lengkapi Variabel Bebas, Variabel Terikat, Variabel Kontrol, dan Catatan Pengamatan terlebih dahulu.'
        );
        return;
      }
      unlockBadge('badge_experimenter', 100);
    } else if (m === 4) {
      if (
        state.mission4.patternInterpretation.trim().length < 5 ||
        state.mission4.sampleSizeExplanation.trim().length < 5
      ) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError(
          'Isi kedua jawaban interpretasi pola rasio dan pengaruh ukuran sampel sebelum lanjut.'
        );
        return;
      }
      unlockBadge('badge_mathematician', 70);
    } else if (m === 5) {
      if (
        !state.mission5.chosenStrategyId ||
        !state.mission5.engineeringPlan.trim() ||
        !state.mission5.scientificReason.trim() ||
        !state.mission5.predictedRatio.trim() ||
        !state.mission5.humanDiversityNote.trim()
      ) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError(
          'Lengkapi pilihan strategi, rancangan, alasan ilmiah, prediksi rasio, dan refleksi etika manusia.'
        );
        return;
      }
      unlockBadge('badge_engineer', 80);
    } else if (m === 6) {
      if (
        !state.mission6.hypothesisComparison.trim() ||
        !state.mission6.dailyApplication.trim() ||
        !state.mission6.antiDiscriminationCommitment.trim()
      ) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError(
          'Lengkapi kesimpulan terhadap hipotesis, penerapan sehari-hari, dan komitmen anti-diskriminasi.'
        );
        return;
      }
      unlockBadge('badge_humanist', 70);
    } else if (m === 7) {
      const answeredAll = TEACHER_CONFIG.evaluationQuestions.every(
        (q) => state.mission7.answers[q.id] !== undefined
      );
      if (!answeredAll) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError('Jawab seluruh 5 soal evaluasi terlebih dahulu.');
        return;
      }
      if (!state.mission7.submitted) {
        playFeedbackSound('error', state.accessibility.muted);
        setValidationError('Klik tombol "Periksa Jawaban & Hitung Skor" sebelum membuka Rekap PDF.');
        return;
      }
    }

    const nextM = Math.min(8, m + 1) as MissionId;
    playFeedbackSound(nextM === 8 ? 'complete' : 'success', state.accessibility.muted);

    setState((prev) => ({
      ...prev,
      currentMission: nextM,
      maxUnlockedMission: Math.max(prev.maxUnlockedMission, nextM) as MissionId,
      mission4: {
        ...prev.mission4,
        selectedTrialId:
          prev.mission4.selectedTrialId ||
          prev.mission3.trials[prev.mission3.trials.length - 1]?.id ||
          '',
      },
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordTrial = (trial: LabTrial) => {
    setState((prev) => ({
      ...prev,
      mission3: {
        ...prev.mission3,
        trials: [...prev.mission3.trials, trial],
      },
      mission4: {
        ...prev.mission4,
        selectedTrialId: trial.id,
      },
      gamification: {
        ...prev.gamification,
        points: prev.gamification.points + 15,
      },
    }));
  };

  const handleDeleteTrial = (trialId: string) => {
    setState((prev) => ({
      ...prev,
      mission3: {
        ...prev.mission3,
        trials: prev.mission3.trials.filter((t) => t.id !== trialId),
      },
    }));
  };

  const handleConfirmReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan
    }
    setState(createInitialState());
    setValidationError(null);
    setResetModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBarAndStepper
        currentMission={state.currentMission}
        maxUnlockedMission={state.maxUnlockedMission}
        points={state.gamification.points}
        largeFont={state.accessibility.largeFont}
        muted={state.accessibility.muted}
        bgmEnabled={state.accessibility.bgmEnabled}
        onSelectMission={handleSelectMission}
        onToggleFont={() =>
          setState((prev) => ({
            ...prev,
            accessibility: { ...prev.accessibility, largeFont: !prev.accessibility.largeFont },
          }))
        }
        onToggleMute={() =>
          setState((prev) => ({
            ...prev,
            accessibility: { ...prev.accessibility, muted: !prev.accessibility.muted },
          }))
        }
        onToggleBgm={() => {
          getAudioContext();
          setState((prev) => ({
            ...prev,
            accessibility: {
              ...prev.accessibility,
              bgmEnabled: !prev.accessibility.bgmEnabled,
              muted: !prev.accessibility.bgmEnabled ? false : prev.accessibility.muted,
            },
          }));
        }}
        onOpenScienceModal={() => setScienceModalOpen(true)}
        onOpenTeacherModal={() => setTeacherModalOpen(true)}
        onDownloadStandaloneHtml={downloadStandaloneHtmlFile}
        onRequestReset={() => setResetModalOpen(true)}
      />

      {badgeToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-medium border border-slate-700"
        >
          <Award className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
          <span>{badgeToast}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <MascotDrNala mission={state.currentMission} />

        {state.currentMission === 3 ? (
          <PunnettLabMaya
            state={state}
            onUpdateMission3={(patch) =>
              setState((prev) => ({
                ...prev,
                mission3: { ...prev.mission3, ...patch },
              }))
            }
            onRecordTrial={handleRecordTrial}
            onDeleteTrial={handleDeleteTrial}
            onNextMission={handleNextMission}
            onPrevMission={handlePrevMission}
            validationError={validationError}
          />
        ) : (
          <MissionsFlow
            state={state}
            chartCanvasRef={chartCanvasRef}
            validationError={validationError}
            onUpdateState={setState}
            onNextMission={handleNextMission}
            onPrevMission={handlePrevMission}
            onExportPdf={() => exportWorksheetPdf(state, chartCanvasRef.current)}
            onDownloadStandaloneHtml={downloadStandaloneHtmlFile}
            onRequestReset={() => setResetModalOpen(true)}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <span className="font-semibold text-slate-700">{TEACHER_CONFIG.schoolName}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{TEACHER_CONFIG.subject} ({TEACHER_CONFIG.gradePhase})</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Rujukan: Buku IPA Kelas IX Kurikulum Merdeka & Hukum Mendel I</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setScienceModalOpen(true)}
              className="hover:text-slate-900 underline underline-offset-4 cursor-pointer"
            >
              Peta Konsep & Asumsi
            </button>
            <button
              type="button"
              onClick={() => setTeacherModalOpen(true)}
              className="hover:text-slate-900 underline underline-offset-4 cursor-pointer"
            >
              Panduan Guru
            </button>
          </div>
        </div>
      </footer>

      <ScienceReferenceModal open={scienceModalOpen} onClose={() => setScienceModalOpen(false)} />
      <TeacherGuideModal
        open={teacherModalOpen}
        onClose={() => setTeacherModalOpen(false)}
        onDownloadStandaloneHtml={downloadStandaloneHtmlFile}
      />
      <ConfirmResetModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}

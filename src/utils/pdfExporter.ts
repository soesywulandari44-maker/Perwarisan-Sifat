import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { TEACHER_CONFIG } from '../config/teacherConfig';
import { AppState } from '../types/learning';

export function getScientistLevel(points: number): string {
  if (points >= 550) return 'Peneliti Utama Genetika (Level 4)';
  if (points >= 380) return 'Analis Bioteknologi Muda (Level 3)';
  if (points >= 200) return 'Asisten Lab Punnett (Level 2)';
  return 'Penjelajah Sains Pemula (Level 1)';
}

export function computeEvaluationScore(state: AppState): {
  correct: number;
  total: number;
  scorePercent: number;
} {
  const total = TEACHER_CONFIG.evaluationQuestions.length;
  let correct = 0;
  for (const q of TEACHER_CONFIG.evaluationQuestions) {
    if (state.mission7.answers[q.id] === q.correctIndex) {
      correct += 1;
    }
  }
  return {
    correct,
    total,
    scorePercent: Math.round((correct / total) * 100),
  };
}

/**
 * Menggambar grafik perbandingan Teoretis vs Simulasi pada canvas offscreen
 * agar selalu tersedia sebagai gambar beresolusi tinggi saat diekspor ke PDF.
 */
function renderSummaryChartDataUrl(state: AppState): string | null {
  try {
    const trial =
      state.mission3.trials.find((t) => t.id === state.mission4.selectedTrialId) ||
      state.mission3.trials[state.mission3.trials.length - 1];
    if (!trial) return null;

    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 340;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(
      `Grafik Perbandingan Rasio Fenotipe (Data Simulasi) — ${trial.organismName} (${trial.parent1} x ${trial.parent2}, N=${trial.sampleSize})`,
      24,
      30
    );

    const labels = trial.theoreticalPhenotypes.map((p) => p.label);
    const theoVals = trial.theoreticalPhenotypes.map((p) => p.percentage);
    const simVals = labels.map((lbl) => {
      const found = trial.simulatedPhenotypes.find((s) => s.label === lbl);
      return found ? found.percentage : 0;
    });

    const chartLeft = 65;
    const chartTop = 64;
    const chartWidth = 660;
    const chartHeight = 200;

    // Grid horizontal 0-100%
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748B';
    ctx.font = '12px monospace';
    for (let pct = 0; pct <= 100; pct += 25) {
      const y = chartTop + chartHeight - (pct / 100) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(chartLeft, y);
      ctx.lineTo(chartLeft + chartWidth, y);
      ctx.stroke();
      ctx.fillText(`${pct}%`, 20, y + 4);
    }

    const groupWidth = chartWidth / labels.length;
    const barWidth = Math.min(48, groupWidth * 0.28);

    labels.forEach((lbl, idx) => {
      const centerX = chartLeft + idx * groupWidth + groupWidth / 2;

      // Teoretis bar
      const hTheo = (theoVals[idx] / 100) * chartHeight;
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(centerX - barWidth - 6, chartTop + chartHeight - hTheo, barWidth, hTheo);
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(
        `${theoVals[idx].toFixed(0)}%`,
        centerX - barWidth - 4,
        chartTop + chartHeight - hTheo - 6
      );

      // Simulasi bar
      const hSim = (simVals[idx] / 100) * chartHeight;
      ctx.fillStyle = '#059669';
      ctx.fillRect(centerX + 6, chartTop + chartHeight - hSim, barWidth, hSim);
      ctx.fillStyle = '#0F172A';
      ctx.fillText(
        `${simVals[idx].toFixed(1)}%`,
        centerX + 6,
        chartTop + chartHeight - hSim - 6
      );

      // Label kategori
      ctx.fillStyle = '#334155';
      ctx.font = '12px sans-serif';
      const shortLbl = lbl.length > 26 ? lbl.slice(0, 24) + '...' : lbl;
      ctx.textAlign = 'center';
      ctx.fillText(shortLbl, centerX, chartTop + chartHeight + 22);
      ctx.textAlign = 'left';
    });

    // Legend
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(chartLeft, 306, 14, 14);
    ctx.fillStyle = '#334155';
    ctx.font = '12px sans-serif';
    ctx.fillText('Peluang Teoretis Tabel Punnett (%)', chartLeft + 22, 318);

    ctx.fillStyle = '#059669';
    ctx.fillRect(chartLeft + 280, 306, 14, 14);
    ctx.fillStyle = '#334155';
    ctx.fillText('Hasil Data Simulasi (%)', chartLeft + 302, 318);

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export function exportWorksheetPdf(state: AppState, chartCanvas?: HTMLCanvasElement | null) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const maxTextWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, maxTextWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(2, 132, 199);
    doc.text(title, margin + 3, y + 5.6);
    y += 11;
    doc.setTextColor(15, 23, 42);
  };

  const addLabeledAnswer = (label: string, value: string) => {
    const cleanVal = value?.trim() || '-';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const labelLines = doc.splitTextToSize(label, maxTextWidth);
    ensureSpace(labelLines.length * 4.5 + 8);
    doc.text(labelLines, margin, y);
    y += labelLines.length * 4.5 + 1;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const valLines = doc.splitTextToSize(cleanVal, maxTextWidth - 4);
    for (const line of valLines) {
      ensureSpace(5);
      doc.text(line, margin + 2, y);
      y += 4.6;
    }
    y += 2.5;
  };

  // Header Dokumen
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`LKPD LAB MAYA: ${TEACHER_CONFIG.topic.toUpperCase()}`, margin, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `${TEACHER_CONFIG.schoolName} | ${TEACHER_CONFIG.subject} | ${TEACHER_CONFIG.gradePhase}`,
    margin,
    18.5
  );
  y = 33;
  doc.setTextColor(15, 23, 42);

  // Identitas Siswa
  addSectionTitle('0. IDENTITAS SISWA & TUJUAN PEMBELAJARAN');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2.5 },
    body: [
      ['Nama Lengkap', state.student.name || '-', 'Kelas', state.student.className || '-'],
      [
        'Nomor Absen',
        state.student.absentNumber || '-',
        'Tanggal Cetak',
        new Date().toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        }),
      ],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Tujuan Pembelajaran:', margin, y);
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  TEACHER_CONFIG.learningObjectives.forEach((obj, idx) => {
    const lines = doc.splitTextToSize(`${idx + 1}. ${obj}`, maxTextWidth - 2);
    ensureSpace(lines.length * 4.5);
    doc.text(lines, margin + 2, y);
    y += lines.length * 4.5 + 1;
  });
  y += 3;

  // Misi 1
  addSectionTitle('1. MISI 1 — TEMUKAN MASALAH');
  addLabeledAnswer('Pertanyaan Ilmiah Siswa:', state.mission1.question);
  addLabeledAnswer('Dugaan Awal (Hipotesis):', state.mission1.hypothesis);

  // Misi 2
  addSectionTitle('2. MISI 2 — PELAJARI KONSEP');
  const matchedCorrect = TEACHER_CONFIG.conceptMatchPairs.filter(
    (p) => state.mission2.matchedPairs[p.id] === p.id
  ).length;
  const miniQuizCorrect = TEACHER_CONFIG.conceptMiniQuiz.filter(
    (q) => state.mission2.quizAnswers[q.id] === q.correctIndex
  ).length;
  addLabeledAnswer(
    'Ringkasan Aktivitas Konsep:',
    `Menjodohkan Istilah Genetika: ${matchedCorrect}/${TEACHER_CONFIG.conceptMatchPairs.length} tepat | Mini-Kuis Konsep: ${miniQuizCorrect}/${TEACHER_CONFIG.conceptMiniQuiz.length} benar.`
  );

  // Misi 3 (Tabel Data Lab Maya - Berlabel Data Simulasi)
  addSectionTitle('3. MISI 3 — LAB MAYA TABEL PUNNETT (DATA SIMULASI)');
  addLabeledAnswer('Variabel Bebas:', state.mission3.independentVar);
  addLabeledAnswer('Variabel Terikat:', state.mission3.dependentVar);
  addLabeledAnswer('Variabel Kontrol:', state.mission3.controlVar);
  addLabeledAnswer('Catatan Pengamatan:', state.mission3.observationNote);

  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Tabel Rekaman Eksperimen (Data Simulasi — Model Hukum Mendel I):', margin, y);
  y += 3;

  const trialRows = state.mission3.trials.map((t, idx) => {
    const genoSummary = Object.entries(t.simulatedGenotypes)
      .map(([k, v]) => `${k}:${v}`)
      .join(', ');
    const phenoSummary = t.simulatedPhenotypes
      .map((p) => `${p.label.split(' (')[0]} (${p.count} | ${p.percentage}%)`)
      .join('; ');
    return [
      String(idx + 1),
      `${t.organismName}\n(${t.traitName})`,
      `${t.parent1} x ${t.parent2}`,
      `${t.sampleSize} individu`,
      genoSummary,
      phenoSummary,
    ];
  });

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['No', 'Organisme & Sifat', 'Persilangan', 'Sampel', 'Genotipe Simulasi', 'Fenotipe Simulasi']],
    body: trialRows.length > 0 ? trialRows : [['-', 'Belum ada percobaan', '-', '-', '-', '-']],
    styles: { fontSize: 8, cellPadding: 2, overflow: 'linebreak' },
    headStyles: { fillColor: [2, 132, 199], textColor: 255 },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // Misi 4
  addSectionTitle('4. MISI 4 — OLAH DATA & GRAFIK (DATA SIMULASI)');
  const chartDataUrl =
    chartCanvas && chartCanvas.width > 0
      ? chartCanvas.toDataURL('image/png')
      : renderSummaryChartDataUrl(state);

  if (chartDataUrl) {
    ensureSpace(68);
    doc.addImage(chartDataUrl, 'PNG', margin, y, maxTextWidth, 62);
    y += 65;
  }
  addLabeledAnswer('Interpretasi Pola Rasio Genotipe & Fenotipe:', state.mission4.patternInterpretation);
  addLabeledAnswer('Penjelasan Pengaruh Ukuran Sampel (N):', state.mission4.sampleSizeExplanation);

  // Misi 5
  addSectionTitle('5. MISI 5 — RANCANG SOLUSI PEMULIAAN & KEBERAGAMAN');
  const chosenStrat = TEACHER_CONFIG.engineeringStrategies.find(
    (s) => s.id === state.mission5.chosenStrategyId
  );
  addLabeledAnswer('Strategi Persilangan Pilihan:', chosenStrat ? chosenStrat.label : '-');
  addLabeledAnswer('Rancangan Langkah Pemuliaan:', state.mission5.engineeringPlan);
  addLabeledAnswer('Alasan Ilmiah Berdasar Tabel Punnett:', state.mission5.scientificReason);
  addLabeledAnswer('Prediksi Rasio Hasil:', state.mission5.predictedRatio);
  addLabeledAnswer('Kaitan dengan Variasi Sifat Manusia:', state.mission5.humanDiversityNote);

  // Misi 6
  addSectionTitle('6. MISI 6 — KESIMPULAN & REFLEKSI SIKAP');
  addLabeledAnswer('Kesimpulan Terhadap Dugaan Awal:', state.mission6.hypothesisComparison);
  addLabeledAnswer('Penerapan dalam Kehidupan Sehari-hari:', state.mission6.dailyApplication);
  addLabeledAnswer(
    'Komitmen Menghargai Keberagaman & Anti-Diskriminasi Genetik:',
    state.mission6.antiDiscriminationCommitment
  );

  // Misi 7 & Rekap
  addSectionTitle('7. EVALUASI, SKOR & PENCAPAIAN LENCANA');
  const evalResult = computeEvaluationScore(state);
  const earnedBadges = TEACHER_CONFIG.badges
    .filter((b) => state.gamification.badges.includes(b.id))
    .map((b) => b.title);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2.5 },
    body: [
      ['Skor Evaluasi Akhir', `${evalResult.scorePercent} / 100 (${evalResult.correct} dari ${evalResult.total} soal benar)`],
      ['Total Poin Aktivitas', `${state.gamification.points} Poin`],
      ['Level Ilmuwan', getScientistLevel(state.gamification.points)],
      ['Lencana Terkumpul', earnedBadges.length > 0 ? earnedBadges.join(', ') : '-'],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

  ensureSpace(16);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  const noteLines = doc.splitTextToSize(
    'Catatan Asumsi Simulasi: Seluruh data percobaan pada Lab Maya merupakan data simulasi berbasis model monohibrid Hukum Mendel I (1 lokus, 2 alel, segregasi bebas acak, tanpa mutasi dan tanpa pengaruh variasi lingkungan).',
    maxTextWidth
  );
  doc.text(noteLines, margin, y);

  const safeName = (state.student.name || 'Siswa')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');
  doc.save(`LKPD_PewarisanSifat_${safeName}.pdf`);
}

import React from 'react';
import { X } from 'lucide-react';
import { TEACHER_CONFIG } from '../config/teacherConfig';

interface ScienceReferenceModalProps {
  open: boolean;
  onClose: () => void;
}

export const ScienceReferenceModal: React.FC<ScienceReferenceModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  const f = TEACHER_CONFIG.pedagogicalFoundation;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="science-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="science-modal-title" className="text-lg font-display font-bold text-slate-900">
              Peta Konsep, Model Ilmiah & Sumber Rujukan
            </h2>
            <p className="text-xs text-slate-500">
              {TEACHER_CONFIG.schoolName} · {TEACHER_CONFIG.subject} · {TEACHER_CONFIG.gradePhase}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela rujukan sains"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700">
          <section>
            <h3 className="font-display font-semibold text-slate-900 text-base mb-2">
              1. Peta Konsep Inti Pewarisan Sifat
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              {f.conceptMap.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="font-display font-semibold text-slate-900 text-base mb-2">
              2. Miskonsepsi Umum yang Diluruskan
            </h3>
            <div className="space-y-3">
              {f.commonMisconceptions.map((m, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="font-semibold text-rose-700">Anggapan Keliru: {m.myth}</p>
                  <p className="mt-1 text-slate-700">
                    <span className="font-semibold text-emerald-700">Fakta Ilmiah: </span>
                    {m.correction}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="font-display font-semibold text-slate-900 text-base mb-2">
              3. Model Matematis & Asumsi Lab Maya
            </h3>
            <p className="text-slate-600 mb-2">{f.scientificModel.name}</p>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs space-y-1.5 text-slate-800">
              {f.scientificModel.equations.map((eq, idx) => (
                <div key={idx}>{eq}</div>
              ))}
            </div>
            <p className="mt-3 font-medium text-slate-900">Asumsi & Keterbatasan Simulasi:</p>
            <ul className="list-disc pl-5 mt-1 space-y-1">
              {f.scientificModel.assumptions.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="font-display font-semibold text-slate-900 text-base mb-2">
              4. Fakta Sains / Sumber Rujukan
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
              {f.references.map((ref, idx) => (
                <li key={idx}>{ref}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="px-6 py-3 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

interface TeacherGuideModalProps {
  open: boolean;
  onClose: () => void;
  onDownloadStandaloneHtml: () => void;
}

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({
  open,
  onClose,
  onDownloadStandaloneHtml,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="teacher-modal-title" className="text-lg font-display font-bold text-slate-900">
              Panduan Singkat Guru IPA — {TEACHER_CONFIG.schoolName}
            </h2>
            <p className="text-xs text-slate-500">
              Alokasi {TEACHER_CONFIG.duration} · Berbasis Inkuiri & STEM
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan guru"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-700">
          <div>
            <h3 className="font-display font-semibold text-slate-900 mb-1.5">
              1. Mengganti Konten & Parameter Simulasi
            </h3>
            <p className="leading-relaxed">
              Unduh berkas <strong>1 File HTML Mandiri (.html)</strong>, lalu buka dengan Notepad atau VS Code. Di bagian paling atas tag{' '}
              <code className="px-1.5 py-0.5 bg-slate-100 rounded text-xs">&lt;script&gt;</code> terdapat objek{' '}
              <code className="px-1.5 py-0.5 bg-slate-100 rounded text-xs">TEACHER_CONFIG</code> yang memuat nama sekolah, daftar organisme lokal, rentang sampel (<code className="text-xs">minSample</code>/<code className="text-xs">maxSample</code>), dan bank soal kuis. Guru cukup mengubah teks di objek tersebut lalu menyimpan ulang file.
            </p>
          </div>

          <div>
            <h3 className="font-display font-semibold text-slate-900 mb-1.5">
              2. Menjalankan & Membagikan ke Siswa
            </h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Mode Luring / HP Siswa:</strong> Kirimkan satu file <code className="text-xs">.html</code> hasil unduhan melalui WhatsApp Grup kelas, Google Classroom, atau salin via flashdisk. Siswa cukup mengetuk file tersebut untuk membukanya di browser HP (Chrome/Safari) tanpa perlu server atau instalasi aplikasi.
              </li>
              <li>
                <strong>Penyimpanan Otomatis:</strong> Seluruh jawaban tersimpan otomatis di memori peramban siswa (<code className="text-xs">localStorage</code>).
              </li>
              <li>
                <strong>Pengumpulan Tugas:</strong> Di Tahap 8, siswa mengunduh file PDF bernama <code className="text-xs">LKPD_PewarisanSifat_[NamaSiswa].pdf</code> yang sudah berisi identitas, seluruh jawaban, tabel data simulasi, grafik batang, serta skor evaluasi.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-slate-900 mb-1.5">
              3. Pembagian Waktu 3 JP (± 120 Menit)
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>0–20 menit: Tahap 0–2 (Identitas, Fenomena Jember, Konsep Inti & Mini-Kuis).</li>
              <li>20–65 menit: Tahap 3–4 (Eksperimen Lab Maya minimal 3 percobaan & Olah Data).</li>
              <li>65–95 menit: Tahap 5–6 (Rekayasa Bibit Unggul & Refleksi Anti-Diskriminasi).</li>
              <li>95–120 menit: Tahap 7–8 (Evaluasi, Diskusi Kelas, dan Unduh Laporan PDF).</li>
            </ul>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onDownloadStandaloneHtml}
            className="px-4 py-2 text-sm font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer"
          >
            Unduh 1 File HTML Mandiri (.html)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium bg-slate-100 text-slate-800 rounded-lg hover:bg-slate-200 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

interface ConfirmResetModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmResetModal: React.FC<ConfirmResetModalProps> = ({
  open,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4">
        <h2 id="reset-modal-title" className="text-lg font-display font-bold text-slate-900">
          Mulai Ulang LKPD?
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Seluruh jawaban, rekaman percobaan Lab Maya, skor, dan lencana yang tersimpan di perangkat ini akan dihapus. Pastikan kamu sudah mengunduh PDF laporanmu bila diperlukan.
        </p>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium bg-slate-100 text-slate-800 rounded-lg hover:bg-slate-200 cursor-pointer min-h-[40px]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium bg-rose-600 text-white rounded-lg hover:bg-rose-700 cursor-pointer min-h-[40px]"
          >
            Ya, Hapus & Mulai Ulang
          </button>
        </div>
      </div>
    </div>
  );
};

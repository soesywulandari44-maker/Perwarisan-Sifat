import React from 'react';
import { TEACHER_CONFIG } from '../config/teacherConfig';
import { MissionId } from '../types/learning';

interface MascotDrNalaProps {
  mission: MissionId;
  customMessage?: string;
}

const MISSION_TIPS: Record<MissionId, string> = {
  0: 'Selamat datang di Lab Genetika Jember! Isi identitasmu dulu ya, lalu mari kita ungkap rahasia pewarisan sifat dari edamame Jember hingga keberagaman sifat manusia.',
  1: 'Amati fenomena pertanian Jember dan ciri fisik keluarga dengan teliti. Jangan takut menuliskan dugaan awal—dalam sains, hipotesis adalah langkah awal penemuan!',
  2: 'Pahami perbedaan Genotipe (kode huruf alel) dan Fenotipe (ciri yang tampak). Gunakan tombol Petunjuk bila kamu butuh bantuan pada mini-kuis!',
  3: 'Sekarang saatnya bereksperimen di Lab Maya! Atur kombinasi alel induk, lengkapi Tabel Punnett, amati simulasi individu, lalu rekam minimal 3 percobaan berbeda.',
  4: 'Perhatikan grafik batang antara Peluang Teoretis dan Data Simulasi. Coba ubah ukuran sampel di Misi 3 jika ingin melihat mengapa sampel kecil bisa bergeser dari 3:1!',
  5: 'Bayangkan kamu adalah ahli pemuliaan tanaman muda di Jember! Pilih strategi persilangan paling tepat agar petani memperoleh 100% bibit unggul polong hijau.',
  6: 'Bandingkan temuan labmu dengan dugaan awal di Misi 1. Ingat, istilah dominan dalam genetika tidak berarti lebih unggul dalam kehidupan sosial manusia!',
  7: 'Baca setiap studi kasus persilangan dengan cermat. Kamu bisa menggambar Tabel Punnett di kertas coretan atau membayangkan 4 kotaknya sebelum memilih jawaban.',
  8: 'Luar biasa! Seluruh misi petualangan STEM telah tuntas. Periksa rekap LKPD-mu dan unduh laporan PDF untuk dikumpulkan ke Bapak/Ibu Guru.',
};

export const MascotDrNala: React.FC<MascotDrNalaProps> = ({ mission, customMessage }) => {
  const message = customMessage || MISSION_TIPS[mission];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
      {/* Custom Futuristic Scientist Mascot SVG (Inline, Zero External Images) */}
      <div className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 80 80"
          className="w-14 h-14 sm:w-16 sm:h-16"
          aria-hidden="true"
        >
          {/* Jas Lab Putih & Kerah Biru */}
          <path d="M18 76 C18 58 26 52 40 52 C54 52 62 58 62 76 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.2" />
          <path d="M32 52 L40 66 L48 52" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
          {/* Leher */}
          <rect x="35" y="45" width="10" height="9" rx="3" fill="#FDE68A" />
          {/* Kepala */}
          <circle cx="40" cy="31" r="16" fill="#FEF3C7" stroke="#0F172A" strokeWidth="1.8" />
          {/* Rambut */}
          <path d="M24 29 C24 16 32 12 40 12 C49 12 56 17 56 29 C52 22 46 20 40 20 C33 20 27 23 24 29 Z" fill="#0F172A" />
          {/* Kacamata Futuristik */}
          <rect x="27" y="26" width="11" height="8" rx="2.5" fill="#E0F2FE" fillOpacity="0.65" stroke="#0284C7" strokeWidth="2" />
          <rect x="42" y="26" width="11" height="8" rx="2.5" fill="#E0F2FE" fillOpacity="0.65" stroke="#0284C7" strokeWidth="2" />
          <line x1="38" y1="30" x2="42" y2="30" stroke="#0284C7" strokeWidth="2" />
          {/* Mata & Senyum */}
          <circle cx="32.5" cy="30" r="1.6" fill="#0F172A" />
          <circle cx="47.5" cy="30" r="1.6" fill="#0F172A" />
          <path d="M35 38 Q40 42 45 38" fill="none" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          {/* Heliks DNA Mini di Saku Lab */}
          <path d="M50 61 Q54 64 50 67 Q46 70 50 73" fill="none" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M54 61 Q50 64 54 67 Q58 70 54 73" fill="none" stroke="#0284C7" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
          <span className="font-semibold text-sky-700">{TEACHER_CONFIG.mascotName}</span>
          <span aria-hidden="true">·</span>
          <span>{TEACHER_CONFIG.mascotRole}</span>
        </div>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{message}</p>
      </div>
    </div>
  );
};

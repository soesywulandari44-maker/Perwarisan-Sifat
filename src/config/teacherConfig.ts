import { BadgeInfo, ConceptMatchPair, OrganismSpec, QuizQuestion } from '../types/learning';

/**
 * ============================================================================
 * KONFIGURASI UTAMA GURU (TEACHER_CONFIG)
 * Guru dapat mengubah identitas sekolah, materi, organisme lokal, soal kuis,
 * dan parameter simulasi di objek ini tanpa menyentuh logika aplikasi.
 * ============================================================================
 */
export const TEACHER_CONFIG = {
  appTitle: 'Lab Genetika Jember',
  topic: 'Pewarisan Sifat — Persilangan Monohibrid & Tabel Punnett',
  schoolName: 'SMP Negeri 10 Jember',
  subject: 'Ilmu Pengetahuan Alam (IPA)',
  gradePhase: 'Kelas 9 / Fase D',
  duration: '3 JP (± 120 menit)',
  mascotName: 'Dr. Nala',
  mascotRole: 'Peneliti Genetika · Pusat Riset Agrobioteknologi Jember',
  learningObjectives: [
    'Menganalisis pewarisan sifat sederhana berdasarkan persilangan monohibrid menggunakan diagram atau tabel Punnett.',
    'Mengidentifikasi variasi sifat pada manusia, hewan, dan tumbuhan sebagai hasil pewarisan sifat.',
    'Menerapkan pemahaman tentang pewarisan sifat dalam kehidupan sehari-hari (pemilihan bibit unggul, pemuliaan tanaman, peternakan, dan memahami variasi karakteristik dalam keluarga).',
    'Menunjukkan sikap menghargai keberagaman sifat fisik manusia serta tidak melakukan diskriminasi berdasarkan karakteristik genetik.',
  ],

  // Langkah 0: Peta Konsep, Miskonsepsi, Model Ilmiah, dan Sumber Rujukan
  pedagogicalFoundation: {
    conceptMap: [
      'Materi Genetik (DNA & Kromosom) menyimpan unit pewarisan sifat berupa Gen.',
      'Setiap gen memiliki variasi bentuk alternatif yang disebut Alel (misalnya H dominan dan h resesif).',
      'Kombinasi alel membentuk Genotipe: Homozigot Dominan (HH), Heterozigot (Hh), dan Homozigot Resesif (hh).',
      'Hukum Mendel I (Segregasi): saat pembentukan sel kelamin (gamet), pasangan alel berpisah secara acak sehingga tiap gamet menerima satu alel.',
      'Tabel Punnett (2×2) memetakan seluruh kombinasi gamet induk untuk menghitung peluang genotipe dan fenotipe (sifat yang tampak) pada keturunan F1/F2.',
      'Penerapan nyata: pemuliaan komoditas lokal Jember (edamame, kopi, kakao, ternak) serta menghargai keberagaman variasi sifat manusia.',
    ],
    commonMisconceptions: [
      {
        myth: 'Alel dominan selalu lebih sering muncul di populasi dan sifatnya selalu lebih baik.',
        correction:
          'Dominan hanya berarti alel tersebut menutupi ekspresi alel resesif pada individu heterozigot (Aa), bukan berarti lebih unggul atau selalu paling banyak di alam.',
      },
      {
        myth: 'Jika rasio Tabel Punnett adalah 3 : 1, maka dari 4 anak pasti tepat 3 dominan dan 1 resesif.',
        correction:
          'Rasio 3 : 1 adalah peluang teoretis (75% vs 25%). Pada jumlah sampel kecil, hasil nyata dapat bergeser karena peluang acak tiap fertilisasi bersifat independen.',
      },
      {
        myth: 'Sifat anak hanya diwarisi dari salah satu orang tua saja (misalnya hanya ayah atau hanya ibu).',
        correction:
          'Setiap keturunan menerima satu alel dari induk jantan/ayah dan satu alel dari induk betina/ibu secara seimbang.',
      },
    ],
    scientificModel: {
      name: 'Model Segregasi Mendel I & Simulasi Stokastik Multinomial',
      equations: [
        'Gamet Induk 1: G1 = {a1, a2} dengan P(a1) = 0,5 dan P(a2) = 0,5',
        'Gamet Induk 2: G2 = {b1, b2} dengan P(b1) = 0,5 dan P(b2) = 0,5',
        'Setiap sel Tabel Punnett memiliki peluang teoretis P(kotak) = 0,5 × 0,5 = 0,25 (25%)',
        'Frekuensi Harapan Keturunan: E(genotipe) = N × P(genotipe)',
      ],
      assumptions: [
        'Sifat yang diamati disederhanakan sebagai pewarisan monogenik (dikendalikan 1 lokus gen dengan 2 alel).',
        'Segregasi alel saat pembentukan gamet berlangsung acak sempurna tanpa pautan gen (linkage) dan tanpa mutasi baru.',
        'Faktor lingkungan (tanah, suhu, nutrisi) diasumsikan seragam sehingga tidak mengubah ekspresi fenotipe.',
        'Semua individu keturunan memiliki peluang hidup (viabilitas) yang sama.',
      ],
      sampleRange: { min: 4, max: 200, default: 40, unit: 'individu' },
    },
    references: [
      'Buku Ilmu Pengetahuan Alam SMP/MTs Kelas IX Kurikulum Merdeka, Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi RI.',
      'Prinsip Dasar Genetika Klasik: Hukum Segregasi Gregor Mendel (Persilangan Monohibrid & Diagram Punnett).',
      'Sumber kontekstual pertanian daerah: Karakteristik agronomi edamame, kopi robusta, dan kakao sebagai komoditas perkebunan Kabupaten Jember.',
    ],
  },

  // Daftar Organisme Lokal Jember, Hewan, & Manusia untuk Lab Maya
  organisms: [
    {
      id: 'edamame_jember',
      category: 'Tumbuhan Lokal Jember',
      name: 'Edamame Jember',
      traitName: 'Warna Polong Segar',
      dominantSymbol: 'H',
      recessiveSymbol: 'h',
      dominantPhenotype: 'Polong Hijau Cerah (Unggul Ekspor)',
      recessivePhenotype: 'Polong Kuning Pucat',
      intermediatePhenotype: 'Polong Hijau Kekuningan (Intermediet)',
      dominantColor: '#059669',
      recessiveColor: '#D97706',
      intermediateColor: '#65A30D',
      localContext:
        'Jember dikenal sebagai sentra edamame unggulan ekspor. Warna polong hijau cerah menjadi indikator kualitas panen yang diminati pasar.',
      scientificNote:
        'Model edukatif monohibrid: alel H menentukan pembentukan klorofil polong hijau cerah secara penuh terhadap alel h.',
    },
    {
      id: 'kopi_jember',
      category: 'Tumbuhan Lokal Jember',
      name: 'Kopi Robusta Jember',
      traitName: 'Ketahanan Terhadap Karat Daun',
      dominantSymbol: 'T',
      recessiveSymbol: 't',
      dominantPhenotype: 'Daun Tahan Jamur Karat',
      recessivePhenotype: 'Daun Rentan Jamur Karat',
      intermediatePhenotype: 'Toleransi Sedang (Intermediet)',
      dominantColor: '#0284C7',
      recessiveColor: '#DC2626',
      intermediateColor: '#7C3AED',
      localContext:
        'Perkebunan kopi di lereng Argopuro & Gumitir Jember membutuhkan bibit yang tahan penyakit karat daun agar hasil panen stabil.',
      scientificNote:
        'Penyederhanaan model 1-gen: alel dominan T mengkode protein pertahanan tanaman terhadap infeksi jamur karat daun.',
    },
    {
      id: 'kakao_jember',
      category: 'Tumbuhan Lokal Jember',
      name: 'Kakao Jember',
      traitName: 'Warna Kulit Buah Muda',
      dominantSymbol: 'M',
      recessiveSymbol: 'm',
      dominantPhenotype: 'Kulit Buah Merah Keunguan',
      recessivePhenotype: 'Kulit Buah Hijau Muda',
      intermediatePhenotype: 'Kulit Buah Hijau Kemerahan (Intermediet)',
      dominantColor: '#BE123C',
      recessiveColor: '#16A34A',
      intermediateColor: '#D97706',
      localContext:
        'Pusat penelitian kopi dan kakao di Jember mengidentifikasi kultivar kakao salah satunya dari karakter warna kulit buahnya.',
      scientificNote:
        'Alel dominan M memicu akumulasi pigmen antosianin pada kulit buah kakao.',
    },
    {
      id: 'ayam_jember',
      category: 'Hewan Lokal',
      name: 'Ayam Kampung Peternakan',
      traitName: 'Warna Bulu',
      dominantSymbol: 'B',
      recessiveSymbol: 'b',
      dominantPhenotype: 'Bulu Hitam Pekat',
      recessivePhenotype: 'Bulu Putih Bersih',
      intermediatePhenotype: 'Bulu Abu-Abu Kebiruan (Intermediet)',
      dominantColor: '#1E293B',
      recessiveColor: '#94A3B8',
      intermediateColor: '#475569',
      localContext:
        'Peternak di pedesaan Jember mengamati variasi warna bulu anak ayam yang menetas dari induk berwarna sama maupun berbeda.',
      scientificNote:
        'Pada ayam tertentu (misal model Andalusian), persilangan bulu hitam dan putih dapat menunjukkan dominansi tidak penuh menjadi bulu abu-abu.',
    },
    {
      id: 'manusia_lesung',
      category: 'Manusia',
      name: 'Variasi Sifat Manusia',
      traitName: 'Lesung Pipi saat Tersenyum',
      dominantSymbol: 'L',
      recessiveSymbol: 'l',
      dominantPhenotype: 'Memiliki Lesung Pipi',
      recessivePhenotype: 'Tanpa Lesung Pipi',
      intermediatePhenotype: 'Lesung Pipi Samar (Model Perbandingan)',
      dominantColor: '#0891B2',
      recessiveColor: '#64748B',
      intermediateColor: '#0E7490',
      localContext:
        'Di dalam satu keluarga atau kelas 9 SMPN 10 Jember, teman sekelas memiliki variasi lesung pipi, cuping telinga, dan bentuk rambut yang beragam.',
      scientificNote:
        'Kedua fenotipe (berlesung pipi maupun tidak) adalah variasi genetik alami manusia yang setara dan wajib saling dihargai.',
    },
  ] as OrganismSpec[],

  // Materi Misi 2
  conceptCards: [
    {
      id: 'gen_alel',
      title: '1. Gen, Alel, dan Kromosom',
      summary: 'Unit dasar penyimpan instruksi sifat yang diwariskan dari orang tua ke anak.',
      points: [
        'Gen adalah segmen DNA pada kromosom yang menentukan suatu sifat (misalnya warna polong edamame).',
        'Alel adalah pasangan bentuk alternatif dari suatu gen. Satu alel berasal dari induk betina dan satu dari induk jantan.',
        'Penulisan alel menggunakan huruf yang sama: huruf kapital (H) untuk alel dominan, huruf kecil (h) untuk alel resesif.',
      ],
    },
    {
      id: 'dominan_resesif',
      title: '2. Dominan, Resesif & Intermediet',
      summary: 'Bagaimana alel yang berpasangan menentukan sifat yang tampak (fenotipe).',
      points: [
        'Dominan penuh (H): alel ini menutupi ekspresi alel pasangannya pada individu heterozigot (Hh), sehingga fenotipe Hh sama dengan HH.',
        'Resesif (h): sifat ini hanya tampak jika kedua alelnya resesif (homozigot resesif, hh).',
        'Dominansi tidak penuh (Intermediet): pada beberapa sifat hewan/tanaman, individu heterozigot memunculkan sifat campuran di antara kedua induknya.',
      ],
    },
    {
      id: 'genotipe_fenotipe',
      title: '3. Genotipe vs Fenotipe',
      summary: 'Membedakan kode genetik di dalam sel dengan ciri fisik yang terlihat.',
      points: [
        'Genotipe adalah susunan pasangan alel yang tidak tampak langsung, ditulis dengan simbol huruf: HH (homozigot dominan), Hh (heterozigot), hh (homozigot resesif).',
        'Fenotipe adalah sifat yang tampak atau dapat diamati langsung, misalnya "Polong Hijau Cerah" atau "Polong Kuning Pucat".',
        'Dua individu dengan genotipe berbeda (HH dan Hh) dapat memiliki fenotipe yang sama pada dominansi penuh!',
      ],
    },
    {
      id: 'punnett_mendel',
      title: '4. Hukum Mendel I & Tabel Punnett',
      summary: 'Cara memprediksi peluang keturunan secara sistematis menggunakan kotak 2×2.',
      points: [
        'Hukum Segregasi (Mendel I): saat pembentukan sel kelamin (gamet), sepasang alel (misalnya Hh) berpisah sehingga tiap gamet hanya membawa satu alel (50% H, 50% h).',
        'Tabel Punnett menempatkan gamet Induk 1 di sisi atas (kolom) dan gamet Induk 2 di sisi kiri (baris).',
        'Setiap kotak pertemuan memiliki peluang 1/4 atau 25%. Hasil rasio adalah PELUANG statistik, bukan jaminan angka pasti pada jumlah anak yang sedikit.',
      ],
    },
  ],

  conceptMatchPairs: [
    {
      id: 'm1',
      term: 'Genotipe Heterozigot (Hh)',
      definition: 'Pasangan alel yang terdiri atas satu alel dominan dan satu alel resesif.',
    },
    {
      id: 'm2',
      term: 'Fenotipe',
      definition: 'Sifat fisik yang tampak dan dapat diamati langsung dari suatu organisme.',
    },
    {
      id: 'm3',
      term: 'Alel Resesif (h)',
      definition: 'Alel yang sifatnya hanya muncul apabila berpasangan sesama resesif (hh).',
    },
    {
      id: 'm4',
      term: 'Hukum Mendel I (Segregasi)',
      definition: 'Pemisahan pasangan alel secara bebas saat pembentukan gamet.',
    },
  ] as ConceptMatchPair[],

  conceptMiniQuiz: [
    {
      id: 'mq1',
      question:
        'Pada Edamame Jember, alel H (polong hijau) dominan penuh terhadap h (polong kuning). Jika tanaman bergenotipe Hh disilangkan dengan sesamanya (Hh), gamet apa saja yang dihasilkan oleh masing-masing induk?',
      options: [
        'Hanya gamet H saja',
        'Gamet H dan gamet h dengan peluang masing-masing 50%',
        'Gamet Hh dan hh',
        'Hanya gamet h karena lebih ringan',
      ],
      correctIndex: 1,
      explanation:
        'Sesuai Hukum Mendel I (Segregasi), pasangan alel Hh berpisah saat meiosis sehingga setengah gamet membawa H (50%) dan setengahnya membawa h (50%).',
      hint1: 'Ingat bahwa sel kelamin (gamet) hanya membawa SATU huruf alel dari pasangan induknya.',
      hint2: 'Karena induknya memiliki huruf H dan h, maka gametnya terpisah menjadi dua jenis huruf tunggal.',
    },
    {
      id: 'mq2',
      question:
        'Mengapa dua orang tua yang sama-sama memiliki lesung pipi (bergenotipe heterozigot Ll) dapat memiliki anak tanpa lesung pipi (ll)?',
      options: [
        'Karena anak tidak menerima gen dari orang tuanya',
        'Karena alel l dari ayah dan alel l dari ibu bertemu membentuk pasangan ll (peluang 25%)',
        'Karena sifat dominan selalu hilang di generasi kedua',
        'Karena makanan mengubah huruf alel L menjadi l',
      ],
      correctIndex: 1,
      explanation:
        'Pada persilangan Ll × Ll, terdapat 1 dari 4 kotak Tabel Punnett (25%) yang mempertemukan gamet l dari ayah dan l dari ibu menjadi genotipe resesif ll.',
      hint1: 'Coba bayangkan Tabel Punnett antara Ll dan Ll. Kedua orang tua masih menyimpan alel resesif l.',
      hint2: 'Pertemuan alel resesif l + l akan memunculkan sifat tanpa lesung pipi sebesar 1/4 bagian.',
    },
  ] as QuizQuestion[],

  // Opsi Strategi Rekayasa Pemuliaan Misi 5
  engineeringStrategies: [
    {
      id: 'strat_hh_hh',
      label: 'Persilangan Galur Murni Dominan (HH × HH)',
      summary: 'Menyilangkan induk Edamame berpolong hijau homozigot (HH) dengan sesamanya (HH).',
      predictedGreenPercent: 100,
    },
    {
      id: 'strat_hh_Hh',
      label: 'Persilangan Homozigot Dominan × Heterozigot (HH × Hh)',
      summary: 'Menyilangkan induk polong hijau murni (HH) dengan induk pembawa sifat kuning (Hh).',
      predictedGreenPercent: 100,
    },
    {
      id: 'strat_Hh_Hh',
      label: 'Persilangan Sesama Heterozigot (Hh × Hh)',
      summary: 'Menyilangkan dua tanaman polong hijau heterozigot (Hh × Hh).',
      predictedGreenPercent: 75,
    },
    {
      id: 'strat_Hh_hh',
      label: 'Persilangan Uji Silang (Hh × hh)',
      summary: 'Menyilangkan induk hijau heterozigot (Hh) dengan induk kuning (hh).',
      predictedGreenPercent: 50,
    },
  ],

  // 5 Soal Evaluasi Akhir (Misi 7)
  evaluationQuestions: [
    {
      id: 'ev1',
      question:
        'Seorang petani di Jember menyilangkan tanaman Kopi Robusta tahan karat daun heterozigot (Tt) dengan tanaman rentan karat daun (tt). Berapakah peluang munculnya bibit kopi yang TAHAN karat daun?',
      options: ['25%', '50%', '75%', '100%'],
      correctIndex: 1,
      explanation:
        'Persilangan Tt × tt menghasilkan gamet {T, t} dan {t, t}. Tabel Punnett menghasilkan 2 kotak Tt (tahan) dan 2 kotak tt (rentan), sehingga peluangnya adalah 2/4 = 50%.',
      hint1: 'Tulis gamet induk pertama (T dan t) dan induk kedua (hanya t).',
      hint2: 'Bentuk 4 kotak Punnett: Tt, Tt, tt, tt. Hitung persentase yang memiliki huruf T!',
    },
    {
      id: 'ev2',
      question:
        'Dari persilangan Edamame Jember Hh × Hh (polong hijau dominan penuh atas kuning), hasil Tabel Punnett menunjukkan rasio fenotipe 3 Hijau : 1 Kuning. Jika petani hanya menanam 4 biji dari persilangan tersebut, pernyataan mana yang paling tepat secara ilmiah?',
      options: [
        'Pasti tepat 3 tanaman berpolong hijau dan 1 tanaman berpolong kuning.',
        'Semua 4 tanaman pasti berpolong hijau karena sifat hijau dominan.',
        'Setiap biji memiliki peluang 75% hijau dan 25% kuning, sehingga hasil 4 tanaman bisa saja 4 hijau semua atau 2 hijau 2 kuning.',
        'Tabel Punnett tidak berlaku jika jumlah tanamannya kurang dari 100.',
      ],
      correctIndex: 2,
      explanation:
        'Tabel Punnett menyatakan peluang probabilistik per individu (75% vs 25%). Pada sampel kecil (N = 4), variasi acak sangat mungkin membuat hasil nyata berbeda dari rasio ideal 3:1.',
      hint1: 'Ingat perbedaan antara peluang teoretis dan kejadian nyata pada jumlah sampel kecil.',
      hint2: 'Sama seperti melempar koin 4 kali: peluangnya 50:50, tetapi hasilnya tidak selalu tepat 2 gambar dan 2 angka.',
    },
    {
      id: 'ev3',
      question:
        'Pada persilangan ayam berbulu hitam (BB) dengan ayam berbulu putih (bb) dengan sifat DOMINANSI TIDAK PENUH (intermediet), bagaimana fenotipe keturunan F1 (genotipe Bb)?',
      options: [
        '100% berbulu hitam pekat',
        '100% berbulu putih bersih',
        '100% berbulu abu-abu kebiruan (campuran)',
        '50% hitam dan 50% putih',
      ],
      correctIndex: 2,
      explanation:
        'Pada dominansi tidak penuh (intermediet), alel B tidak menutupi b secara penuh, sehingga individu heterozigot Bb memunculkan fenotipe antara (abu-abu kebiruan).',
      hint1: 'Perhatikan kata kunci "dominansi tidak penuh (intermediet)".',
      hint2: 'Semua keturunan dari BB × bb bergenotipe Bb. Pada intermediet, heterozigot menampilkan sifat campuran.',
    },
    {
      id: 'ev4',
      question:
        'Seorang pemulia kakao di Jember memiliki pohon kakao buah merah yang belum diketahui apakah genotipenya MM atau Mm. Persilangan apa yang paling efektif untuk mengetahui genotipe pohon tersebut?',
      options: [
        'Menyilangkannya dengan kakao buah merah MM',
        'Melakukan uji silang (testcross) dengan kakao buah hijau resesif (mm)',
        'Menyiramnya dengan pupuk agar berubah warna',
        'Mengamati warna daunnya saja',
      ],
      correctIndex: 1,
      explanation:
        'Uji silang (testcross) menyilangkan individu berfenotipe dominan dengan individu homozigot resesif (mm). Jika muncul keturunan hijau (mm), berarti induknya heterozigot (Mm); jika 100% merah, kemungkinan besar MM.',
      hint1: 'Kita membutuhkan pasangan silang yang hanya menyumbangkan alel resesif (m) agar alel tersembunyi dari pohon merah dapat terlihat.',
      hint2: 'Pasangan yang hanya memberi alel m adalah individu homozigot resesif (mm).',
    },
    {
      id: 'ev5',
      question:
        'Di kelas 9 SMP Negeri 10 Jember terdapat siswa berambut lurus, ikal, berkulit sawo matang, maupun berkulit terang, ada yang berlesung pipi dan tidak. Sikap yang paling mencerminkan pemahaman sains tentang pewarisan sifat adalah...',
      options: [
        'Menganggap pemilik sifat dominan lebih unggul dibanding pemilik sifat resesif',
        'Menghindari kerja kelompok dengan teman yang memiliki ciri fisik berbeda',
        'Memahami bahwa seluruh variasi sifat fisik manusia adalah hasil kombinasi alel alami yang setara dan tidak boleh dijadikan dasar diskriminasi',
        'Memaksa semua orang memiliki sifat dominan yang sama',
      ],
      correctIndex: 2,
      explanation:
        'Secara ilmiah, istilah dominan/resesif hanya menjelaskan mekanisme ekspresi alel pada tingkat gen, bukan ukuran keunggulan manusia. Keberagaman sifat fisik wajib dihargai tanpa diskriminasi.',
      hint1: 'Apakah kata "dominan" dalam genetika berarti "lebih hebat"? Tidak!',
      hint2: 'Pilih jawaban yang menegaskan kesetaraan variasi genetik manusia dan sikap anti-diskriminasi.',
    },
  ] as QuizQuestion[],

  badges: [
    {
      id: 'badge_explorer',
      title: 'Penjelajah Fenomena',
      mission: 1,
      description: 'Merumuskan masalah dan hipotesis awal genetika Jember.',
    },
    {
      id: 'badge_theorist',
      title: 'Analis Alel',
      mission: 2,
      description: 'Menguasai konsep gen, alel, genotipe, fenotipe, dan Hukum Mendel I.',
    },
    {
      id: 'badge_experimenter',
      title: 'Peneliti Lab Maya',
      mission: 3,
      description: 'Menuntaskan minimal 3 percobaan simulasi Tabel Punnett & identifikasi variabel.',
    },
    {
      id: 'badge_mathematician',
      title: 'Ahli Rasio Genetika',
      mission: 4,
      description: 'Menganalisis pola rasio teoretis vs hasil simulasi stokastik.',
    },
    {
      id: 'badge_engineer',
      title: 'Pemulia Bibit Jember',
      mission: 5,
      description: 'Merancang strategi persilangan bibit unggul berbasis bukti ilmiah.',
    },
    {
      id: 'badge_humanist',
      title: 'Duta Keberagaman',
      mission: 6,
      description: 'Menyimpulkan konsep dan berkomitmen anti-diskriminasi genetik.',
    },
    {
      id: 'badge_master',
      title: 'Ilmuwan Muda Mendel-10',
      mission: 7,
      description: 'Menyelesaikan evaluasi akhir dengan analisis konsep yang tepat.',
    },
  ] as BadgeInfo[],
};

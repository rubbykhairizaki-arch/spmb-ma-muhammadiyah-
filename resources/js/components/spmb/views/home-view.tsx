import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowRight,
    Award,
    BookOpen,
    Calculator,
    CalendarCheck,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    Clock,
    FileCheck2,
    FileSearch,
    GraduationCap,
    HeartHandshake,
    Laptop,
    MessageCircle,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import React, { useState } from 'react';
import { ArchitecturalGridBackground } from '@/components/spmb/architectural-grid-bg';
import { PublicShell } from '@/components/spmb/public-shell';
import { SpmbLink, useSpmbStore } from '@/data/mockStore';
import {
    AnimatedCountUp,
    DURATION,
    EASE_SMOOTH,
    VIEWPORT_ONCE,
    heroContainerVariants,
    heroItemVariants,
    sectionRevealVariants,
    staggerContainerVariants,
    staggerItemVariants,
    tabPanelVariants,
} from '@/lib/motion';
import {
    SCHOOL_INFO,
    calculateSpmbFee,
    formatRupiah,
} from '@/utils/spmbLogic';

/**
 * ============================================================================
 * KONFIGURASI 3 PROFIL SISWA INTERAKTIF DI HERO & AVATAR BANNER BANTUAN
 * Ganti `photoUrl` atau `CTA_STUDENT_CUTOUT_URL` dengan foto asli siswa
 * MA Muhammadiyah Kadudampit kapan saja tanpa merombak komponen UI.
 * ============================================================================
 */
interface StudentAmbassador {
    id: string;
    name: string;
    shortName: string;
    roleBadge: string;
    alumni: string;
    quote: string;
    linkedPathSlug: string;
    linkedPathLabel: string;
    photoUrl: string;
    accentTag: string;
    position: 'left' | 'center' | 'right';
}

const HERO_STUDENT_AMBASSADORS: StudentAmbassador[] = [
    {
        id: 'reguler-digital',
        name: 'Ahmad Rafi',
        shortName: 'Rafi',
        roleBadge: 'Sains & Literasi Digital',
        alumni: 'Alumni SMPN 1 Kadudampit',
        quote: 'Belajar sains dan teknologi tetap seimbang dengan pembinaan ibadah serta akhlak harian yang hangat.',
        linkedPathSlug: 'reguler',
        linkedPathLabel: 'Jalur Reguler (Angsuran 6x)',
        photoUrl: '/images/spmb/student-left.jpg',
        accentTag: 'Reguler',
        position: 'left',
    },
    {
        id: 'prestasi-unggulan',
        name: 'M. Rizki Pratama',
        shortName: 'Rizki',
        roleBadge: 'Prestasi & Kepemimpinan IPM',
        alumni: 'Alumni MTs Muhammadiyah Kadudampit',
        quote: 'Alhamdulillah lewat Jalur Prestasi saya memperoleh potongan biaya masuk 50% dan bimbingan tahfidz rutin.',
        linkedPathSlug: 'prestasi',
        linkedPathLabel: 'Jalur Prestasi (Potongan 50%)',
        photoUrl: '/images/spmb/student-center.jpg',
        accentTag: 'Diskon 50%',
        position: 'center',
    },
    {
        id: 'beasiswa-btq',
        name: 'Siti Aisyah',
        shortName: 'Aisyah',
        roleBadge: 'Tahfidz & Beasiswa Madrasah',
        alumni: 'Alumni MTs Al-Mujahidin',
        quote: 'Teman-teman yang belum lancar membaca Al-Qur’an dibimbing sabar dari dasar tanpa sistem gugur.',
        linkedPathSlug: 'beasiswa-yatim-dhuafa',
        linkedPathLabel: 'Beasiswa Yatim & Dhuafa (Gratis)',
        photoUrl: '/images/spmb/student-right.jpg',
        accentTag: 'Beasiswa 100%',
        position: 'right',
    },
];

// Avatar transparan pop-out pada Banner Bantuan Pendaftaran & Pembayaran di bagian bawah
const CTA_STUDENT_CUTOUT_URL = '/images/spmb/student-cta.png';

export function HomeView() {
    const { academicYear, paths, totalApplicants } = useSpmbStore();

    const totalQuota = academicYear.total_quota;
    const remainingTotalQuota = Math.max(0, totalQuota - totalApplicants);
    const totalFillPercent = Math.min(
        100,
        Math.round((totalApplicants / Math.max(1, totalQuota)) * 100),
    );

    // State Interaktif Panggung 3 Siswa di Hero
    const [activeStudentId, setActiveStudentId] = useState<string>(
        'prestasi-unggulan',
    );

    const activeStudent =
        HERO_STUDENT_AMBASSADORS.find((s) => s.id === activeStudentId) ??
        HERO_STUDENT_AMBASSADORS[1]!;

    // Interactive Path Switcher & Simulasi Biaya Terpadu (Inti Modul 2)
    const [selectedPathId, setSelectedPathId] = useState<number>(
        paths[0]?.id ?? 1,
    );
    const [isOrphan, setIsOrphan] = useState<boolean>(false);
    const [hasSiblingHere, setHasSiblingHere] = useState<boolean>(false);
    const [installmentMonths, setInstallmentMonths] = useState<number>(3);

    const activePath =
        paths.find((p) => p.id === selectedPathId) ?? paths[0]!;
    const activeRemaining = Math.max(
        0,
        activePath.quota - activePath.applicants_count,
    );
    const activeFillPercent = Math.min(
        100,
        Math.round(
            (activePath.applicants_count / Math.max(1, activePath.quota)) * 100,
        ),
    );

    const feeCalc = calculateSpmbFee(
        activePath,
        isOrphan,
        hasSiblingHere,
        installmentMonths,
    );

    // FAQ Accordion State
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

    const handleJumpToStudentPath = (slug: string) => {
        const matched = paths.find((p) => p.slug === slug);
        if (matched) {
            setSelectedPathId(matched.id);
        }
        const el = document.getElementById('jalur-simulasi');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const timelineSteps = [
        {
            step: '01',
            title: 'Isi Formulir',
            subtitle: 'Tanpa Buat Akun',
            description:
                'Lengkapi biodata ringkas calon murid melalui HP dalam beberapa menit untuk langsung memperoleh Nomor Pendaftaran resmi.',
        },
        {
            step: '02',
            title: 'Lengkapi Berkas',
            subtitle: 'Dapat Menyusul',
            description:
                'Unggah foto atau PDF Kartu Keluarga, Akta Lahir, dan Rapor melalui halaman Cek Status kapan saja secara fleksibel.',
        },
        {
            step: '03',
            title: 'Asesmen BTQ',
            subtitle: 'Tanpa Sistem Gugur',
            description:
                'Ikuti pemetaan Baca Tulis Al-Qur’an dan wawancara ramah untuk menentukan kelompok pembinaan kelas yang paling tepat.',
        },
        {
            step: '04',
            title: 'Pengumuman & Daftar Ulang',
            subtitle: 'Angsuran s/d 6 Bulan',
            description:
                'Cetak Surat Bukti Pendaftaran resmi dan selesaikan daftar ulang sesuai jalur keringanan atau skema angsuran pilihan keluarga.',
        },
    ];

    const includedFeeItems = [
        'Formulir Pendaftaran & Pemetaan Asesmen BTQ (Gratis)',
        'Seragam Khas Persyarikatan & Batik Madrasah',
        'Pekan Ta’aruf & Orientasi Murid Baru (FORTASI)',
        'Modul Pembinaan Tahsin, BTQ & Buku Panduan Ibadah',
        'Kartu Pelajar Madrasah & Administrasi Kelas X',
        'Program Pendampingan BTQ Khusus Tanpa Biaya Tambahan',
    ];

    const excellencePoints = [
        {
            icon: GraduationCap,
            title: 'Kurikulum Madrasah Berakhlak & Berkemajuan',
            description:
                'Memadukan kurikulum nasional Kementerian Agama, penguatan adab Islami, kepemimpinan pelajar Muhammadiyah, dan literasi digital.',
        },
        {
            icon: BookOpen,
            title: 'Pemetaan Kelas BTQ Tanpa Sistem Gugur',
            description:
                'Asesmen Baca Tulis Al-Qur’an bukan tes penolakan, melainkan pemetaan objektif ke Kelas Unggulan/Tahfidz, Reguler, atau Pendampingan BTQ Khusus.',
        },
        {
            icon: HeartHandshake,
            title: 'Transparansi Biaya & Pendampingan Langsung di Madrasah',
            description:
                'Seluruh potongan jalur, beasiswa yatim & dhuafa 100%, serta cicilan hingga 6 bulan dihitung terbuka sejak awal dan siap dibantu langsung oleh panitia.',
        },
    ];

    const faqs = [
        {
            question:
                'Bagaimana jika orang tua mengalami kesulitan mengisi formulir dari HP?',
            answer: 'Orang tua atau calon murid dapat langsung berkunjung ke Sekretariat SPMB MA Muhammadiyah Kadudampit (Kp. Cipetir, Kec. Kadudampit) pada hari Senin–Sabtu pukul 08.00–14.00 WIB dengan membawa Kartu Keluarga dan Akta Lahir. Staf panitia siap mendampingi pengisian formulir hingga Bukti Pendaftaran tercetak.',
        },
        {
            question:
                'Apakah biaya daftar ulang harus langsung dibayar lunas di awal?',
            answer: 'Tidak harus lunas di awal. MA Muhammadiyah Kadudampit menyediakan skema rencana angsuran ringan mulai dari 1x hingga 6x bulan tanpa denda. Tersedia pula potongan 50% pada Jalur Prestasi maupun anak yatim/piatu, potongan +15% bila memiliki saudara kandung aktif di madrasah, hingga gratis 100% pada Jalur Beasiswa Yatim & Dhuafa.',
        },
        {
            question:
                'Anak saya belum lancar membaca Al-Qur’an, apakah tetap bisa diterima?',
            answer: 'Tentu bisa. Asesmen BTQ di MA Muhammadiyah Kadudampit tidak menggunakan sistem gugur. Calon murid yang nilai BTQ-nya masih memerlukan bimbingan akan otomatis direkomendasikan ke Kelas X — Pendampingan BTQ Khusus agar dibimbing dari dasar secara sabar.',
        },
        {
            question:
                'Apakah dokumen persyaratan wajib diunggah lengkap saat mendaftar?',
            answer: 'Tidak wajib lengkap pada hari yang sama. Anda dapat mengirimkan biodata terlebih dahulu untuk mengamankan kuota kursi dan mendapatkan Nomor Pendaftaran. Unggahan foto KK, Akta, Rapor/SKL, atau SKTM dapat dilengkapi menyusul melalui menu Cek Status.',
        },
    ];

    return (
        <PublicShell activePage="home">
            {/* ============================================================== */}
            {/* 1. HERO: CORAK GARIS ARSITEKTURAL TEGAS + 3 AVATAR INTERAKTIF  */}
            {/* ============================================================== */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#EAF1FA] via-[#F2F6FC] to-[#E9F1FA] pt-8 pb-12 sm:pt-14 sm:pb-20 border-b border-[#DCE5F0]">
                <ArchitecturalGridBackground variant="hero" />

                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <motion.div
                        variants={heroContainerVariants}
                        initial="hidden"
                        animate="visible"
                        className="mx-auto max-w-3xl text-center space-y-3.5 sm:space-y-4"
                    >
                        <motion.div variants={heroItemVariants}>
                            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-white border border-[#DCE5F0] shadow-2xs px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold text-[#002855]">
                                <span className="h-2 w-2 rounded-full bg-[#F59E0B] shrink-0" />
                                <span>
                                    {academicYear.wave_name} · TA{' '}
                                    {academicYear.name}
                                </span>
                                <span className="hidden sm:inline text-slate-300">
                                    |
                                </span>
                                <span className="hidden sm:inline text-[#00509D]">
                                    Daftar Praktis Tanpa Wajib Akun
                                </span>
                            </div>
                        </motion.div>

                        <motion.h1
                            variants={heroItemVariants}
                            className="text-3xl sm:text-4xl lg:text-5xl xl:text-[3.35rem] font-extrabold tracking-tight leading-[1.12] text-[#002855]"
                        >
                            Mulai Langkah Terbaikmu di{' '}
                            <span className="text-[#003B73] block sm:inline">
                                MA Muhammadiyah Kadudampit
                            </span>
                        </motion.h1>

                        <motion.p
                            variants={heroItemVariants}
                            className="mx-auto max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed"
                        >
                            Pilih jalur penerimaan yang sesuai, hitung simulasi
                            keringanan biaya secara transparan, lalu daftar
                            praktis dari HP tanpa harus membuat akun.
                        </motion.p>
                    </motion.div>

                    {/* Panggung 3 Avatar Siswa Interaktif */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: DURATION.reveal,
                            delay: 0.14,
                            ease: EASE_SMOOTH,
                        }}
                        className="relative mt-7 sm:mt-10 mx-auto max-w-5xl"
                    >
                        <div className="mb-3.5 sm:mb-4 flex items-center justify-center">
                            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-500 text-center">
                                <Sparkles className="h-3.5 w-3.5 text-[#F59E0B] shrink-0" />
                                <span>
                                    Ketuk atau arahkan kursor pada 3 profil
                                    murid untuk melihat cerita jalur masuknya
                                </span>
                            </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 sm:gap-6 items-end sm:px-6">
                            {HERO_STUDENT_AMBASSADORS.map((student) => {
                                const isSelected =
                                    student.id === activeStudent.id;
                                const isCenter = student.position === 'center';

                                return (
                                    <button
                                        key={student.id}
                                        type="button"
                                        onClick={() =>
                                            setActiveStudentId(student.id)
                                        }
                                        onMouseEnter={() =>
                                            setActiveStudentId(student.id)
                                        }
                                        className={`group relative text-left focus:outline-none cursor-pointer transition-transform duration-300 ease-out hover:-translate-y-1 ${
                                            isCenter ? 'z-20' : 'z-10'
                                        }`}
                                        aria-pressed={isSelected}
                                        aria-label={`Lihat profil jalur ${student.name}`}
                                    >
                                        <div
                                            className={`inline-flex items-center justify-center gap-1 absolute -top-2.5 sm:-top-3 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap rounded-full px-2 sm:px-3 py-0.5 sm:py-1 text-[9.5px] sm:text-[11px] font-bold shadow-2xs border transition-colors duration-200 ${
                                                isSelected
                                                    ? 'bg-[#002855] text-[#FBBF24] border-[#002855]'
                                                    : 'bg-white text-[#003B73] border-[#DCE5F0]'
                                            }`}
                                        >
                                            {student.position === 'left' && (
                                                <Laptop className="hidden sm:inline h-3 w-3" />
                                            )}
                                            {student.position === 'center' && (
                                                <Award className="hidden sm:inline h-3 w-3" />
                                            )}
                                            {student.position === 'right' && (
                                                <BookOpen className="hidden sm:inline h-3 w-3" />
                                            )}
                                            <span>{student.accentTag}</span>
                                        </div>

                                        <div
                                            className={`relative overflow-hidden rounded-t-[54px] sm:rounded-t-[130px] rounded-b-xl sm:rounded-b-2xl border-2 transition-all duration-300 ${
                                                isCenter
                                                    ? 'h-44 sm:h-84 lg:h-90'
                                                    : 'h-38 sm:h-74 lg:h-80'
                                            } ${
                                                isSelected
                                                    ? 'border-[#003B73] bg-white shadow-[0_18px_42px_-14px_rgba(0,59,115,0.26)] ring-3 sm:ring-4 ring-[#003B73]/10'
                                                    : 'border-white/90 bg-white/80 shadow-xs opacity-88 hover:opacity-100'
                                            }`}
                                        >
                                            <img
                                                src={student.photoUrl}
                                                alt={`${student.name} - ${student.roleBadge}`}
                                                className={`h-full w-full object-cover object-top transition-transform duration-700 ease-out ${
                                                    isSelected
                                                        ? 'scale-[1.03]'
                                                        : 'scale-100 group-hover:scale-[1.02]'
                                                }`}
                                            />

                                            <div
                                                className="pointer-events-none absolute inset-x-0 bottom-0 h-18 sm:h-24 bg-gradient-to-t from-[#002855]/88 via-[#002855]/35 to-transparent"
                                                aria-hidden="true"
                                            />

                                            <div className="absolute inset-x-0 bottom-0 p-2 sm:p-4 text-white">
                                                <div className="flex items-center justify-between gap-1">
                                                    <p className="text-[10.5px] sm:text-sm font-bold leading-tight truncate">
                                                        <span className="sm:hidden">
                                                            {student.shortName}
                                                        </span>
                                                        <span className="hidden sm:inline">
                                                            {student.name}
                                                        </span>
                                                    </p>
                                                    <span
                                                        className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full shrink-0 ${
                                                            isSelected
                                                                ? 'bg-[#FBBF24]'
                                                                : 'bg-white/50'
                                                        }`}
                                                    />
                                                </div>
                                                <p className="hidden sm:block text-[11px] text-slate-200 truncate mt-0.5">
                                                    {student.roleBadge}
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Balon Cerita Siswa Aktif */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeStudent.id}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{
                                    duration: DURATION.micro,
                                    ease: EASE_SMOOTH,
                                }}
                                className="mt-3.5 sm:mt-4 mx-auto max-w-3xl rounded-2xl bg-white border border-[#DCE5F0] px-4 py-3 sm:px-5 sm:py-3.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                            >
                                <div className="space-y-0.5 text-xs sm:text-sm">
                                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                        <span className="font-bold text-[#002855]">
                                            {activeStudent.name}
                                        </span>
                                        <span className="text-slate-300">•</span>
                                        <span className="text-[11px] sm:text-xs font-semibold text-[#00509D]">
                                            {activeStudent.alumni}
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">
                                        &ldquo;{activeStudent.quote}&rdquo;
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleJumpToStudentPath(
                                            activeStudent.linkedPathSlug,
                                        )
                                    }
                                    className="min-h-[40px] w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#EEF4FB] hover:bg-[#003B73] text-[#003B73] hover:text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
                                >
                                    <span>{activeStudent.linkedPathLabel}</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>

                    {/* Floating 4-Column Stats Bar + 2 CTA Utama */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: DURATION.reveal,
                            delay: 0.22,
                            ease: EASE_SMOOTH,
                        }}
                        className="mt-4 sm:mt-5 mx-auto max-w-6xl rounded-2xl sm:rounded-3xl bg-white border border-[#DCE5F0] shadow-[0_18px_45px_-16px_rgba(0,40,85,0.14)] p-4 sm:p-6"
                    >
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 sm:gap-6">
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 flex-1 lg:divide-x divide-[#E2E8F0]">
                                <div className="lg:pr-4">
                                    <div className="text-xl sm:text-3xl font-extrabold tracking-tight text-[#002855] tabular-nums">
                                        <AnimatedCountUp
                                            value={remainingTotalQuota}
                                        />
                                        <span className="text-sm sm:text-base font-bold text-slate-400">
                                            /{totalQuota}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 tabular-nums">
                                        Sisa Kuota Live ({totalFillPercent}%
                                        Terisi)
                                    </p>
                                </div>

                                <div className="lg:pl-5 lg:pr-4">
                                    <div className="text-xl sm:text-3xl font-extrabold tracking-tight text-[#002855] tabular-nums">
                                        <AnimatedCountUp
                                            value={totalApplicants}
                                        />
                                        <span className="text-[#F59E0B]">+</span>
                                    </div>
                                    <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500">
                                        Total Pendaftar Masuk
                                    </p>
                                </div>

                                <div className="pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E2E8F0] lg:pl-5 lg:pr-4">
                                    <div className="text-xl sm:text-3xl font-extrabold tracking-tight text-[#003B73] tabular-nums">
                                        <AnimatedCountUp
                                            value={100}
                                            suffix="%"
                                        />
                                    </div>
                                    <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500">
                                        Beasiswa Yatim & Dhuafa
                                    </p>
                                </div>

                                <div className="pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E2E8F0] lg:pl-5">
                                    <div className="text-lg sm:text-2xl font-extrabold tracking-tight text-[#002855] tabular-nums">
                                        s/d 6 Bln
                                    </div>
                                    <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500">
                                        Skema Angsuran Ringan
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-3 xl:pt-0 border-t xl:border-t-0 xl:pl-5 xl:border-l border-[#E2E8F0] shrink-0">
                                <SpmbLink
                                    to="/daftar"
                                    className="group min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-[#003B73] hover:bg-[#002855] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-xs transition-all active:scale-[0.98]"
                                >
                                    <span>Daftar Sekarang</span>
                                    <ArrowRight className="h-4 w-4 text-[#FBBF24] transition-transform duration-200 group-hover:translate-x-1" />
                                </SpmbLink>
                                <SpmbLink
                                    to="/cek-status"
                                    className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DCE5F0] hover:border-[#003B73]/40 bg-[#F8FAFC] px-5 py-3 text-xs sm:text-sm font-bold text-[#002855] transition-all active:scale-[0.98]"
                                >
                                    <FileSearch className="h-4 w-4 text-[#003B73]" />
                                    <span>Cek Status Pendaftaran</span>
                                </SpmbLink>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ============================================================== */}
            {/* 2. INTERACTIVE PATH SWITCHER & SIMULASI BIAYA TERPADU (MODUL 2) */}
            {/* Dilengkapi Corak Garis Arsitektural agar Tidak Polos           */}
            {/* ============================================================== */}
            <section
                id="jalur-simulasi"
                className="relative scroll-mt-20 py-14 sm:py-20 lg:py-24 bg-white border-b border-[#DCE5F0] overflow-hidden"
            >
                <ArchitecturalGridBackground variant="white" />

                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <motion.div
                        variants={sectionRevealVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_ONCE}
                        className="max-w-2xl mx-auto text-center space-y-2.5"
                    >
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00509D]">
                            Jalur Penerimaan & Simulasi Biaya Masuk
                        </p>
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-[#002855]">
                            Pilih Jalur & Hitung Estimasi Biaya
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                            Pilih jalur pendaftaran di bawah untuk melihat sisa
                            kuota <em>live</em>, syarat dokumen, serta simulasi
                            potongan dan cicilan bulanan secara otomatis.
                        </p>
                    </motion.div>

                    {/* Gliding Active Pill Switcher */}
                    <div
                        className="mt-7 sm:mt-9 flex flex-wrap items-center justify-center gap-2"
                        role="tablist"
                        aria-label="Pilihan Jalur Pendaftaran"
                    >
                        {paths.map((path) => {
                            const isActive = path.id === activePath.id;
                            return (
                                <button
                                    key={path.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setSelectedPathId(path.id)}
                                    className={`relative min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                                        isActive
                                            ? 'text-white'
                                            : 'bg-[#F4F7FB] text-slate-700 border border-[#DCE5F0] hover:border-[#003B73]/40 hover:text-[#002855]'
                                    }`}
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId="activePathPill"
                                            transition={{
                                                duration: DURATION.modal,
                                                ease: EASE_SMOOTH,
                                            }}
                                            className="absolute inset-0 rounded-full bg-[#003B73] shadow-xs"
                                        />
                                    )}
                                    <span className="relative z-10">
                                        {path.name}
                                    </span>
                                    {path.discount_percent > 0 && (
                                        <span
                                            className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${
                                                isActive
                                                    ? 'bg-[#FBBF24] text-[#002855]'
                                                    : 'bg-white text-[#003B73]'
                                            }`}
                                        >
                                            {path.discount_percent === 100
                                                ? 'Gratis'
                                                : `-${path.discount_percent}%`}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Panel Kiri (Kuota & Syarat) + Panel Kanan (Kalkulator Biaya Otomatis) */}
                    <div className="mt-8 sm:mt-9 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
                        <div className="lg:col-span-7">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activePath.id}
                                    variants={tabPanelVariants}
                                    initial="hidden"
                                    animate="visible"
                                    exit="exit"
                                    className="rounded-2xl border border-[#DCE5F0] bg-[#FAFAF8] p-5 sm:p-8 shadow-2xs space-y-6"
                                >
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-full bg-[#EEF4FB] border border-[#003B73]/15 px-3 py-1 text-xs font-bold text-[#003B73]">
                                                {activePath.badge_text}
                                            </span>
                                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800 tabular-nums">
                                                Potongan Jalur{' '}
                                                {activePath.discount_percent}%
                                            </span>
                                        </div>
                                        <h3 className="text-xl sm:text-3xl font-extrabold text-[#002855]">
                                            {activePath.name}
                                        </h3>
                                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                                            {activePath.description}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                                        <div className="rounded-xl border border-[#DCE5F0] bg-white p-4">
                                            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                                                <span>Kapasitas Kuota</span>
                                                <span className="font-bold text-[#003B73] tabular-nums">
                                                    {activeFillPercent}% Terisi
                                                </span>
                                            </div>
                                            <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                                                <span className="text-2xl font-extrabold text-[#002855]">
                                                    {activeRemaining}
                                                </span>
                                                <span className="text-xs text-slate-500">
                                                    / {activePath.quota} Kursi
                                                    Tersisa
                                                </span>
                                            </div>
                                            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                                                <motion.div
                                                    key={activePath.id}
                                                    initial={{ width: 0 }}
                                                    animate={{
                                                        width: `${Math.max(8, activeFillPercent)}%`,
                                                    }}
                                                    transition={{
                                                        duration:
                                                            DURATION.progress,
                                                        ease: EASE_SMOOTH,
                                                    }}
                                                    className="h-full rounded-full bg-[#003B73]"
                                                />
                                            </div>
                                        </div>

                                        <div className="rounded-xl border border-[#DCE5F0] bg-white p-4 flex flex-col justify-between">
                                            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                                                <span>Periode Gelombang 1</span>
                                                <CalendarCheck className="h-4 w-4 text-[#003B73]" />
                                            </div>
                                            <div className="mt-2">
                                                <div className="text-base font-extrabold text-[#002855]">
                                                    s/d 30 April 2026
                                                </div>
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    Ditutup lebih awal bila
                                                    kuota penuh
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-1">
                                        <div className="flex flex-wrap items-center justify-between gap-1">
                                            <h4 className="text-sm font-extrabold text-[#002855] flex items-center gap-2">
                                                <FileCheck2 className="h-4 w-4 text-[#003B73]" />
                                                <span>
                                                    Dokumen Persyaratan Jalur
                                                </span>
                                            </h4>
                                            <span className="text-xs text-slate-500">
                                                Dapat diunggah menyusul
                                            </span>
                                        </div>

                                        <div className="space-y-2.5">
                                            {activePath.required_documents.map(
                                                (doc, index) => {
                                                    const isSpecialDoc =
                                                        index >= 4;
                                                    return (
                                                        <div
                                                            key={doc}
                                                            className={`flex items-center gap-3 rounded-xl border p-3.5 text-xs sm:text-sm ${
                                                                isSpecialDoc
                                                                    ? 'border-[#F59E0B]/45 bg-amber-50/60 text-slate-900'
                                                                    : 'border-[#E2E8F0] bg-white text-slate-700'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums ${
                                                                    isSpecialDoc
                                                                        ? 'bg-[#F59E0B] text-[#002855]'
                                                                        : 'bg-[#EEF4FB] text-[#003B73]'
                                                                }`}
                                                            >
                                                                {index + 1}
                                                            </span>
                                                            <span className="font-medium flex-1 leading-snug">
                                                                {doc}
                                                            </span>
                                                        </div>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Sisi Kanan: Kalkulator Simulasi Biaya Otomatis */}
                        <div className="lg:col-span-5 rounded-2xl border border-[#DCE5F0] bg-white p-5 sm:p-7 shadow-xs space-y-5">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#00509D]">
                                        Kalkulator Simulasi Biaya
                                    </span>
                                    <h3 className="text-lg font-extrabold text-[#002855] mt-0.5">
                                        Hitung Potongan & Angsuran
                                    </h3>
                                </div>
                                <div className="rounded-xl bg-[#EEF4FB] p-2.5 text-[#003B73]">
                                    <Calculator className="h-5 w-5" />
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <p className="text-xs font-semibold text-slate-700">
                                    Keringanan Tambahan (Maks. Akumulasi 100%):
                                </p>

                                <label className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 cursor-pointer hover:border-[#003B73]/40 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={isOrphan}
                                        onChange={(e) =>
                                            setIsOrphan(e.target.checked)
                                        }
                                        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#003B73]"
                                    />
                                    <div className="text-xs sm:text-sm leading-snug">
                                        <div className="font-semibold text-slate-900">
                                            Anak Yatim / Piatu{' '}
                                            <span className="text-[#003B73] font-bold tabular-nums">
                                                (+50%)
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Tambahan keringanan kepedulian
                                            madrasah.
                                        </p>
                                    </div>
                                </label>

                                <label className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 cursor-pointer hover:border-[#003B73]/40 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={hasSiblingHere}
                                        onChange={(e) =>
                                            setHasSiblingHere(e.target.checked)
                                        }
                                        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#003B73]"
                                    />
                                    <div className="text-xs sm:text-sm leading-snug">
                                        <div className="font-semibold text-slate-900">
                                            Saudara Kandung di MA{' '}
                                            <span className="text-[#003B73] font-bold tabular-nums">
                                                (+15%)
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Memiliki kakak/adik aktif di MA
                                            Muhammadiyah Kadudampit.
                                        </p>
                                    </div>
                                </label>
                            </div>

                            <div className="space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                                <div className="flex items-center justify-between text-xs sm:text-sm">
                                    <label
                                        htmlFor="home-installment-slider"
                                        className="font-semibold text-slate-800"
                                    >
                                        Rencana Angsuran
                                    </label>
                                    <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#002855] border border-[#E2E8F0] tabular-nums">
                                        {installmentMonths === 1
                                            ? '1x (Lunas)'
                                            : `${installmentMonths}x Bulan`}
                                    </span>
                                </div>
                                <input
                                    id="home-installment-slider"
                                    type="range"
                                    min={1}
                                    max={6}
                                    step={1}
                                    value={installmentMonths}
                                    disabled={feeCalc.finalFee === 0}
                                    onChange={(e) =>
                                        setInstallmentMonths(
                                            Number(e.target.value),
                                        )
                                    }
                                    className="w-full accent-[#003B73] cursor-pointer disabled:opacity-40"
                                />
                                <div className="flex justify-between text-[11px] font-medium text-slate-500 tabular-nums">
                                    {[1, 2, 3, 4, 5, 6].map((m) => (
                                        <button
                                            key={m}
                                            type="button"
                                            disabled={feeCalc.finalFee === 0}
                                            onClick={() =>
                                                setInstallmentMonths(m)
                                            }
                                            className={`px-1.5 py-0.5 rounded cursor-pointer ${
                                                installmentMonths === m
                                                    ? 'text-[#002855] font-bold bg-white shadow-2xs'
                                                    : 'hover:text-slate-800'
                                            }`}
                                        >
                                            {m === 1 ? '1x Lunas' : `${m}x`}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Kotak Ringkasan #002855 (Tabular Nums + Reactive Transition) */}
                            <div className="rounded-2xl bg-[#002855] p-5 text-white space-y-3.5 tabular-nums">
                                <div className="space-y-1.5 text-xs sm:text-sm border-b border-white/15 pb-3">
                                    <div className="flex items-center justify-between text-slate-300">
                                        <span>Biaya Dasar</span>
                                        <span className="font-medium text-white">
                                            {formatRupiah(feeCalc.baseFee)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-slate-300">
                                        <span>
                                            Total Potongan (
                                            {feeCalc.totalDiscountPercent}%)
                                        </span>
                                        <span className="font-semibold text-[#FBBF24]">
                                            -{' '}
                                            {formatRupiah(
                                                feeCalc.discountAmount,
                                            )}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-baseline justify-between gap-2">
                                    <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold">
                                        Estimasi Biaya Akhir
                                    </span>
                                    <AnimatePresence
                                        mode="wait"
                                        initial={false}
                                    >
                                        <motion.span
                                            key={feeCalc.finalFee}
                                            initial={{ opacity: 0, y: 5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -5 }}
                                            transition={{
                                                duration: 0.16,
                                                ease: EASE_SMOOTH,
                                            }}
                                            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white break-words"
                                        >
                                            {feeCalc.finalFee === 0 ? (
                                                <span className="text-[#FBBF24]">
                                                    GRATIS (Rp 0)
                                                </span>
                                            ) : (
                                                formatRupiah(feeCalc.finalFee)
                                            )}
                                        </motion.span>
                                    </AnimatePresence>
                                </div>

                                <div className="rounded-xl bg-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                                    <span className="text-slate-200">
                                        Estimasi Cicilan:
                                    </span>
                                    <span className="font-bold text-[#FBBF24] text-right">
                                        {feeCalc.finalFee === 0
                                            ? 'Rp 0 (Bebas Angsuran)'
                                            : `${formatRupiah(feeCalc.monthlyInstallment)} / bln (${feeCalc.installmentMonths}x)`}
                                    </span>
                                </div>

                                <SpmbLink
                                    to={`/daftar?jalur=${activePath.slug}`}
                                    className="group min-h-[46px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F59E0B] hover:bg-[#FBBF24] px-5 py-3 text-xs sm:text-sm font-bold text-[#002855] transition-all active:scale-[0.98]"
                                >
                                    <span>Daftar Jalur Ini</span>
                                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                                </SpmbLink>
                            </div>
                        </div>
                    </div>

                    {/* Komponen Biaya Sudah Termasuk */}
                    <div className="mt-8 rounded-2xl border border-[#DCE5F0] bg-[#FAFAF8] p-5 sm:p-7">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
                            <div>
                                <h4 className="text-sm sm:text-base font-bold text-[#002855]">
                                    Biaya Dasar Daftar Ulang (Rp 1.200.000)
                                    Sudah Mencakup:
                                </h4>
                                <p className="text-xs sm:text-sm text-slate-500">
                                    Komitmen transparansi penuh tanpa pungutan
                                    uang gedung tambahan.
                                </p>
                            </div>
                            <span className="self-start sm:self-center rounded-full bg-white border border-[#DCE5F0] px-3 py-1 text-xs font-bold text-[#003B73]">
                                6 Komponen Utama
                            </span>
                        </div>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {includedFeeItems.map((item) => (
                                <div
                                    key={item}
                                    className="flex items-start gap-2.5 rounded-xl bg-white border border-[#E2E8F0] p-3.5 text-xs sm:text-sm text-slate-700"
                                >
                                    <CheckCircle2 className="h-4 w-4 text-[#003B73] shrink-0 mt-0.5" />
                                    <span className="font-medium leading-snug">
                                        {item}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ============================================================== */}
            {/* 3. ALUR PENDAFTARAN 4 TAHAP                                    */}
            {/* Horizontal di Desktop (lg:), Vertical Timeline Rapi di Mobile  */}
            {/* ============================================================== */}
            <section
                id="alur-daftar"
                className="relative scroll-mt-20 py-14 sm:py-20 lg:py-24 bg-[#EEF4FB] border-b border-[#DCE5F0] overflow-hidden"
            >
                <ArchitecturalGridBackground variant="section" />

                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <motion.div
                        variants={sectionRevealVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_ONCE}
                        className="max-w-2xl mx-auto text-center space-y-2.5"
                    >
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00509D]">
                            Panduan Pendaftaran
                        </p>
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-[#002855]">
                            Alur Pendaftaran 4 Tahap
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                            Ikuti 4 langkah terstruktur ini hingga calon murid
                            resmi diterima di Kelas X MA Muhammadiyah
                            Kadudampit.
                        </p>
                    </motion.div>

                    {/* Desktop Horizontal Connected Timeline (lg:block) */}
                    <div className="hidden lg:block relative mt-12">
                        <div
                            className="absolute top-8 left-[12%] right-[12%] h-0.5 bg-[#003B73]/25"
                            aria-hidden="true"
                        />

                        <motion.div
                            variants={staggerContainerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VIEWPORT_ONCE}
                            className="grid grid-cols-4 gap-6"
                        >
                            {timelineSteps.map((item) => (
                                <motion.div
                                    key={item.step}
                                    variants={staggerItemVariants}
                                    className="relative rounded-2xl bg-white border border-[#DCE5F0] p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#003B73]/40"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#002855] text-sm font-extrabold text-[#FBBF24] tabular-nums">
                                            {item.step}
                                        </span>
                                        <span className="rounded-full bg-[#EEF4FB] px-3 py-1 text-[11px] font-bold text-[#003B73]">
                                            {item.subtitle}
                                        </span>
                                    </div>
                                    <h3 className="mt-4 text-base font-extrabold text-[#002855]">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                        {item.description}
                                    </p>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>

                    {/* Mobile & Tablet Vertical Connected Timeline (< lg) */}
                    <motion.div
                        variants={staggerContainerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_ONCE}
                        className="lg:hidden relative mt-9 max-w-xl mx-auto pl-6 border-l-2 border-[#003B73]/30 space-y-5"
                    >
                        {timelineSteps.map((item) => (
                            <motion.div
                                key={item.step}
                                variants={staggerItemVariants}
                                className="relative rounded-2xl bg-white border border-[#DCE5F0] p-5 shadow-2xs"
                            >
                                {/* Node Penghubung Kiri */}
                                <span className="absolute -left-[39px] top-5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#002855] ring-4 ring-[#EEF4FB] text-[11px] font-extrabold text-[#FBBF24] tabular-nums">
                                    {item.step}
                                </span>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-base font-extrabold text-[#002855]">
                                        {item.title}
                                    </h3>
                                    <span className="rounded-full bg-[#EEF4FB] px-2.5 py-0.5 text-[11px] font-bold text-[#003B73]">
                                        {item.subtitle}
                                    </span>
                                </div>
                                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                    {item.description}
                                </p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ============================================================== */}
            {/* 4. BLOK EDITORIAL KEUNGGULAN MADRASAH (SENTUHAN EXETER)        */}
            {/* Tanpa Widget Cek Usia Mandiri (Dipindah Inline ke /daftar)     */}
            {/* ============================================================== */}
            <section
                id="keunggulan"
                className="relative scroll-mt-20 py-14 sm:py-20 lg:py-24 bg-white border-b border-[#DCE5F0] overflow-hidden"
            >
                <ArchitecturalGridBackground variant="white" />

                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                        {/* Kiri (7 Kolom): Narasi Editorial & 3 Poin Keunggulan Nyata */}
                        <motion.div
                            variants={sectionRevealVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VIEWPORT_ONCE}
                            className="lg:col-span-7 space-y-6"
                        >
                            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00509D]">
                                Keunggulan Pendidikan Madrasah
                            </p>
                            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight leading-tight text-[#002855]">
                                Setiap Anak Dirangkul Sesuai Kemampuan Awalnya,
                                Bukan Digugurkan.
                            </h2>
                            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                                Berlokasi di kawasan asri kaki Gunung Gede
                                Pangrango ({SCHOOL_INFO.shortAddress}),{' '}
                                <strong className="text-slate-800">
                                    {SCHOOL_INFO.name}
                                </strong>{' '}
                                menerima lulusan SMP umum maupun MTs dengan
                                pembinaan personal yang menumbuhkan adab, ilmu,
                                dan rasa percaya diri.
                            </p>

                            <div className="space-y-3.5 pt-1">
                                {excellencePoints.map((point) => {
                                    const IconComponent = point.icon;
                                    return (
                                        <div
                                            key={point.title}
                                            className="rounded-2xl border border-[#DCE5F0] bg-[#FAFAF8] p-5 flex items-start gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#003B73]/35"
                                        >
                                            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#003B73] text-white">
                                                <IconComponent className="h-5 w-5" />
                                            </div>
                                            <div className="space-y-1">
                                                <h3 className="text-sm sm:text-base font-bold text-[#002855]">
                                                    {point.title}
                                                </h3>
                                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                                    {point.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>

                        {/* Kanan (5 Kolom): Skema 3 Kelas Pemetaan BTQ + Kartu Akses Cepat Portal Cek Status */}
                        <motion.div
                            variants={sectionRevealVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={VIEWPORT_ONCE}
                            className="lg:col-span-5 space-y-6"
                        >
                            {/* Kartu Visual 3 Kelompok Pembinaan Hasil Asesmen BTQ */}
                            <div className="rounded-2xl border border-[#DCE5F0] bg-[#F4F7FB] p-6 space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#00509D]">
                                            Pemetaan Objektif
                                        </span>
                                        <h3 className="text-lg font-extrabold text-[#002855] mt-0.5">
                                            3 Kelompok Pembinaan Kelas X
                                        </h3>
                                    </div>
                                    <span className="rounded-full bg-white border border-[#DCE5F0] px-2.5 py-1 text-[11px] font-bold text-[#003B73]">
                                        Non-Gugur
                                    </span>
                                </div>

                                <div className="space-y-2.5">
                                    <div className="rounded-xl bg-white border border-[#E2E8F0] p-3.5 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-extrabold text-[#003B73]">
                                                Kelas X — Unggulan / Tahfidz
                                            </span>
                                            <span className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                                                Nilai ≥ 85 & BTQ ≥ 80
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            Pengayaan akademik intensif dan
                                            target hafalan Al-Qur’an bertahap.
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-white border border-[#E2E8F0] p-3.5 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-extrabold text-[#002855]">
                                                Kelas X — Reguler
                                            </span>
                                            <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                                                BTQ 60–79 (Cukup)
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            Pembelajaran kurikulum terpadu
                                            disertai pembinaan tahsin mingguan.
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-white border border-[#E2E8F0] p-3.5 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-extrabold text-amber-800">
                                                Kelas X — Pendampingan BTQ
                                                Khusus
                                            </span>
                                            <span className="text-[11px] font-semibold text-amber-700 tabular-nums">
                                                BTQ &lt; 60
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            Bimbingan membaca Al-Qur’an dari
                                            dasar secara sabar tanpa mengurangi
                                            hak kelulusan.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Kartu Akses Cepat Portal Cek Status */}
                            <div className="rounded-2xl bg-[#002855] p-6 text-white space-y-4 shadow-sm">
                                <div className="flex items-center gap-2 text-xs font-bold text-[#FBBF24]">
                                    <ShieldCheck className="h-4 w-4" />
                                    <span>PORTAL PELAMAR TANPA AKUN</span>
                                </div>
                                <h3 className="text-lg font-bold">
                                    Sudah Mendaftar? Pantau Status & Berkas
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                    Cek progres verifikasi dokumen, unggah
                                    berkas susulan dari HP, lihat hasil pemetaan
                                    kelas BTQ, atau cetak Bukti Pendaftaran
                                    resmi.
                                </p>
                                <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
                                    <SpmbLink
                                        to="/cek-status"
                                        className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-slate-100 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#002855] transition-colors"
                                    >
                                        <FileSearch className="h-4 w-4 text-[#003B73]" />
                                        <span>Buka Portal Cek Status</span>
                                    </SpmbLink>
                                    <SpmbLink
                                        to="/cek-status?reg=SPMB-2627-0001&nisn=0112233441"
                                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 hover:bg-white/10 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors"
                                    >
                                        <span>Uji Sampel</span>
                                    </SpmbLink>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ============================================================== */}
            {/* 5. FAQ AKORDEON INTERAKTIF (4 PERTANYAAN NYATA ORANG TUA)       */}
            {/* ============================================================== */}
            <section
                id="faq"
                className="relative scroll-mt-20 py-14 sm:py-20 lg:py-24 bg-[#EEF4FB] border-b border-[#DCE5F0] overflow-hidden"
            >
                <ArchitecturalGridBackground variant="section" />

                <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <motion.div
                        variants={sectionRevealVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_ONCE}
                        className="text-center space-y-2.5"
                    >
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00509D]">
                            Tanya Jawab Orang Tua & Calon Murid
                        </p>
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-[#002855]">
                            Pertanyaan yang Sering Diajukan
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600">
                            Penjelasan jernih untuk menjawab keraguan praktis
                            keluarga sebelum mendaftar.
                        </p>
                    </motion.div>

                    <div className="mt-8 sm:mt-10 space-y-3">
                        {faqs.map((faq, idx) => {
                            const isOpen = openFaqIndex === idx;
                            return (
                                <div
                                    key={faq.question}
                                    className="rounded-2xl border border-[#DCE5F0] bg-white overflow-hidden shadow-2xs"
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOpenFaqIndex(isOpen ? null : idx)
                                        }
                                        className="min-h-[52px] w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left cursor-pointer hover:bg-[#F8FAFC] transition-colors"
                                        aria-expanded={isOpen}
                                    >
                                        <span className="text-sm sm:text-base font-bold text-[#002855] leading-snug">
                                            {faq.question}
                                        </span>
                                        <ChevronDown
                                            className={`h-5 w-5 shrink-0 text-[#003B73] transition-transform duration-200 ${
                                                isOpen ? 'rotate-180' : ''
                                            }`}
                                        />
                                    </button>
                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                initial={{
                                                    height: 0,
                                                    opacity: 0,
                                                }}
                                                animate={{
                                                    height: 'auto',
                                                    opacity: 1,
                                                }}
                                                exit={{
                                                    height: 0,
                                                    opacity: 0,
                                                }}
                                                transition={{
                                                    duration: 0.22,
                                                    ease: EASE_SMOOTH,
                                                }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                                                    {faq.answer}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ============================================================== */}
            {/* 6. BANNER BANTUAN PENDAFTARAN & KONSULTASI BIAYA + AVATAR SISWA */}
            {/* Terinspirasi langsung dari referensi SMK Telkom Malang          */}
            {/* ============================================================== */}
            <section className="relative py-14 sm:py-20 lg:py-24 bg-[#FAFAF8] overflow-hidden">
                <ArchitecturalGridBackground variant="white" />

                <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-2 md:pt-8">
                    <motion.div
                        variants={sectionRevealVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT_ONCE}
                        className="relative rounded-3xl bg-white border border-[#DCE5F0] shadow-[0_22px_55px_-18px_rgba(0,40,85,0.16)]"
                    >
                        {/* Ornamen Internal Kartu: Busur Lingkaran, Diamond, & Watermark Topi Toga */}
                        <div
                            className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
                            aria-hidden="true"
                        >
                            <svg
                                viewBox="0 0 1100 380"
                                fill="none"
                                className="h-full w-full"
                                preserveAspectRatio="xMidYMid slice"
                            >
                                <circle
                                    cx="740"
                                    cy="200"
                                    r="240"
                                    stroke="#003B73"
                                    strokeOpacity="0.11"
                                    strokeWidth="1.5"
                                />
                                <circle
                                    cx="740"
                                    cy="200"
                                    r="350"
                                    stroke="#003B73"
                                    strokeOpacity="0.08"
                                    strokeWidth="1.5"
                                />
                                {/* Watermark Topi Akademik Halus di Kanan */}
                                <g
                                    transform="translate(830 45) rotate(8)"
                                    fill="#002855"
                                    fillOpacity="0.045"
                                >
                                    <polygon points="120,0 240,52 120,104 0,52" />
                                    <path d="M48,78 V138 C48,158 192,158 192,138 V78 L120,110 Z" />
                                    <rect
                                        x="224"
                                        y="54"
                                        width="6"
                                        height="74"
                                        rx="3"
                                    />
                                </g>
                            </svg>

                            {/* Diamond Accent Kiri Bawah & Kanan Atas */}
                            <span className="absolute left-7 bottom-6 h-3 w-3 rotate-45 rounded-[2px] bg-[#003B73]" />
                            <span className="absolute right-8 top-7 h-3.5 w-3.5 rotate-45 rounded-[2px] bg-[#F59E0B]" />
                        </div>

                        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-6 px-6 pt-8 pb-0 md:px-12 md:py-11">
                            {/* Kolom Kiri: Teks Konsultasi Pembayaran & Pendaftaran */}
                            <div className="md:col-span-7 lg:col-span-7 space-y-4 pb-2 md:pb-0">
                                <span className="inline-flex items-center gap-2 rounded-full bg-[#EEF4FB] border border-[#003B73]/15 px-3.5 py-1 text-xs font-bold text-[#003B73]">
                                    <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                                    <span>
                                        Bantuan Pendaftaran & Biaya ·{' '}
                                        {SCHOOL_INFO.serviceHours}
                                    </span>
                                </span>

                                <h2 className="text-2xl sm:text-3xl lg:text-[2.2rem] font-extrabold tracking-tight leading-[1.16] text-[#002855]">
                                    Langkah pertamamu dimulai di sini.
                                </h2>

                                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                                    Ingin berkonsultasi soal skema cicilan
                                    daftar ulang, pengajuan beasiswa yatim &
                                    dhuafa, atau butuh dibantu mendaftar? Tim
                                    Panitia{' '}
                                    <strong className="text-[#002855]">
                                        {SCHOOL_INFO.name}
                                    </strong>{' '}
                                    siap melayani keluarga Anda dengan hangat.
                                </p>

                                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                                    <a
                                        href={`https://wa.me/${SCHOOL_INFO.whatsappNumber}?text=${encodeURIComponent(
                                            `Assalamu'alaikum Wr. Wb. Panitia SPMB ${SCHOOL_INFO.name}, saya ingin berkonsultasi mengenai pendaftaran dan skema keringanan biaya murid baru Kelas X TA 2026/2027.`,
                                        )}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-[#003B73] hover:bg-[#002855] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition-all active:scale-[0.98]"
                                    >
                                        <MessageCircle className="h-4 w-4 text-[#FBBF24]" />
                                        <span>Konsultasi via WhatsApp</span>
                                    </a>

                                    <SpmbLink
                                        to="/daftar"
                                        className="group min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-300 hover:border-[#003B73] bg-white px-6 py-3 text-xs sm:text-sm font-bold text-[#002855] transition-all active:scale-[0.98]"
                                    >
                                        <span>Isi Formulir Pendaftaran</span>
                                        <ChevronRight className="h-4 w-4 text-[#003B73] transition-transform duration-200 group-hover:translate-x-0.5" />
                                    </SpmbLink>
                                </div>
                            </div>

                            {/* Kolom Kanan: Avatar Siswa Transparan Pop-Out */}
                            <div className="md:col-span-5 lg:col-span-5 flex justify-center md:justify-end self-end">
                                <div className="relative md:-mt-20 md:-mb-11">
                                    <img
                                        src={CTA_STUDENT_CUTOUT_URL}
                                        alt="Duta Murid MA Muhammadiyah Kadudampit"
                                        className="h-64 sm:h-76 md:h-[340px] w-auto object-contain object-bottom drop-shadow-[0_14px_24px_rgba(0,40,85,0.14)] select-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </PublicShell>
    );
}

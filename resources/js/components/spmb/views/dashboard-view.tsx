import { motion } from 'framer-motion';
import {
    ArrowRight,
    Award,
    CheckCircle2,
    Clock,
    FileCheck2,
    Filter,
    Layers,
    Search,
    Settings2,
    UserCheck,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { AdminShell } from '@/components/spmb/admin-shell';
import { SpmbLink, useSpmbStore } from '@/data/mockStore';
import { AnimatedCountUp, DURATION, EASE_SMOOTH } from '@/lib/motion';
import {
    SCHOOL_INFO,
    formatRupiah,
    getBtqLevelLabel,
    getStatusMeta,
} from '@/utils/spmbLogic';

export function DashboardView() {
    const {
        academicYear,
        paths,
        applicants,
        flashMessage,
        clearFlashMessage,
    } = useSpmbStore();

    // Filter & Search State
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [pathFilter, setPathFilter] = useState<string>('all');

    // 4 KPI Inti Pasca-Revisi KP
    const totalCount = applicants.length;
    const totalQuota = academicYear.total_quota;
    const remainingQuota = Math.max(0, totalQuota - totalCount);
    const totalFillPct =
        totalQuota > 0
            ? Math.min(100, Math.round((totalCount / totalQuota) * 100))
            : 0;

    const pendingCount = applicants.filter(
        (a) => a.status === 'pending',
    ).length;
    const revisionCount = applicants.filter(
        (a) => a.status === 'revision',
    ).length;
    const verifiedCount = applicants.filter(
        (a) => a.status === 'verified',
    ).length;
    const acceptedCount = applicants.filter(
        (a) => a.status === 'accepted',
    ).length;

    // Filter Real-Time Daftar Pendaftar
    const filteredApplicants = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return applicants.filter((item) => {
            if (statusFilter !== 'all' && item.status !== statusFilter) {
                return false;
            }
            if (
                pathFilter !== 'all' &&
                item.registration_path_id !== Number(pathFilter)
            ) {
                return false;
            }
            if (!q) {
                return true;
            }
            return (
                item.full_name.toLowerCase().includes(q) ||
                item.nisn.toLowerCase().includes(q) ||
                item.registration_number.toLowerCase().includes(q) ||
                item.previous_school.toLowerCase().includes(q)
            );
        });
    }, [applicants, pathFilter, searchQuery, statusFilter]);

    const hasActiveFilter =
        searchQuery !== '' || statusFilter !== 'all' || pathFilter !== 'all';

    return (
        <AdminShell activeNav="dashboard">
            <div className="space-y-6 sm:space-y-7">
                {/* Header Panel Panitia */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-2xs">
                    <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F4F7FB] border border-[#003B73]/20 px-2.5 py-0.5 text-xs font-bold text-[#003B73]">
                                TA {academicYear.name} ·{' '}
                                {academicYear.wave_name}
                            </span>
                            <span className="text-xs text-slate-500 tabular-nums">
                                Daya Tampung: {academicYear.total_quota} Kursi
                            </span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold text-[#002855] leading-tight">
                            Dashboard Panitia SPMB — {SCHOOL_INFO.name}
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            Pantau keterisian kuota per jalur, periksa
                            kelengkapan berkas persyaratan, dan petakan kelas
                            asesmen BTQ calon murid baru.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <SpmbLink
                            to="/daftar"
                            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#003B73] hover:bg-[#002855] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors"
                        >
                            <UserPlus className="h-4 w-4 shrink-0 text-[#FBBF24]" />
                            <span>Buka Formulir Pendaftaran</span>
                        </SpmbLink>
                    </div>
                </div>

                {flashMessage && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center justify-between gap-3 text-xs sm:text-sm text-emerald-950">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span className="font-medium break-words">
                                {flashMessage}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={clearFlashMessage}
                            className="inline-flex min-h-[36px] shrink-0 items-center px-2 text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                        >
                            Tutup
                        </button>
                    </div>
                )}

                {/* 4 Kartu KPI Ringkas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {/* KPI 1: Total Pendaftar & Sisa Kuota */}
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                            <span>TOTAL PENDAFTAR & KUOTA</span>
                            <Users className="h-4 w-4 shrink-0 text-[#003B73]" />
                        </div>
                        <div className="flex items-baseline gap-2 tabular-nums">
                            <AnimatedCountUp
                                value={totalCount}
                                className="text-2xl sm:text-3xl font-extrabold text-[#002855]"
                            />
                            <span className="text-xs font-medium text-slate-500">
                                / {totalQuota} kursi
                            </span>
                        </div>
                        <p className="text-xs text-slate-600 tabular-nums">
                            Sisa kuota aktif:{' '}
                            <strong className="text-[#003B73]">
                                {remainingQuota} kursi
                            </strong>{' '}
                            ({totalFillPct}% terisi)
                        </p>
                    </div>

                    {/* KPI 2: Menunggu Verifikasi */}
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                            <span>MENUNGGU VERIFIKASI</span>
                            <Clock className="h-4 w-4 shrink-0 text-amber-500" />
                        </div>
                        <div className="flex items-baseline gap-2 tabular-nums">
                            <AnimatedCountUp
                                value={pendingCount}
                                className="text-2xl sm:text-3xl font-extrabold text-amber-700"
                            />
                            <span className="text-xs font-medium text-slate-500">
                                pendaftar
                            </span>
                        </div>
                        <p className="text-xs text-slate-600 tabular-nums">
                            Perlu revisi berkas:{' '}
                            <strong className="text-rose-700">
                                {revisionCount} pendaftar
                            </strong>
                        </p>
                    </div>

                    {/* KPI 3: Terverifikasi (Siap Asesmen BTQ) */}
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                            <span>SIAP ASESMEN BTQ</span>
                            <FileCheck2 className="h-4 w-4 shrink-0 text-[#003B73]" />
                        </div>
                        <div className="flex items-baseline gap-2 tabular-nums">
                            <AnimatedCountUp
                                value={verifiedCount}
                                className="text-2xl sm:text-3xl font-extrabold text-[#003B73]"
                            />
                            <span className="text-xs font-medium text-slate-500">
                                terverifikasi
                            </span>
                        </div>
                        <p className="text-xs text-slate-600">
                            Berkas lengkap & siap mengikuti pemetaan BTQ
                        </p>
                    </div>

                    {/* KPI 4: Diterima */}
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                            <span>RESMI DITERIMA</span>
                            <UserCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                        </div>
                        <div className="flex items-baseline gap-2 tabular-nums">
                            <AnimatedCountUp
                                value={acceptedCount}
                                className="text-2xl sm:text-3xl font-extrabold text-emerald-700"
                            />
                            <span className="text-xs font-medium text-slate-500">
                                murid baru
                            </span>
                        </div>
                        <p className="text-xs text-slate-600">
                            Telah lulus seleksi & mendapatkan rekomendasi kelas
                        </p>
                    </div>
                </div>

                {/* Ringkasan Keterisian Kuota per Jalur (Progress Bar Bersih & Responsif) */}
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-5 shadow-2xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <h2 className="text-base sm:text-lg font-bold text-[#002855] flex items-center gap-2">
                                <Layers className="h-4 w-4 shrink-0 text-[#003B73]" />
                                <span>
                                    Ringkasan Keterisian Kuota per Jalur
                                    Penerimaan
                                </span>
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Pemantauan daya tampung real-time untuk ketiga
                                jalur SPMB Tahun Ajaran {academicYear.name}
                            </p>
                        </div>
                        <span className="self-start sm:self-center inline-flex items-center rounded-full bg-[#F4F7FB] border border-[#E2E8F0] px-3 py-1 text-xs font-bold text-[#002855] tabular-nums">
                            Total Terisi: {totalCount} / {totalQuota} Kursi
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {paths.map((path) => {
                            const used = path.applicants_count;
                            const quota = path.quota;
                            const remaining = Math.max(0, quota - used);
                            const pct =
                                quota > 0
                                    ? Math.min(
                                          100,
                                          Math.round((used / quota) * 100),
                                      )
                                    : 0;

                            return (
                                <div
                                    key={path.id}
                                    className="rounded-xl border border-[#E2E8F0] bg-[#FAFAF8] p-4 space-y-3"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="text-sm font-bold text-[#002855] leading-snug">
                                                {path.name}
                                            </div>
                                            <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                                                {path.discount_percent === 100
                                                    ? 'Beasiswa Penuh 100% (Gratis)'
                                                    : path.discount_percent > 0
                                                      ? `Potongan Jalur ${path.discount_percent}%`
                                                      : `Biaya Dasar ${formatRupiah(path.base_fee)}`}
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-md bg-[#003B73]/10 px-2 py-0.5 text-[11px] font-bold text-[#003B73] tabular-nums">
                                            {pct}%
                                        </span>
                                    </div>

                                    <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${pct}%` }}
                                            transition={{
                                                duration: 0.7,
                                                ease: EASE_SMOOTH,
                                            }}
                                            className="h-full rounded-full bg-[#003B73]"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between text-xs tabular-nums">
                                        <span className="text-slate-600">
                                            Terdaftar:{' '}
                                            <strong className="text-[#002855]">
                                                {used}
                                            </strong>{' '}
                                            / {quota}
                                        </span>
                                        <span className="font-semibold text-emerald-700">
                                            Sisa {remaining} kursi
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Filter & Daftar Pendaftar (Dual-View Responsif: Tabel Desktop + Kartu Mobile) */}
                <div
                    id="daftar-pendaftar"
                    className="scroll-mt-20 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden shadow-2xs"
                >
                    <div className="p-5 sm:p-6 border-b border-[#E2E8F0] space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base sm:text-lg font-bold text-[#002855] tabular-nums">
                                    Daftar Calon Murid Baru (
                                    {filteredApplicants.length} Data)
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Pilih tombol <strong>Kelola</strong> untuk
                                    memeriksa berkas persyaratan dan menetapkan
                                    pemetaan asesmen BTQ.
                                </p>
                            </div>
                            {hasActiveFilter && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setStatusFilter('all');
                                        setPathFilter('all');
                                    }}
                                    className="self-start sm:self-center inline-flex min-h-[36px] items-center text-xs font-semibold text-[#00509D] hover:underline cursor-pointer"
                                >
                                    Reset Semua Filter
                                </button>
                            )}
                        </div>

                        {/* Gliding Active Pill Filter Status */}
                        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#F4F7FB] p-1.5 border border-[#E2E8F0]">
                            {(
                                [
                                    ['all', `Semua (${totalCount})`],
                                    ['pending', `Menunggu (${pendingCount})`],
                                    [
                                        'verified',
                                        `Terverifikasi (${verifiedCount})`,
                                    ],
                                    ['accepted', `Diterima (${acceptedCount})`],
                                    [
                                        'revision',
                                        `Perlu Revisi (${revisionCount})`,
                                    ],
                                ] as const
                            ).map(([stVal, stLabel]) => {
                                const isActive = statusFilter === stVal;
                                return (
                                    <button
                                        key={stVal}
                                        type="button"
                                        onClick={() => setStatusFilter(stVal)}
                                        className={`relative min-h-[38px] rounded-md px-3 py-1.5 text-xs font-bold tabular-nums transition-colors duration-200 cursor-pointer ${
                                            isActive
                                                ? 'text-white'
                                                : 'text-slate-600 hover:text-[#002855]'
                                        }`}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId="adminStatusFilterPill"
                                                transition={{
                                                    duration: DURATION.tab,
                                                    ease: EASE_SMOOTH,
                                                }}
                                                className="absolute inset-0 rounded-md bg-[#003B73] shadow-2xs"
                                            />
                                        )}
                                        <span className="relative z-10">
                                            {stLabel}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Baris Pencarian Real-time + Dropdown Filter Jalur & Status */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                            <div className="sm:col-span-2 lg:col-span-6 relative">
                                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder="Cari Nama, NISN, No. Pendaftaran, atau Asal Sekolah..."
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    className="w-full min-h-[44px] rounded-lg border border-slate-300 pl-9 pr-9 py-2.5 text-xs sm:text-sm focus:border-[#003B73] focus:outline-none focus:ring-2 focus:ring-[#003B73]/20"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        aria-label="Bersihkan pencarian"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:text-slate-600 cursor-pointer"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            <div className="lg:col-span-3">
                                <select
                                    aria-label="Filter Jalur Pendaftaran"
                                    value={pathFilter}
                                    onChange={(e) =>
                                        setPathFilter(e.target.value)
                                    }
                                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm focus:border-[#003B73] focus:outline-none"
                                >
                                    <option value="all">
                                        Semua Jalur Pendaftaran
                                    </option>
                                    {paths.map((p) => (
                                        <option key={p.id} value={String(p.id)}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="lg:col-span-3">
                                <select
                                    aria-label="Filter Status Pendaftar"
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value)
                                    }
                                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm focus:border-[#003B73] focus:outline-none"
                                >
                                    <option value="all">
                                        Semua Status Seleksi
                                    </option>
                                    <option value="pending">
                                        Menunggu Verifikasi
                                    </option>
                                    <option value="verified">
                                        Terverifikasi (Siap BTQ)
                                    </option>
                                    <option value="accepted">
                                        Diterima Sebagai Murid
                                    </option>
                                    <option value="revision">
                                        Perlu Revisi Berkas
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* State Kosong */}
                    {filteredApplicants.length === 0 ? (
                        <div className="px-6 py-12 text-center text-slate-500">
                            <Filter className="h-8 w-8 mx-auto mb-2.5 text-slate-400" />
                            <p className="text-sm font-semibold text-slate-700">
                                Tidak ada pendaftar yang sesuai dengan kata
                                kunci atau filter.
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                                Coba ubah kata kunci pencarian atau pilih semua
                                status dan jalur.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* TAMPILAN DESKTOP (md:block): Tabel Rapi Proporsional */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                    <thead>
                                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-slate-600">
                                            <th className="px-5 py-3.5">
                                                Identitas & Asal Sekolah
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Jalur Penerimaan
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Berkas Valid
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Biaya Akhir
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Pemetaan BTQ
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Status
                                            </th>
                                            <th className="px-5 py-3.5 text-right">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E2E8F0]">
                                        {filteredApplicants.map((item) => {
                                            const pathObj = paths.find(
                                                (p) =>
                                                    p.id ===
                                                    item.registration_path_id,
                                            );
                                            const validDocs =
                                                item.documents.filter(
                                                    (d) =>
                                                        d.verification_status ===
                                                        'valid',
                                                ).length;
                                            const totalDocs =
                                                item.documents.length;
                                            const docPct =
                                                totalDocs > 0
                                                    ? Math.round(
                                                          (validDocs /
                                                              totalDocs) *
                                                              100,
                                                      )
                                                    : 0;
                                            const stMeta = getStatusMeta(
                                                item.status,
                                            );

                                            return (
                                                <tr
                                                    key={item.id}
                                                    className="hover:bg-[#F8FAFC]/80 transition-colors"
                                                >
                                                    <td className="px-5 py-4 align-top">
                                                        <div className="font-bold text-[#002855]">
                                                            {item.full_name}
                                                        </div>
                                                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                                                            <span className="font-mono font-semibold text-[#003B73]">
                                                                {
                                                                    item.registration_number
                                                                }
                                                            </span>{' '}
                                                            · NISN {item.nisn}
                                                        </div>
                                                        <div className="text-xs text-slate-600 mt-0.5">
                                                            {
                                                                item.previous_school
                                                            }
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-4 align-top">
                                                        <div className="font-semibold text-slate-800">
                                                            {pathObj?.short_name ??
                                                                '-'}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                                                            Potongan total:{' '}
                                                            <strong className="text-emerald-700">
                                                                {
                                                                    item.discount_percent
                                                                }
                                                                %
                                                            </strong>
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-4 align-top">
                                                        <div className="w-28 space-y-1.5">
                                                            <div className="flex items-center justify-between text-xs tabular-nums">
                                                                <span className="font-bold text-[#002855]">
                                                                    {validDocs}/
                                                                    {totalDocs}
                                                                </span>
                                                                <span className="text-[11px] text-slate-500">
                                                                    {docPct}%
                                                                </span>
                                                            </div>
                                                            <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                                                                <div
                                                                    className="h-full rounded-full bg-[#003B73] transition-all duration-300"
                                                                    style={{
                                                                        width: `${docPct}%`,
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-4 align-top tabular-nums">
                                                        <div className="font-bold text-[#002855]">
                                                            {item.final_fee ===
                                                            0
                                                                ? 'GRATIS (Rp 0)'
                                                                : formatRupiah(
                                                                      item.final_fee,
                                                                  )}
                                                        </div>
                                                        {item.final_fee > 0 && (
                                                            <div className="text-[11px] text-slate-500 mt-0.5">
                                                                Skema{' '}
                                                                {
                                                                    item.installment_months
                                                                }
                                                                x angsuran
                                                            </div>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-4 align-top">
                                                        {item.assessment ? (
                                                            <div className="space-y-0.5">
                                                                <div className="text-xs font-bold text-[#002855]">
                                                                    {
                                                                        item
                                                                            .assessment
                                                                            .recommended_class
                                                                    }
                                                                </div>
                                                                <div className="text-[11px] text-slate-600 tabular-nums">
                                                                    Nilai{' '}
                                                                    <strong>
                                                                        {
                                                                            item
                                                                                .assessment
                                                                                .final_score
                                                                        }
                                                                    </strong>{' '}
                                                                    · BTQ{' '}
                                                                    {getBtqLevelLabel(
                                                                        item
                                                                            .assessment
                                                                            .btq_level,
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">
                                                                Belum dinilai
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-4 align-top">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${stMeta.badgeClass}`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${stMeta.dotClass}`}
                                                            />
                                                            {stMeta.shortLabel}
                                                        </span>
                                                    </td>

                                                    <td className="px-5 py-4 align-top text-right">
                                                        <SpmbLink
                                                            to={`/admin/applicants/${item.id}`}
                                                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#003B73] hover:bg-[#002855] px-3.5 py-2 text-xs font-bold text-white transition-colors"
                                                        >
                                                            <Settings2 className="h-3.5 w-3.5" />
                                                            <span>Kelola</span>
                                                        </SpmbLink>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* TAMPILAN MOBILE (md:hidden): Applicant Cards Terstruktur & Bebas Overflow */}
                            <div className="md:hidden divide-y divide-[#E2E8F0]">
                                {filteredApplicants.map((item) => {
                                    const pathObj = paths.find(
                                        (p) =>
                                            p.id === item.registration_path_id,
                                    );
                                    const validDocs = item.documents.filter(
                                        (d) =>
                                            d.verification_status === 'valid',
                                    ).length;
                                    const totalDocs = item.documents.length;
                                    const docPct =
                                        totalDocs > 0
                                            ? Math.round(
                                                  (validDocs / totalDocs) * 100,
                                              )
                                            : 0;
                                    const stMeta = getStatusMeta(item.status);

                                    return (
                                        <div
                                            key={item.id}
                                            className="p-4 sm:p-5 space-y-3.5 bg-white"
                                        >
                                            {/* Baris Atas: Nomor Pendaftaran & Status */}
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="rounded-md bg-[#002855] px-2.5 py-1 font-mono text-xs font-bold text-[#FBBF24] tabular-nums">
                                                    {item.registration_number}
                                                </span>
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${stMeta.badgeClass}`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${stMeta.dotClass}`}
                                                    />
                                                    {stMeta.shortLabel}
                                                </span>
                                            </div>

                                            {/* Identitas Calon Murid */}
                                            <div className="space-y-0.5">
                                                <h3 className="text-base font-bold text-[#002855] break-words">
                                                    {item.full_name}
                                                </h3>
                                                <p className="text-xs text-slate-600 break-words tabular-nums">
                                                    NISN{' '}
                                                    <strong className="font-mono text-slate-800">
                                                        {item.nisn}
                                                    </strong>{' '}
                                                    · {item.previous_school}
                                                </p>
                                            </div>

                                            {/* Grid Ringkasan Jalur & Biaya */}
                                            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#FAFAF8] p-3 text-xs">
                                                <div className="min-w-0">
                                                    <div className="text-[11px] text-slate-500">
                                                        Jalur Penerimaan
                                                    </div>
                                                    <div className="font-bold text-[#002855] mt-0.5 break-words">
                                                        {pathObj?.short_name ??
                                                            '-'}
                                                    </div>
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-[11px] text-slate-500">
                                                        Estimasi Biaya Akhir
                                                    </div>
                                                    <div className="font-bold text-[#003B73] mt-0.5 tabular-nums break-words">
                                                        {item.final_fee === 0
                                                            ? 'GRATIS (Rp 0)'
                                                            : formatRupiah(
                                                                  item.final_fee,
                                                              )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Progres Berkas Valid */}
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between text-xs tabular-nums">
                                                    <span className="text-slate-600">
                                                        Kelengkapan Berkas Valid
                                                    </span>
                                                    <span className="font-bold text-[#002855]">
                                                        {validDocs}/{totalDocs}{' '}
                                                        Dokumen ({docPct}%)
                                                    </span>
                                                </div>
                                                <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-[#003B73]"
                                                        style={{
                                                            width: `${docPct}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Info Pemetaan BTQ */}
                                            <div className="rounded-lg bg-[#F4F7FB] border border-[#E2E8F0] px-3 py-2 text-xs flex items-start gap-2">
                                                <Award className="h-4 w-4 text-[#003B73] shrink-0 mt-0.5" />
                                                {item.assessment ? (
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-[#002855] break-words">
                                                            {
                                                                item.assessment
                                                                    .recommended_class
                                                            }
                                                        </div>
                                                        <div className="text-[11px] text-slate-600 tabular-nums">
                                                            Nilai Akhir{' '}
                                                            {
                                                                item.assessment
                                                                    .final_score
                                                            }{' '}
                                                            · BTQ{' '}
                                                            {getBtqLevelLabel(
                                                                item.assessment
                                                                    .btq_level,
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-600">
                                                        Pemetaan asesmen BTQ
                                                        belum diinput panitia
                                                    </span>
                                                )}
                                            </div>

                                            {/* Tombol Aksi Lebar Penuh Mobile */}
                                            <SpmbLink
                                                to={`/admin/applicants/${item.id}`}
                                                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#003B73] hover:bg-[#002855] px-4 py-2.5 text-xs font-bold text-white transition-colors"
                                            >
                                                <span>
                                                    Kelola Berkas & Pemetaan BTQ
                                                </span>
                                                <ArrowRight className="h-4 w-4 text-[#FBBF24]" />
                                            </SpmbLink>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </AdminShell>
    );
}

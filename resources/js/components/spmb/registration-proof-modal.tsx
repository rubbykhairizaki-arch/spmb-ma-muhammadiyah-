import { AnimatePresence, motion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import React from 'react';
import { MuhammadiyahSunLogo } from '@/components/spmb/muhammadiyah-emblem';
import { modalBackdropVariants, modalContentVariants } from '@/lib/motion';
import type { Applicant, RegistrationPath } from '@/types/spmb';
import {
    SCHOOL_INFO,
    formatDateIndo,
    formatRupiah,
    getBtqLevelLabel,
    getDocStatusMeta,
    getStatusMeta,
} from '@/utils/spmbLogic';

interface RegistrationProofModalProps {
    applicant: Applicant;
    path: RegistrationPath | undefined;
    academicYearName?: string;
    open: boolean;
    onClose: () => void;
}

export function RegistrationProofModal({
    applicant,
    path,
    academicYearName = '2026/2027',
    open,
    onClose,
}: RegistrationProofModalProps) {
    const monthlyInstallment =
        applicant.final_fee > 0
            ? Math.ceil(
                  applicant.final_fee /
                      Math.max(1, applicant.installment_months),
              )
            : 0;
    const statusMeta = getStatusMeta(applicant.status);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    variants={modalBackdropVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/65 p-3 sm:p-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Pratinjau Bukti Pendaftaran Resmi"
                    onClick={onClose}
                >
                    <motion.div
                        variants={modalContentVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-[#E2E8F0] my-3 sm:my-4 overflow-hidden"
                    >
                        {/* Toolbar Aksi */}
                        <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-[#002855] px-4 sm:px-6 py-3.5 text-white">
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold truncate">
                                    Pratinjau Bukti Pendaftaran Resmi (A4)
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-300">
                                    Klik Cetak / Simpan PDF untuk menyimpan
                                    surat resmi ini.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => window.print()}
                                    className="min-h-[38px] inline-flex items-center gap-2 rounded-full bg-[#F59E0B] hover:bg-[#FBBF24] px-4 py-2 text-xs font-bold text-[#002855] transition-colors cursor-pointer"
                                >
                                    <Printer className="h-4 w-4" />
                                    <span>Cetak / Simpan PDF</span>
                                </motion.button>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors cursor-pointer"
                                    aria-label="Tutup pratinjau"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Lembar Surat Resmi */}
                        <div
                            id="spmb-print-root"
                            className="bg-white p-5 sm:p-10 text-slate-900 text-[12.5px] sm:text-[13px] leading-relaxed overflow-x-auto"
                        >
                            {/* Kop Surat Persyarikatan */}
                            <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 border-b-4 border-double border-slate-900 pb-4 text-center">
                                <MuhammadiyahSunLogo
                                    className="h-14 w-14 sm:h-16 sm:w-16 shrink-0"
                                    coreFill="#002855"
                                />
                                <div className="flex-1 sm:pr-12">
                                    <p className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-700">
                                        {SCHOOL_INFO.foundation}
                                    </p>
                                    <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                                        {SCHOOL_INFO.council}
                                    </p>
                                    <h1 className="text-base sm:text-xl font-extrabold uppercase tracking-tight text-[#002855] mt-0.5">
                                        MADRASAH ALIYAH MUHAMMADIYAH KADUDAMPIT
                                    </h1>
                                    <p className="text-[10.5px] sm:text-[11px] text-slate-600 mt-0.5">
                                        {SCHOOL_INFO.fullAddress} · WhatsApp:{' '}
                                        {SCHOOL_INFO.whatsappDisplay}
                                    </p>
                                    <p className="text-[10px] text-slate-500 tabular-nums">
                                        NSM: {SCHOOL_INFO.nsm} · NPSN:{' '}
                                        {SCHOOL_INFO.npsn} · Email:{' '}
                                        {SCHOOL_INFO.email}
                                    </p>
                                </div>
                            </div>

                            {/* Judul Surat & Nomor Pendaftaran */}
                            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
                                <div>
                                    <h2 className="text-sm sm:text-base font-bold uppercase text-[#002855]">
                                        Tanda Bukti Pendaftaran Murid Baru
                                    </h2>
                                    <p className="text-xs text-slate-600">
                                        Tahun Ajaran {academicYearName} ·{' '}
                                        {SCHOOL_INFO.name}
                                    </p>
                                </div>
                                <div className="sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-[#E2E8F0] tabular-nums">
                                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                        Nomor Pendaftaran Resmi
                                    </div>
                                    <div className="text-base sm:text-lg font-extrabold tracking-wide text-[#002855] font-mono">
                                        {applicant.registration_number}
                                    </div>
                                    <div className="text-[11px] font-semibold text-slate-700">
                                        Status:{' '}
                                        {statusMeta.shortLabel.toUpperCase()}
                                    </div>
                                </div>
                            </div>

                            {/* Bagian I: Biodata Calon Murid */}
                            <div className="mt-5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-[#002855] mb-2">
                                    I. Identitas Calon Murid & Orang Tua / Wali
                                </h3>
                                <table className="w-full border-collapse border border-slate-300 text-xs">
                                    <tbody>
                                        <tr className="border-b border-slate-200">
                                            <td className="w-1/3 bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Nama Lengkap Calon Murid
                                            </td>
                                            <td className="px-3 py-2 font-bold text-slate-900">
                                                {applicant.full_name} (
                                                {applicant.gender === 'L'
                                                    ? 'Laki-laki'
                                                    : 'Perempuan'}
                                                )
                                            </td>
                                        </tr>
                                        <tr className="border-b border-slate-200">
                                            <td className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                NISN (10 Digit)
                                            </td>
                                            <td className="px-3 py-2 font-mono font-semibold tabular-nums">
                                                {applicant.nisn}
                                            </td>
                                        </tr>
                                        <tr className="border-b border-slate-200">
                                            <td className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Tempat, Tanggal Lahir
                                            </td>
                                            <td className="px-3 py-2">
                                                {applicant.birth_place},{' '}
                                                {formatDateIndo(
                                                    applicant.birth_date,
                                                )}
                                            </td>
                                        </tr>
                                        <tr className="border-b border-slate-200">
                                            <td className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Asal Sekolah (SMP / MTs)
                                            </td>
                                            <td className="px-3 py-2">
                                                {applicant.previous_school}
                                                {applicant.average_report_score
                                                    ? ` (Rata-rata Rapor: ${applicant.average_report_score})`
                                                    : ''}
                                            </td>
                                        </tr>
                                        <tr className="border-b border-slate-200">
                                            <td className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Nama Orang Tua / Wali
                                            </td>
                                            <td className="px-3 py-2 tabular-nums">
                                                {applicant.parent_name} ·
                                                WhatsApp:{' '}
                                                {applicant.whatsapp_number}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Alamat Tempat Tinggal
                                            </td>
                                            <td className="px-3 py-2">
                                                {applicant.address}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            {/* Bagian II: Rincian Jalur & Biaya */}
                            <div className="mt-5">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-[#002855] mb-2">
                                    II. Jalur Pendaftaran & Rincian Biaya
                                    Otomatis
                                </h3>
                                <table className="w-full border-collapse border border-slate-300 text-xs tabular-nums">
                                    <tbody>
                                        <tr className="border-b border-slate-200">
                                            <td className="w-1/3 bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Jalur & Keringanan Terdaftar
                                            </td>
                                            <td className="px-3 py-2 font-semibold text-[#002855]">
                                                {path?.name ?? 'Jalur Reguler'}
                                                {applicant.is_orphan
                                                    ? ' + Keringanan Yatim/Piatu'
                                                    : ''}
                                                {applicant.has_sibling_here
                                                    ? ' + Keringanan Saudara Kandung'
                                                    : ''}
                                            </td>
                                        </tr>
                                        <tr className="border-b border-slate-200">
                                            <td className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Biaya Dasar Daftar Ulang
                                            </td>
                                            <td className="px-3 py-2">
                                                {formatRupiah(
                                                    applicant.base_fee,
                                                )}
                                            </td>
                                        </tr>
                                        <tr className="border-b border-slate-200">
                                            <td className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Total Potongan / Beasiswa (
                                                {applicant.discount_percent}%)
                                            </td>
                                            <td className="px-3 py-2 text-emerald-700 font-semibold">
                                                -{' '}
                                                {formatRupiah(
                                                    applicant.discount_amount,
                                                )}
                                            </td>
                                        </tr>
                                        <tr className="border-b border-slate-200">
                                            <td className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Total Biaya Akhir Daftar Ulang
                                            </td>
                                            <td className="px-3 py-2 font-extrabold text-[#002855]">
                                                {applicant.final_fee === 0
                                                    ? 'GRATIS (Rp 0 — Beasiswa Penuh)'
                                                    : formatRupiah(
                                                          applicant.final_fee,
                                                      )}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 border-r border-slate-200">
                                                Skema Rencana Pembayaran
                                            </td>
                                            <td className="px-3 py-2">
                                                {applicant.final_fee === 0
                                                    ? 'Bebas Angsuran Biaya Masuk'
                                                    : applicant.installment_months ===
                                                        1
                                                      ? `Pembayaran Lunas 1x (${formatRupiah(applicant.final_fee)})`
                                                      : `Angsuran ${applicant.installment_months}x Bulan @ ${formatRupiah(monthlyInstallment)} / bulan`}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            {/* Bagian III: Checklist Dokumen & Pemetaan BTQ */}
                            <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-4">
                                <div
                                    className={
                                        applicant.assessment
                                            ? 'sm:col-span-7'
                                            : 'sm:col-span-12'
                                    }
                                >
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#002855] mb-2">
                                        III. Status Kelengkapan Berkas
                                    </h3>
                                    <table className="w-full border-collapse border border-slate-300 text-xs">
                                        <thead>
                                            <tr className="bg-slate-100 border-b border-slate-300 text-left">
                                                <th className="px-2.5 py-1.5 font-semibold">
                                                    Dokumen Persyaratan
                                                </th>
                                                <th className="px-2.5 py-1.5 font-semibold w-28">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {applicant.documents.map((doc) => (
                                                <tr
                                                    key={doc.id}
                                                    className="border-b border-slate-200 last:border-b-0"
                                                >
                                                    <td className="px-2.5 py-1.5">
                                                        {doc.document_type}
                                                    </td>
                                                    <td className="px-2.5 py-1.5 font-semibold">
                                                        {
                                                            getDocStatusMeta(
                                                                doc.verification_status,
                                                            ).label
                                                        }
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {applicant.assessment && (
                                    <div className="sm:col-span-5">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#002855] mb-2">
                                            IV. Hasil Pemetaan Asesmen BTQ
                                        </h3>
                                        <div className="border border-slate-300 rounded-lg p-3 bg-slate-50 space-y-2 text-xs tabular-nums">
                                            <div className="flex justify-between">
                                                <span className="text-slate-600">
                                                    Nilai Akhir Gabungan:
                                                </span>
                                                <span className="font-bold text-[#002855]">
                                                    {
                                                        applicant.assessment
                                                            .final_score
                                                    }{' '}
                                                    / 100
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-600">
                                                    Kategori BTQ:
                                                </span>
                                                <span className="font-semibold">
                                                    {getBtqLevelLabel(
                                                        applicant.assessment
                                                            .btq_level,
                                                    )}
                                                </span>
                                            </div>
                                            <div className="pt-1.5 border-t border-slate-200">
                                                <div className="text-[11px] text-slate-500">
                                                    Rekomendasi Kelas:
                                                </div>
                                                <div className="font-bold text-[#002855] mt-0.5">
                                                    {
                                                        applicant.assessment
                                                            .recommended_class
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="mt-6 pt-3 border-t border-slate-200 text-[11px] text-slate-600">
                                <p>
                                    * Simpan tanda bukti ini dan tunjukkan saat
                                    mengikuti asesmen pemetaan BTQ atau
                                    konfirmasi daftar ulang di{' '}
                                    {SCHOOL_INFO.name} (
                                    {SCHOOL_INFO.serviceHours}).
                                </p>
                            </div>

                            <div className="mt-7 grid grid-cols-2 gap-6 sm:gap-8 text-xs text-center">
                                <div>
                                    <p className="text-slate-600">
                                        Orang Tua / Wali Calon Murid,
                                    </p>
                                    <div className="h-16" />
                                    <p className="font-bold text-slate-900 underline underline-offset-4">
                                        {applicant.parent_name}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-slate-600">
                                        Kadudampit,{' '}
                                        {formatDateIndo(applicant.created_at)}
                                    </p>
                                    <p className="text-slate-600">
                                        Ketua Panitia SPMB,
                                    </p>
                                    <div className="h-12" />
                                    <p className="font-bold text-slate-900 underline underline-offset-4">
                                        Ust. H. Dadang Suherman, S.Ag.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

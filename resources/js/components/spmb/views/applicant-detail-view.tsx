import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowLeft,
    Award,
    CheckCircle2,
    Eye,
    FileCheck2,
    FileText,
    FolderOpen,
    MessageCircle,
    Printer,
    Save,
    ShieldCheck,
    Sparkles,
    X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AdminShell } from '@/components/spmb/admin-shell';
import { RegistrationProofModal } from '@/components/spmb/registration-proof-modal';
import { SpmbLink, useSpmbStore } from '@/data/mockStore';
import {
    DURATION,
    EASE_SMOOTH,
    modalBackdropVariants,
    modalContentVariants,
} from '@/lib/motion';
import type {
    ApplicantDocument,
    ApplicantStatus,
    DocumentVerificationStatus,
} from '@/types/spmb';
import {
    SCHOOL_INFO,
    evaluateBtqPlacement,
    formatDateIndo,
    formatRupiah,
    getDocStatusMeta,
    getStatusMeta,
} from '@/utils/spmbLogic';

interface DocDraft {
    verification_status: DocumentVerificationStatus;
    notes: string;
}

export function ApplicantDetailView({ applicantId }: { applicantId: number }) {
    const {
        academicYear,
        getApplicantById,
        getPathById,
        verifyDocument,
        updateApplicantStatus,
        saveAssessment,
        flashMessage,
        clearFlashMessage,
    } = useSpmbStore();

    const applicant = getApplicantById(applicantId);

    const [proofModalOpen, setProofModalOpen] = useState<boolean>(false);
    const [previewDoc, setPreviewDoc] = useState<ApplicantDocument | null>(
        null,
    );

    // State Draft Verifikasi per Dokumen
    const [docDrafts, setDocDrafts] = useState<Record<number, DocDraft>>({});

    // State Panel Input Nilai & Pemetaan Asesmen BTQ Otomatis
    const [academicScore, setAcademicScore] = useState<number>(80);
    const [btqScore, setBtqScore] = useState<number>(75);
    const [interviewScore, setInterviewScore] = useState<number>(85);
    const [assessmentNotes, setAssessmentNotes] = useState<string>('');
    const [markAccepted, setMarkAccepted] = useState<boolean>(true);

    useEffect(() => {
        if (!applicant) {
            return;
        }
        const nextDrafts: Record<number, DocDraft> = {};
        for (const doc of applicant.documents) {
            nextDrafts[doc.id] = {
                verification_status: doc.verification_status,
                notes: doc.notes ?? '',
            };
        }
        setDocDrafts(nextDrafts);

        if (applicant.assessment) {
            setAcademicScore(applicant.assessment.academic_score);
            setBtqScore(applicant.assessment.btq_score);
            setInterviewScore(applicant.assessment.interview_score);
            setAssessmentNotes(applicant.assessment.notes ?? '');
            setMarkAccepted(applicant.status === 'accepted');
        } else if (applicant.average_report_score) {
            setAcademicScore(Math.round(applicant.average_report_score));
        }
    }, [applicant]);

    if (!applicant) {
        return (
            <AdminShell activeNav="applicants">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 sm:p-10 text-center space-y-4">
                    <h1 className="text-lg font-bold text-[#002855]">
                        Data Pendaftar Tidak Ditemukan
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-600">
                        Calon murid dengan ID #{applicantId} tidak ditemukan
                        pada penyimpanan saat ini.
                    </p>
                    <SpmbLink
                        to="/dashboard"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#003B73] px-4 py-2.5 text-xs font-bold text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Kembali ke Dashboard Panitia</span>
                    </SpmbLink>
                </div>
            </AdminShell>
        );
    }

    const path = getPathById(applicant.registration_path_id);
    const statusMeta = getStatusMeta(applicant.status);
    const monthlyInstallment =
        applicant.final_fee > 0
            ? Math.ceil(
                  applicant.final_fee /
                      Math.max(1, applicant.installment_months),
              )
            : 0;

    // Live Preview Rumus Pemetaan Asesmen BTQ Otomatis (IPO Inti Modul 3)
    const liveEvaluation = evaluateBtqPlacement(
        academicScore,
        btqScore,
        interviewScore,
    );

    const handleStatusChange = (newStatus: ApplicantStatus) => {
        const res = updateApplicantStatus(applicant.id, newStatus);
        toast.success(res.message);
    };

    const updateDocDraft = (docId: number, patch: Partial<DocDraft>) => {
        setDocDrafts((prev) => ({
            ...prev,
            [docId]: {
                ...(prev[docId] ?? {
                    verification_status: 'missing',
                    notes: '',
                }),
                ...patch,
            },
        }));
    };

    const handleSaveDocVerification = (docId: number) => {
        const draft = docDrafts[docId];
        if (!draft) {
            return;
        }
        const res = verifyDocument(applicant.id, docId, {
            verification_status: draft.verification_status,
            notes: draft.notes,
        });
        toast.success(res.message);
    };

    const handleSaveAssessmentSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        const res = saveAssessment(applicant.id, {
            academic_score: academicScore,
            btq_score: btqScore,
            interview_score: interviewScore,
            notes: assessmentNotes,
            mark_accepted: markAccepted,
        });
        toast.success(res.message);
    };

    const parentWaClean = applicant.whatsapp_number.startsWith('0')
        ? `62${applicant.whatsapp_number.slice(1)}`
        : applicant.whatsapp_number;

    return (
        <AdminShell activeNav="applicants">
            <div className="space-y-6">
                {/* Navigasi Atas & Aksi Utama */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <SpmbLink
                        to="/dashboard"
                        className="inline-flex min-h-[44px] items-center gap-2 text-xs sm:text-sm font-bold text-[#003B73] hover:text-[#002855]"
                    >
                        <ArrowLeft className="h-4 w-4 shrink-0" />
                        <span>Kembali ke Daftar Pendaftar</span>
                    </SpmbLink>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <a
                            href={`https://wa.me/${parentWaClean}?text=${encodeURIComponent(
                                `Assalamu'alaikum Bapak/Ibu ${applicant.parent_name}, kami dari Panitia SPMB ${SCHOOL_INFO.name} menginformasikan perkembangan pendaftaran ananda ${applicant.full_name} (${applicant.registration_number}).`,
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-bold text-emerald-900 transition-colors"
                        >
                            <MessageCircle className="h-4 w-4 shrink-0 text-emerald-700" />
                            <span>Hubungi Orang Tua</span>
                        </a>
                        <button
                            type="button"
                            onClick={() => setProofModalOpen(true)}
                            className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg bg-[#002855] hover:bg-[#003B73] px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                        >
                            <Printer className="h-4 w-4 shrink-0 text-[#FBBF24]" />
                            <span>Cetak Bukti Pendaftaran</span>
                        </button>
                    </div>
                </div>

                {flashMessage && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center justify-between gap-3 text-xs sm:text-sm text-emerald-950">
                        <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span className="break-words">{flashMessage}</span>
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

                {/* Kartu Ringkasan Profil, Biaya Otomatis & Kontrol Status Cepat */}
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-6 shadow-2xs">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-[#E2E8F0]">
                        <div className="space-y-2 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-md bg-[#002855] px-2.5 py-1 text-xs font-mono font-bold text-[#FBBF24] tabular-nums">
                                    {applicant.registration_number}
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${statusMeta.badgeClass}`}
                                >
                                    <span
                                        className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`}
                                    />
                                    {statusMeta.label}
                                </span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-bold text-[#002855] break-words">
                                {applicant.full_name}{' '}
                                <span className="text-sm font-medium text-slate-500">
                                    (
                                    {applicant.gender === 'L'
                                        ? 'Laki-laki'
                                        : 'Perempuan'}
                                    )
                                </span>
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-600 break-words tabular-nums">
                                NISN:{' '}
                                <strong className="font-mono text-slate-900">
                                    {applicant.nisn}
                                </strong>{' '}
                                · Asal Sekolah:{' '}
                                <strong className="text-slate-900">
                                    {applicant.previous_school}
                                </strong>
                            </p>
                        </div>

                        {/* Kontrol Cepat Status Pendaftar */}
                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2 shrink-0">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                <ShieldCheck className="h-3.5 w-3.5 text-[#003B73]" />
                                <span>Kontrol Ubah Status Cepat</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {(
                                    [
                                        ['pending', 'Menunggu'],
                                        ['verified', 'Terverifikasi'],
                                        ['accepted', 'Diterima'],
                                        ['revision', 'Revisi'],
                                    ] as const
                                ).map(([stKey, stLabel]) => {
                                    const active = applicant.status === stKey;
                                    return (
                                        <button
                                            key={stKey}
                                            type="button"
                                            onClick={() =>
                                                handleStatusChange(stKey)
                                            }
                                            className={`relative min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors duration-200 cursor-pointer ${
                                                active
                                                    ? 'text-white'
                                                    : 'bg-white border border-[#E2E8F0] text-slate-700 hover:border-[#003B73]'
                                            }`}
                                        >
                                            {active && (
                                                <motion.span
                                                    layoutId="detailApplicantStatusPill"
                                                    transition={{
                                                        duration: DURATION.tab,
                                                        ease: EASE_SMOOTH,
                                                    }}
                                                    className="absolute inset-0 rounded-lg bg-[#003B73] shadow-2xs"
                                                />
                                            )}
                                            <span className="relative z-10">
                                                {stLabel}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Grid Biodata Lengkap & Rincian Biaya Otomatis */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                            <div>
                                <div className="text-xs text-slate-500">
                                    Tempat, Tanggal Lahir
                                </div>
                                <div className="font-semibold text-slate-900 mt-0.5 break-words">
                                    {applicant.birth_place},{' '}
                                    {formatDateIndo(applicant.birth_date)}
                                </div>
                            </div>
                            <div>
                                <div className="text-xs text-slate-500">
                                    Rata-rata Nilai Rapor SMP/MTs
                                </div>
                                <div className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                                    {applicant.average_report_score ??
                                        'Belum diisi'}
                                </div>
                            </div>
                            <div>
                                <div className="text-xs text-slate-500">
                                    Nama Orang Tua / Wali
                                </div>
                                <div className="font-semibold text-slate-900 mt-0.5 break-words">
                                    {applicant.parent_name}
                                </div>
                            </div>
                            <div>
                                <div className="text-xs text-slate-500">
                                    Nomor WhatsApp Aktif
                                </div>
                                <div className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                                    {applicant.whatsapp_number}
                                </div>
                            </div>
                            <div className="sm:col-span-2">
                                <div className="text-xs text-slate-500">
                                    Alamat Lengkap Domisili
                                </div>
                                <div className="font-medium text-slate-800 mt-0.5 break-words">
                                    {applicant.address}
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] p-4 space-y-2.5 text-xs">
                            <div className="font-bold uppercase tracking-wider text-[#002855]">
                                Rincian Simulasi Biaya & Keringanan
                            </div>
                            <div className="flex justify-between gap-2 text-slate-600">
                                <span>Jalur Pendaftaran:</span>
                                <span className="font-bold text-[#003B73] text-right">
                                    {path?.name ?? '-'}
                                </span>
                            </div>
                            <div className="flex justify-between gap-2 text-slate-600">
                                <span>Keringanan Tambahan:</span>
                                <span className="font-medium text-slate-800 text-right">
                                    {applicant.is_orphan ||
                                    applicant.has_sibling_here
                                        ? [
                                              applicant.is_orphan
                                                  ? 'Yatim/Piatu (+50%)'
                                                  : '',
                                              applicant.has_sibling_here
                                                  ? 'Saudara di MA (+15%)'
                                                  : '',
                                          ]
                                              .filter(Boolean)
                                              .join(', ')
                                        : 'Tidak ada'}
                                </span>
                            </div>
                            <div className="flex justify-between gap-2 text-slate-600 tabular-nums">
                                <span>Biaya Dasar / Total Potongan:</span>
                                <span className="text-right">
                                    {formatRupiah(applicant.base_fee)} /{' '}
                                    <strong className="text-emerald-700">
                                        -{applicant.discount_percent}%
                                    </strong>
                                </span>
                            </div>
                            <div className="pt-2.5 border-t border-[#E2E8F0] space-y-1 tabular-nums">
                                <div className="flex items-baseline justify-between gap-2">
                                    <span className="font-bold text-[#002855]">
                                        Total Biaya Akhir:
                                    </span>
                                    <span className="text-base font-extrabold text-[#002855] text-right break-words">
                                        {applicant.final_fee === 0
                                            ? 'GRATIS (Rp 0)'
                                            : formatRupiah(applicant.final_fee)}
                                    </span>
                                </div>
                                {applicant.final_fee > 0 && (
                                    <div className="text-[11px] text-slate-600 text-right">
                                        Rencana angsuran{' '}
                                        {applicant.installment_months}x bulan (
                                        {formatRupiah(monthlyInstallment)}/bln)
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* DUA PANEL INTI: VERIFIKASI BERKAS & PEMETAAN ASESMEN BTQ */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                    {/* PANEL KIRI (7 Kolom): Verifikasi Berkas Persyaratan */}
                    <div className="xl:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-5 shadow-2xs">
                        <div>
                            <h2 className="text-base sm:text-lg font-bold text-[#002855] flex items-center gap-2">
                                <FileCheck2 className="h-5 w-5 shrink-0 text-[#003B73]" />
                                <span>Panel Verifikasi Berkas Persyaratan</span>
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                                Periksa setiap dokumen persyaratan. Perubahan
                                status berkas otomatis menyinkronkan status
                                pendaftar selama belum ditetapkan Diterima.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {applicant.documents.map((doc) => {
                                const draft = docDrafts[doc.id] ?? {
                                    verification_status:
                                        doc.verification_status,
                                    notes: doc.notes ?? '',
                                };
                                const currentBadge = getDocStatusMeta(
                                    doc.verification_status,
                                );

                                return (
                                    <div
                                        key={doc.id}
                                        className="rounded-xl border border-[#E2E8F0] bg-[#FAFAF8] p-4 space-y-3.5"
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                                            <div className="min-w-0">
                                                <div className="text-sm font-bold text-[#002855] break-words">
                                                    {doc.document_type}
                                                </div>
                                                <div className="text-xs text-slate-500 mt-0.5 break-all tabular-nums">
                                                    {doc.file_path
                                                        ? `Berkas terunggah: ${doc.file_name ?? doc.file_path}${doc.file_size_kb ? ` (${doc.file_size_kb} KB)` : ''}`
                                                        : 'Belum ada berkas digital yang diunggah'}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setPreviewDoc(doc)
                                                    }
                                                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#003B73] px-3 py-1.5 text-xs font-semibold text-[#003B73] cursor-pointer"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    <span>Pratinjau File</span>
                                                </button>
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${currentBadge.badgeClass}`}
                                                >
                                                    {currentBadge.label}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                                            <div className="sm:col-span-7">
                                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                                    Status Pemeriksaan Berkas
                                                </label>
                                                <select
                                                    value={
                                                        draft.verification_status
                                                    }
                                                    onChange={(e) =>
                                                        updateDocDraft(doc.id, {
                                                            verification_status:
                                                                e.target
                                                                    .value as DocumentVerificationStatus,
                                                        })
                                                    }
                                                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold focus:border-[#003B73] focus:outline-none"
                                                >
                                                    <option value="valid">
                                                        Valid (Dokumen Sesuai)
                                                    </option>
                                                    <option value="revision">
                                                        Perlu Revisi
                                                    </option>
                                                    <option value="pending">
                                                        Menunggu Cek
                                                    </option>
                                                    <option value="missing">
                                                        Belum Ada
                                                    </option>
                                                </select>
                                            </div>

                                            <div className="sm:col-span-5">
                                                <motion.button
                                                    type="button"
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() =>
                                                        handleSaveDocVerification(
                                                            doc.id,
                                                        )
                                                    }
                                                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#003B73] hover:bg-[#002855] px-3.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                                                >
                                                    <Save className="h-3.5 w-3.5" />
                                                    <span>Simpan Status</span>
                                                </motion.button>
                                            </div>

                                            <div className="sm:col-span-12">
                                                <input
                                                    type="text"
                                                    placeholder="Catatan revisi atau keterangan panitia untuk orang tua (opsional)..."
                                                    value={draft.notes}
                                                    onChange={(e) =>
                                                        updateDocDraft(doc.id, {
                                                            notes: e.target
                                                                .value,
                                                        })
                                                    }
                                                    className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#003B73] focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* PANEL KANAN (5 Kolom): Input Nilai & Pemetaan Asesmen BTQ Otomatis (IPO Inti Modul 3) */}
                    <div className="xl:col-span-5 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-5 shadow-2xs">
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#00509D]">
                                Modul Pemetaan Non-Gugur
                            </span>
                            <h2 className="text-base sm:text-lg font-bold text-[#002855] flex items-center gap-2 mt-0.5">
                                <Award className="h-5 w-5 shrink-0 text-[#003B73]" />
                                <span>Pemetaan Asesmen BTQ Otomatis</span>
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Nilai Akhir = (0.4 × Akademik) + (0.4 × BTQ) +
                                (0.2 × Wawancara)
                            </p>
                        </div>

                        <form
                            onSubmit={handleSaveAssessmentSubmit}
                            className="space-y-4"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label
                                        htmlFor="score-academic"
                                        className="block text-xs font-semibold text-slate-700 mb-1"
                                    >
                                        Nilai Rapor/Akademik
                                    </label>
                                    <input
                                        id="score-academic"
                                        type="number"
                                        min={0}
                                        max={100}
                                        required
                                        value={academicScore}
                                        onChange={(e) =>
                                            setAcademicScore(
                                                Math.min(
                                                    100,
                                                    Math.max(
                                                        0,
                                                        Number(
                                                            e.target.value,
                                                        ) || 0,
                                                    ),
                                                ),
                                            )
                                        }
                                        className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-[#002855] tabular-nums focus:border-[#003B73] focus:outline-none"
                                    />
                                    <span className="block text-[10px] text-slate-400 mt-0.5">
                                        Bobot 40% (0–100)
                                    </span>
                                </div>

                                <div>
                                    <label
                                        htmlFor="score-btq"
                                        className="block text-xs font-semibold text-slate-700 mb-1"
                                    >
                                        Nilai BTQ
                                    </label>
                                    <input
                                        id="score-btq"
                                        type="number"
                                        min={0}
                                        max={100}
                                        required
                                        value={btqScore}
                                        onChange={(e) =>
                                            setBtqScore(
                                                Math.min(
                                                    100,
                                                    Math.max(
                                                        0,
                                                        Number(
                                                            e.target.value,
                                                        ) || 0,
                                                    ),
                                                ),
                                            )
                                        }
                                        className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-[#002855] tabular-nums focus:border-[#003B73] focus:outline-none"
                                    />
                                    <span className="block text-[10px] text-slate-400 mt-0.5">
                                        Bobot 40% (0–100)
                                    </span>
                                </div>

                                <div>
                                    <label
                                        htmlFor="score-interview"
                                        className="block text-xs font-semibold text-slate-700 mb-1"
                                    >
                                        Nilai Wawancara
                                    </label>
                                    <input
                                        id="score-interview"
                                        type="number"
                                        min={0}
                                        max={100}
                                        required
                                        value={interviewScore}
                                        onChange={(e) =>
                                            setInterviewScore(
                                                Math.min(
                                                    100,
                                                    Math.max(
                                                        0,
                                                        Number(
                                                            e.target.value,
                                                        ) || 0,
                                                    ),
                                                ),
                                            )
                                        }
                                        className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-[#002855] tabular-nums focus:border-[#003B73] focus:outline-none"
                                    />
                                    <span className="block text-[10px] text-slate-400 mt-0.5">
                                        Bobot 20% (0–100)
                                    </span>
                                </div>
                            </div>

                            {/* Kotak Live Preview Hasil Rumus Real-Time */}
                            <div className="rounded-xl bg-[#002855] p-5 text-white space-y-3">
                                <div className="flex items-center justify-between text-xs text-[#FBBF24] font-semibold">
                                    <span>LIVE PREVIEW PEMETAAN OTOMATIS</span>
                                    <Sparkles className="h-4 w-4 shrink-0" />
                                </div>

                                <div className="grid grid-cols-2 gap-3 border-b border-white/15 pb-3">
                                    <div>
                                        <div className="text-[11px] text-slate-300">
                                            Nilai Akhir Gabungan
                                        </div>
                                        <div className="text-2xl font-extrabold text-white tabular-nums">
                                            {liveEvaluation.finalScore}{' '}
                                            <span className="text-xs font-normal text-slate-300">
                                                / 100
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[11px] text-slate-300">
                                            Kategori BTQ
                                        </div>
                                        <div className="text-base font-extrabold text-[#FBBF24] mt-1">
                                            {liveEvaluation.btqLevelLabel}
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="text-[11px] text-slate-300">
                                        Rekomendasi Kelas Otomatis:
                                    </div>
                                    <div className="text-base font-extrabold text-white mt-0.5">
                                        {liveEvaluation.recommendedClass}
                                    </div>
                                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                                        {liveEvaluation.explanation}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="assessor-notes"
                                    className="block text-xs font-semibold text-slate-700 mb-1"
                                >
                                    Catatan Penguji BTQ & Wawancara
                                </label>
                                <textarea
                                    id="assessor-notes"
                                    rows={3}
                                    placeholder="Tuliskan catatan kelancaran tajwid, makharijul huruf, hafalan juz, atau motivasi belajar..."
                                    value={assessmentNotes}
                                    onChange={(e) =>
                                        setAssessmentNotes(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-xs sm:text-sm focus:border-[#003B73] focus:outline-none"
                                />
                            </div>

                            <label className="flex min-h-[48px] items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={markAccepted}
                                    onChange={(e) =>
                                        setMarkAccepted(e.target.checked)
                                    }
                                    className="h-4 w-4 shrink-0 accent-emerald-600"
                                />
                                <span className="font-bold leading-snug">
                                    Sekaligus tetapkan status pendaftar menjadi
                                    DITERIMA
                                </span>
                            </label>

                            <motion.button
                                type="submit"
                                whileTap={{ scale: 0.98 }}
                                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#F59E0B] hover:bg-[#FBBF24] px-5 py-3 text-sm font-bold text-[#002855] shadow-xs transition-colors cursor-pointer"
                            >
                                <Save className="h-4 w-4 shrink-0" />
                                <span>Simpan Hasil Asesmen</span>
                            </motion.button>
                        </form>
                    </div>
                </div>
            </div>

            {/* Modal Pratinjau Berkas Persyaratan */}
            <AnimatePresence>
                {previewDoc && (
                    <motion.div
                        variants={modalBackdropVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Pratinjau Dokumen Persyaratan"
                        onClick={() => setPreviewDoc(null)}
                    >
                        <motion.div
                            variants={modalContentVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-white border border-[#E2E8F0] shadow-2xl overflow-hidden"
                        >
                            <div className="flex items-center justify-between gap-3 bg-[#002855] px-5 py-3.5 text-white shrink-0">
                                <div className="min-w-0">
                                    <div className="text-xs font-semibold text-[#FBBF24]">
                                        Pratinjau Dokumen Calon Murid
                                    </div>
                                    <div className="text-sm font-bold truncate">
                                        {previewDoc.document_type}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setPreviewDoc(null)}
                                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
                                    aria-label="Tutup pratinjau"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
                                {previewDoc.preview_url ? (
                                    <div className="rounded-xl border border-[#E2E8F0] bg-slate-50 p-3 flex justify-center">
                                        <img
                                            src={previewDoc.preview_url}
                                            alt={previewDoc.document_type}
                                            className="max-h-96 rounded object-contain"
                                        />
                                    </div>
                                ) : previewDoc.file_path ? (
                                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 text-center space-y-3">
                                        <FileText className="h-12 w-12 text-[#003B73] mx-auto" />
                                        <div>
                                            <p className="text-sm font-bold text-[#002855] break-all">
                                                {previewDoc.file_name ??
                                                    previewDoc.file_path}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-1 tabular-nums">
                                                Format:{' '}
                                                {previewDoc.file_mime ??
                                                    'Dokumen Digital'}{' '}
                                                {previewDoc.file_size_kb
                                                    ? `· Ukuran ${previewDoc.file_size_kb} KB`
                                                    : ''}
                                            </p>
                                        </div>
                                        <div className="mx-auto max-w-md rounded-lg bg-white border border-[#E2E8F0] p-4 text-left text-xs text-slate-600 space-y-1">
                                            <div className="font-bold text-[#002855]">
                                                Arsip Dokumen Pendaftaran SPMB
                                            </div>
                                            <p className="break-words">
                                                Pemilik: {applicant.full_name} (
                                                {applicant.registration_number})
                                            </p>
                                            <p className="tabular-nums">
                                                NISN: {applicant.nisn}
                                            </p>
                                            <p className="break-all">
                                                Path Berkas:{' '}
                                                <code className="font-mono text-[11px]">
                                                    {previewDoc.file_path}
                                                </code>
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-8 text-center text-xs sm:text-sm text-slate-600 space-y-2">
                                        <FolderOpen className="h-9 w-9 text-slate-400 mx-auto" />
                                        <p className="font-bold text-[#002855]">
                                            Belum Ada Berkas Terunggah
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Calon murid dapat mengunggah foto
                                            atau PDF dokumen ini melalui halaman
                                            Cek Status Pendaftaran.
                                        </p>
                                    </div>
                                )}

                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setPreviewDoc(null)}
                                        className="min-h-[44px] rounded-lg bg-[#003B73] hover:bg-[#002855] px-5 py-2 text-xs font-bold text-white cursor-pointer"
                                    >
                                        Tutup Pratinjau
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Modal Cetak Bukti Pendaftaran */}
            <RegistrationProofModal
                applicant={applicant}
                path={path}
                academicYearName={academicYear.name}
                open={proofModalOpen}
                onClose={() => setProofModalOpen(false)}
            />
        </AdminShell>
    );
}

import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertCircle,
    Award,
    CheckCircle2,
    Clock,
    FileCheck2,
    FileText,
    KeyRound,
    MessageCircle,
    Printer,
    Search,
    ShieldCheck,
    Sparkles,
    Upload,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ArchitecturalGridBackground } from '@/components/spmb/architectural-grid-bg';
import { PublicShell } from '@/components/spmb/public-shell';
import { RegistrationProofModal } from '@/components/spmb/registration-proof-modal';
import { SpmbLink, useSpmbStore } from '@/data/mockStore';
import { DURATION, EASE_SMOOTH } from '@/lib/motion';
import {
    buildWhatsAppConfirmationUrl,
    formatDateIndo,
    formatRupiah,
    getBtqLevelLabel,
    getDocStatusMeta,
    getStatusMeta,
} from '@/utils/spmbLogic';

export function StatusView() {
    const {
        academicYear,
        route,
        navigate,
        findApplicantProtected,
        getPathById,
        uploadDocument,
        flashMessage,
        clearFlashMessage,
    } = useSpmbStore();

    const queryReg = route.query.get('reg') ?? '';
    const queryNisn = route.query.get('nisn') ?? '';

    const [regInput, setRegInput] = useState<string>(queryReg);
    const [nisnInput, setNisnInput] = useState<string>(queryNisn);
    const [submittedCreds, setSubmittedCreds] = useState<{
        reg: string;
        nisn: string;
    } | null>(() =>
        queryReg && queryNisn ? { reg: queryReg, nisn: queryNisn } : null,
    );

    const [uploadingDocId, setUploadingDocId] = useState<number | null>(null);
    const [proofModalOpen, setProofModalOpen] = useState<boolean>(false);

    useEffect(() => {
        if (queryReg && queryNisn) {
            setRegInput(queryReg);
            setNisnInput(queryNisn);
            setSubmittedCreds({ reg: queryReg, nisn: queryNisn });
        }
    }, [queryReg, queryNisn]);

    const applicant = submittedCreds
        ? findApplicantProtected(submittedCreds.reg, submittedCreds.nisn)
        : null;
    const notFound = submittedCreds !== null && applicant === null;

    const handleSearch = (event: React.FormEvent) => {
        event.preventDefault();
        const cleanReg = regInput.trim().toUpperCase();
        const cleanNisn = nisnInput.trim();
        if (!cleanReg || cleanNisn.length !== 10) {
            toast.error(
                'Masukkan Nomor Pendaftaran lengkap beserta 10 digit NISN.',
            );
            return;
        }
        clearFlashMessage();
        navigate(
            `/cek-status?reg=${encodeURIComponent(cleanReg)}&nisn=${encodeURIComponent(cleanNisn)}`,
            { replace: true },
        );
        setSubmittedCreds({ reg: cleanReg, nisn: cleanNisn });
    };

    const fillSampleApplicant = (sampleReg: string, sampleNisn: string) => {
        setRegInput(sampleReg);
        setNisnInput(sampleNisn);
        clearFlashMessage();
        navigate(
            `/cek-status?reg=${encodeURIComponent(sampleReg)}&nisn=${encodeURIComponent(sampleNisn)}`,
            { replace: true },
        );
        setSubmittedCreds({ reg: sampleReg, nisn: sampleNisn });
    };

    const handleFileChange = async (
        documentId: number,
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file || !applicant) {
            return;
        }
        setUploadingDocId(documentId);
        const result = await uploadDocument(
            applicant.registration_number,
            applicant.nisn,
            documentId,
            file,
        );
        setUploadingDocId(null);

        if (result.ok) {
            toast.success(result.message);
        } else {
            toast.error(result.message);
        }
    };

    const applicantPath = applicant
        ? getPathById(applicant.registration_path_id)
        : undefined;
    const statusMeta = applicant ? getStatusMeta(applicant.status) : null;

    const completedDocsCount = applicant
        ? applicant.documents.filter(
              (d) =>
                  d.verification_status === 'valid' ||
                  d.verification_status === 'pending',
          ).length
        : 0;
    const validDocsCount = applicant
        ? applicant.documents.filter((d) => d.verification_status === 'valid')
              .length
        : 0;
    const totalDocsCount = applicant?.documents.length ?? 0;
    const docsProgressPct =
        totalDocsCount > 0
            ? Math.round((completedDocsCount / totalDocsCount) * 100)
            : 0;

    const monthlyInstallment =
        applicant && applicant.final_fee > 0
            ? Math.ceil(
                  applicant.final_fee /
                      Math.max(1, applicant.installment_months),
              )
            : 0;

    const getMilestoneStepIndex = (): number => {
        if (!applicant) {
            return 0;
        }
        if (applicant.status === 'accepted') {
            return 4;
        }
        if (applicant.assessment || applicant.status === 'verified') {
            return 3;
        }
        return 2;
    };
    const activeMilestone = getMilestoneStepIndex();

    const milestones = [
        { step: 1, title: 'Terdaftar', desc: 'Nomor pendaftaran aktif' },
        {
            step: 2,
            title: 'Verifikasi Berkas',
            desc: `${validDocsCount}/${totalDocsCount} dokumen valid`,
        },
        {
            step: 3,
            title: 'Asesmen BTQ',
            desc: applicant?.assessment ? 'Sudah dinilai' : 'Pemetaan kelas',
        },
        {
            step: 4,
            title: 'Diterima',
            desc:
                applicant?.status === 'accepted'
                    ? 'Lulus & siap daftar ulang'
                    : 'Keputusan akhir',
        },
    ];

    return (
        <PublicShell activePage="status">
            {/* Header & Form Pencarian Aman */}
            <section className="relative overflow-hidden bg-[#EEF4FB] border-b border-[#DCE5F0] py-10 sm:py-12">
                <ArchitecturalGridBackground variant="section" />
                <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
                    <div className="text-center max-w-2xl mx-auto space-y-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DCE5F0] px-3.5 py-1 text-xs font-semibold text-[#003B73]">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Portal Pelamar Terlindungi (Tanpa Akun)
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#002855]">
                            Cek Status, Unggah Berkas & Cetak Bukti
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            Demi menjaga privasi data keluarga, masukkan
                            kombinasi{' '}
                            <strong className="text-slate-800">
                                Nomor Pendaftaran
                            </strong>{' '}
                            dan{' '}
                            <strong className="text-slate-800">
                                10 digit NISN
                            </strong>{' '}
                            calon murid.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#DCE5F0] bg-white p-5 sm:p-6 shadow-xs space-y-4">
                        <form
                            onSubmit={handleSearch}
                            className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end"
                        >
                            <div className="sm:col-span-5">
                                <label
                                    htmlFor="status-reg"
                                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                                >
                                    Nomor Pendaftaran
                                </label>
                                <input
                                    id="status-reg"
                                    type="text"
                                    placeholder="SPMB-2627-0001"
                                    value={regInput}
                                    onChange={(e) =>
                                        setRegInput(
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono uppercase tabular-nums focus:border-[#003B73] focus:outline-none focus:ring-2 focus:ring-[#003B73]/20"
                                />
                            </div>
                            <div className="sm:col-span-4">
                                <label
                                    htmlFor="status-nisn"
                                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                                >
                                    NISN Calon Murid (10 Digit)
                                </label>
                                <input
                                    id="status-nisn"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={10}
                                    placeholder="0112233441"
                                    value={nisnInput}
                                    onChange={(e) =>
                                        setNisnInput(
                                            e.target.value.replace(/\D/g, ''),
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-[#003B73] focus:outline-none focus:ring-2 focus:ring-[#003B73]/20"
                                />
                            </div>
                            <div className="sm:col-span-3">
                                <button
                                    type="submit"
                                    className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#003B73] hover:bg-[#002855] px-4 py-2.5 text-sm font-bold text-white transition-colors cursor-pointer"
                                >
                                    <Search className="h-4 w-4" />
                                    <span>Cari Data</span>
                                </button>
                            </div>
                        </form>

                        {/* Petunjuk Uji Cepat */}
                        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-600">
                            <div className="flex items-start sm:items-center gap-2">
                                <KeyRound className="h-3.5 w-3.5 text-[#003B73] shrink-0 mt-0.5 sm:mt-0" />
                                <span className="leading-relaxed">
                                    Petunjuk uji cepat:{' '}
                                    <code className="font-mono font-bold text-[#002855]">
                                        SPMB-2627-0001
                                    </code>{' '}
                                    &amp; NISN{' '}
                                    <code className="font-mono font-bold text-[#002855]">
                                        0112233441
                                    </code>{' '}
                                    (Diterima) atau{' '}
                                    <code className="font-mono font-bold text-[#002855]">
                                        SPMB-2627-0002
                                    </code>{' '}
                                    / <code className="font-mono">0114567892</code>{' '}
                                    (Perlu Revisi)
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() =>
                                        fillSampleApplicant(
                                            'SPMB-2627-0001',
                                            '0112233441',
                                        )
                                    }
                                    className="rounded-lg bg-white border border-[#DCE5F0] hover:border-[#003B73] px-3 py-1.5 text-[11px] font-bold text-[#003B73] cursor-pointer"
                                >
                                    Sampel Diterima
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        fillSampleApplicant(
                                            'SPMB-2627-0002',
                                            '0114567892',
                                        )
                                    }
                                    className="rounded-lg bg-white border border-[#DCE5F0] hover:border-rose-400 px-3 py-1.5 text-[11px] font-bold text-rose-700 cursor-pointer"
                                >
                                    Sampel Revisi
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Hasil Pencarian */}
            <section className="relative py-10 sm:py-14 bg-[#FAFAF8] overflow-hidden">
                <ArchitecturalGridBackground variant="white" />
                <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-7">
                    {flashMessage && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start justify-between gap-3 text-xs sm:text-sm text-emerald-950">
                            <div className="flex items-start gap-2.5">
                                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                                <p className="font-medium break-words">
                                    {flashMessage}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={clearFlashMessage}
                                className="text-xs font-semibold text-emerald-800 hover:underline shrink-0 cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                    )}

                    {notFound && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-8 text-center max-w-xl mx-auto space-y-3">
                            <AlertCircle className="h-9 w-9 text-rose-600 mx-auto" />
                            <h2 className="text-lg font-bold text-rose-950">
                                Data Pendaftaran Tidak Ditemukan
                            </h2>
                            <p className="text-xs sm:text-sm text-rose-900/90 leading-relaxed break-words">
                                Kombinasi Nomor Pendaftaran{' '}
                                <strong className="font-mono">
                                    {submittedCreds?.reg}
                                </strong>{' '}
                                dan NISN{' '}
                                <strong className="font-mono">
                                    {submittedCreds?.nisn}
                                </strong>{' '}
                                tidak cocok. Pastikan penulisan tanda hubung dan
                                10 digit NISN sudah sesuai.
                            </p>
                            <div className="pt-2">
                                <SpmbLink
                                    to="/daftar"
                                    className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#003B73] px-5 py-2.5 text-xs font-bold text-white"
                                >
                                    Belum Mendaftar? Isi Formulir Sekarang
                                </SpmbLink>
                            </div>
                        </div>
                    )}

                    {!submittedCreds && (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/85 p-10 text-center text-slate-600 space-y-2">
                            <FileText className="h-8 w-8 text-[#003B73] mx-auto opacity-80" />
                            <p className="text-sm font-bold text-[#002855]">
                                Masukkan Nomor Pendaftaran dan NISN di atas
                            </p>
                            <p className="text-xs text-slate-500 max-w-md mx-auto">
                                Atau ketuk tombol &ldquo;Sampel Diterima&rdquo;
                                untuk menguji tampilan milestone, unggah berkas,
                                dan cetak bukti pendaftaran A4.
                            </p>
                        </div>
                    )}

                    {applicant && statusMeta && (
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={applicant.registration_number}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{
                                    duration: 0.28,
                                    ease: EASE_SMOOTH,
                                }}
                                className="space-y-6 sm:space-y-7"
                            >
                                {/* 1. KARTU STATUS & MILESTONE 4 TAHAP */}
                                <div className="rounded-2xl border border-[#DCE5F0] bg-white p-5 sm:p-8 shadow-2xs space-y-6">
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
                                        <div className="space-y-2 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${statusMeta.badgeClass}`}
                                                >
                                                    <span
                                                        className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`}
                                                    />
                                                    {statusMeta.label}
                                                </span>
                                                <span className="rounded-md bg-[#EEF4FB] border border-[#DCE5F0] px-2.5 py-1 text-xs font-mono font-bold text-[#002855] tabular-nums">
                                                    {
                                                        applicant.registration_number
                                                    }
                                                </span>
                                            </div>
                                            <h2 className="text-xl sm:text-2xl font-extrabold text-[#002855] break-words">
                                                {applicant.full_name}
                                            </h2>
                                            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
                                                {statusMeta.description}
                                            </p>
                                        </div>

                                        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setProofModalOpen(true)
                                                }
                                                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#002855] hover:bg-[#003B73] px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer"
                                            >
                                                <Printer className="h-4 w-4 text-[#FBBF24]" />
                                                <span>
                                                    Cetak Bukti Pendaftaran
                                                </span>
                                            </button>
                                            <a
                                                href={buildWhatsAppConfirmationUrl(
                                                    applicant,
                                                    applicantPath?.name ??
                                                        'Jalur Reguler',
                                                )}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-5 py-2.5 text-xs sm:text-sm font-bold text-emerald-900 transition-colors"
                                            >
                                                <MessageCircle className="h-4 w-4 text-emerald-700" />
                                                <span>Konfirmasi WhatsApp</span>
                                            </a>
                                        </div>
                                    </div>

                                    {/* Milestone 4 Langkah */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                        {milestones.map((m) => {
                                            const isDone =
                                                m.step < activeMilestone ||
                                                applicant.status === 'accepted';
                                            const isCurrent =
                                                m.step === activeMilestone &&
                                                applicant.status !== 'accepted';
                                            return (
                                                <div
                                                    key={m.step}
                                                    className={`rounded-xl border p-3.5 flex items-start gap-3 ${
                                                        isDone
                                                            ? 'border-emerald-200 bg-emerald-50/50'
                                                            : isCurrent
                                                              ? 'border-[#003B73] bg-[#EEF4FB]'
                                                              : 'border-[#E2E8F0] bg-white opacity-70'
                                                    }`}
                                                >
                                                    <span
                                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                                                            isDone
                                                                ? 'bg-emerald-600 text-white'
                                                                : isCurrent
                                                                  ? 'bg-[#003B73] text-white'
                                                                  : 'bg-slate-100 text-slate-500'
                                                        }`}
                                                    >
                                                        {isDone ? '✓' : m.step}
                                                    </span>
                                                    <div>
                                                        <div className="text-xs font-bold text-[#002855]">
                                                            {m.title}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                                                            {m.desc}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* 2. RINGKASAN DATA & RINCIAN BIAYA */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="rounded-2xl border border-[#DCE5F0] bg-white p-5 sm:p-6 space-y-4">
                                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#002855]">
                                            Identitas & Jalur Pendaftaran
                                        </h3>

                                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-4 text-xs sm:text-sm">
                                            <div>
                                                <dt className="text-slate-500 text-xs">
                                                    NISN
                                                </dt>
                                                <dd className="font-mono font-bold text-slate-900 tabular-nums">
                                                    {applicant.nisn}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-slate-500 text-xs">
                                                    Jalur Pendaftaran
                                                </dt>
                                                <dd className="font-bold text-[#003B73]">
                                                    {applicantPath?.name ?? '-'}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-slate-500 text-xs">
                                                    Asal Sekolah
                                                </dt>
                                                <dd className="font-medium text-slate-900 break-words">
                                                    {applicant.previous_school}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-slate-500 text-xs">
                                                    Tempat, Tanggal Lahir
                                                </dt>
                                                <dd className="font-medium text-slate-900">
                                                    {applicant.birth_place},{' '}
                                                    {formatDateIndo(
                                                        applicant.birth_date,
                                                    )}
                                                </dd>
                                            </div>
                                            <div className="sm:col-span-2">
                                                <dt className="text-slate-500 text-xs">
                                                    Orang Tua / Wali
                                                </dt>
                                                <dd className="font-medium text-slate-900 tabular-nums">
                                                    {applicant.parent_name} (
                                                    {applicant.whatsapp_number})
                                                </dd>
                                            </div>
                                        </dl>
                                    </div>

                                    <div className="rounded-2xl border border-[#DCE5F0] bg-white p-5 sm:p-6 space-y-4 tabular-nums">
                                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#002855]">
                                            Rincian Biaya & Angsuran
                                        </h3>
                                        <div className="space-y-2.5 text-xs sm:text-sm">
                                            <div className="flex justify-between text-slate-600">
                                                <span>
                                                    Biaya Dasar Daftar Ulang
                                                </span>
                                                <span className="font-semibold text-slate-900">
                                                    {formatRupiah(
                                                        applicant.base_fee,
                                                    )}
                                                </span>
                                            </div>
                                            <div className="flex justify-between text-slate-600">
                                                <span>
                                                    Total Potongan (
                                                    {applicant.discount_percent}
                                                    %)
                                                </span>
                                                <span className="font-semibold text-emerald-700">
                                                    -{' '}
                                                    {formatRupiah(
                                                        applicant.discount_amount,
                                                    )}
                                                </span>
                                            </div>
                                            <div className="pt-3 border-t border-[#E2E8F0] flex items-baseline justify-between gap-2">
                                                <span className="font-bold text-[#002855]">
                                                    Total Biaya Akhir
                                                </span>
                                                <span className="text-xl font-extrabold text-[#002855] break-words">
                                                    {applicant.final_fee === 0
                                                        ? 'GRATIS (Rp 0)'
                                                        : formatRupiah(
                                                              applicant.final_fee,
                                                          )}
                                                </span>
                                            </div>
                                            <div className="rounded-xl bg-[#F4F7FB] border border-[#DCE5F0] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                                                <span className="text-slate-600">
                                                    Estimasi Cicilan:
                                                </span>
                                                <span className="font-bold text-[#003B73] text-right">
                                                    {applicant.final_fee === 0
                                                        ? 'Bebas Biaya Masuk'
                                                        : applicant.installment_months ===
                                                            1
                                                          ? `Lunas 1x (${formatRupiah(applicant.final_fee)})`
                                                          : `${applicant.installment_months}x Bulan @ ${formatRupiah(monthlyInstallment)}/bln`}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. KARTU HASIL PEMETAAN ASESMEN BTQ */}
                                {applicant.assessment && (
                                    <div className="rounded-2xl border border-[#003B73]/25 bg-[#EEF4FB] p-5 sm:p-7 space-y-5">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="rounded-xl bg-[#002855] p-2.5 text-[#FBBF24]">
                                                    <Award className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#00509D]">
                                                        Hasil Pemetaan Kelas
                                                    </span>
                                                    <h3 className="text-lg font-extrabold text-[#002855]">
                                                        Hasil Pemetaan Asesmen
                                                        BTQ
                                                    </h3>
                                                </div>
                                            </div>
                                            <span className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-full bg-[#002855] px-4 py-1.5 text-xs font-bold text-[#FBBF24]">
                                                <Sparkles className="h-3.5 w-3.5" />
                                                {
                                                    applicant.assessment
                                                        .recommended_class
                                                }
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                                            <div className="rounded-xl bg-white border border-[#DCE5F0] p-4">
                                                <div className="text-xs text-slate-500">
                                                    Nilai Akhir Gabungan
                                                </div>
                                                <div className="mt-1 text-2xl font-extrabold text-[#002855]">
                                                    {
                                                        applicant.assessment
                                                            .final_score
                                                    }{' '}
                                                    <span className="text-xs font-normal text-slate-500">
                                                        / 100
                                                    </span>
                                                </div>
                                                <div className="mt-1 text-[11px] text-slate-500">
                                                    Akademik{' '}
                                                    {
                                                        applicant.assessment
                                                            .academic_score
                                                    }{' '}
                                                    · BTQ{' '}
                                                    {
                                                        applicant.assessment
                                                            .btq_score
                                                    }{' '}
                                                    · Wawancara{' '}
                                                    {
                                                        applicant.assessment
                                                            .interview_score
                                                    }
                                                </div>
                                            </div>

                                            <div className="rounded-xl bg-white border border-[#DCE5F0] p-4">
                                                <div className="text-xs text-slate-500">
                                                    Kategori BTQ
                                                </div>
                                                <div className="mt-1 text-lg font-extrabold text-[#003B73]">
                                                    {getBtqLevelLabel(
                                                        applicant.assessment
                                                            .btq_level,
                                                    )}
                                                </div>
                                                <div className="mt-1 text-[11px] text-slate-500">
                                                    Penguji:{' '}
                                                    {
                                                        applicant.assessment
                                                            .assessor_name
                                                    }
                                                </div>
                                            </div>

                                            <div className="rounded-xl bg-white border border-[#DCE5F0] p-4">
                                                <div className="text-xs text-slate-500">
                                                    Rekomendasi Kelas
                                                </div>
                                                <div className="mt-1 text-sm font-extrabold text-[#002855]">
                                                    {
                                                        applicant.assessment
                                                            .recommended_class
                                                    }
                                                </div>
                                                <div className="mt-1 text-[11px] text-emerald-700 font-medium">
                                                    Pembinaan sesuai kebutuhan
                                                    murid
                                                </div>
                                            </div>
                                        </div>

                                        {applicant.assessment.notes && (
                                            <div className="rounded-xl bg-white border border-[#DCE5F0] px-4 py-3 text-xs text-slate-700 leading-relaxed">
                                                <strong className="text-[#002855]">
                                                    Catatan Penguji BTQ:
                                                </strong>{' '}
                                                {applicant.assessment.notes}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* 4. CHECKLIST BERKAS INTERAKTIF */}
                                <div className="rounded-2xl border border-[#DCE5F0] bg-white p-5 sm:p-8 space-y-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div>
                                            <h3 className="text-lg font-extrabold text-[#002855] flex items-center gap-2">
                                                <FileCheck2 className="h-5 w-5 text-[#003B73]" />
                                                <span>
                                                    Checklist Berkas Persyaratan
                                                </span>
                                            </h3>
                                            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                                                Unggah foto jelas (JPG/PNG) atau
                                                file PDF maksimal 2 MB untuk
                                                diperiksa panitia.
                                            </p>
                                        </div>
                                        <div className="sm:text-right tabular-nums">
                                            <div className="text-xs font-bold text-[#002855]">
                                                {completedDocsCount} dari{' '}
                                                {totalDocsCount} Berkas
                                                Terkumpul ({docsProgressPct}%)
                                            </div>
                                            <div className="mt-1.5 h-2 w-full sm:w-44 rounded-full bg-slate-100 overflow-hidden sm:ml-auto">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{
                                                        width: `${docsProgressPct}%`,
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
                                    </div>

                                    <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-2xl overflow-hidden">
                                        {applicant.documents.map((doc) => {
                                            const docMeta = getDocStatusMeta(
                                                doc.verification_status,
                                            );
                                            const isUploading =
                                                uploadingDocId === doc.id;
                                            const canReupload =
                                                doc.verification_status !==
                                                'valid';

                                            return (
                                                <div
                                                    key={doc.id}
                                                    className="p-4 sm:p-5 bg-white hover:bg-[#F8FAFC] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                                >
                                                    <div className="space-y-1.5 flex-1 min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-sm font-bold text-slate-900">
                                                                {
                                                                    doc.document_type
                                                                }
                                                            </span>
                                                            <span
                                                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${docMeta.badgeClass}`}
                                                            >
                                                                {docMeta.label}
                                                            </span>
                                                        </div>

                                                        <div className="text-xs text-slate-500 break-words">
                                                            {doc.file_name ? (
                                                                <span>
                                                                    File
                                                                    terunggah:{' '}
                                                                    <strong className="text-slate-700">
                                                                        {
                                                                            doc.file_name
                                                                        }
                                                                    </strong>
                                                                    {doc.file_size_kb
                                                                        ? ` (${doc.file_size_kb} KB)`
                                                                        : ''}
                                                                </span>
                                                            ) : doc.verification_status ===
                                                              'valid' ? (
                                                                <span className="text-emerald-700 font-medium">
                                                                    Dokumen
                                                                    telah
                                                                    diverifikasi
                                                                    valid oleh
                                                                    panitia
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1">
                                                                    <Clock className="h-3 w-3 shrink-0" />
                                                                    Belum ada
                                                                    file
                                                                    terunggah
                                                                </span>
                                                            )}
                                                        </div>

                                                        {doc.notes && (
                                                            <div
                                                                className={`mt-2 rounded-xl px-3.5 py-2 text-xs border ${
                                                                    doc.verification_status ===
                                                                    'revision'
                                                                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                                                                        : 'bg-slate-50 border-slate-200 text-slate-700'
                                                                }`}
                                                            >
                                                                <strong>
                                                                    Catatan
                                                                    Panitia:
                                                                </strong>{' '}
                                                                {doc.notes}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="shrink-0">
                                                        {canReupload ? (
                                                            <label className="min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#003B73] bg-white hover:bg-[#EEF4FB] px-4 py-2 text-xs font-bold text-[#003B73] transition-colors cursor-pointer">
                                                                <Upload className="h-3.5 w-3.5" />
                                                                <span>
                                                                    {isUploading
                                                                        ? 'Mengunggah...'
                                                                        : doc.verification_status ===
                                                                            'revision'
                                                                          ? 'Unggah Perbaikan'
                                                                          : doc.file_path
                                                                            ? 'Ganti File'
                                                                            : 'Unggah Foto/PDF'}
                                                                </span>
                                                                <input
                                                                    type="file"
                                                                    accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                                                                    disabled={
                                                                        isUploading
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        void handleFileChange(
                                                                            doc.id,
                                                                            e,
                                                                        )
                                                                    }
                                                                    className="sr-only"
                                                                />
                                                            </label>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 px-3 py-1.5">
                                                                <CheckCircle2 className="h-4 w-4" />
                                                                Terverifikasi
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    )}
                </div>
            </section>

            {applicant && (
                <RegistrationProofModal
                    applicant={applicant}
                    path={applicantPath}
                    academicYearName={academicYear.name}
                    open={proofModalOpen}
                    onClose={() => setProofModalOpen(false)}
                />
            )}
        </PublicShell>
    );
}

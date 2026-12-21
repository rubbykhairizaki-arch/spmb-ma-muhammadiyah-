import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    FileCheck2,
    Info,
    ShieldCheck,
    User,
    Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ArchitecturalGridBackground } from '@/components/spmb/architectural-grid-bg';
import { PublicShell } from '@/components/spmb/public-shell';
import { SpmbLink, useSpmbStore } from '@/data/mockStore';
import { DURATION, EASE_SMOOTH } from '@/lib/motion';
import {
    calculateSpmbFee,
    checkAgeEligibility,
    formatRupiah,
} from '@/utils/spmbLogic';

export function RegisterView() {
    const { academicYear, paths, route, registerApplicant, navigate } =
        useSpmbStore();

    const jalurSlugFromQuery = route.query.get('jalur') ?? '';

    const resolveDefaultPathId = (): number => {
        const matched = paths.find(
            (p) =>
                p.slug === jalurSlugFromQuery && p.applicants_count < p.quota,
        );
        if (matched) {
            return matched.id;
        }
        const available = paths.find((p) => p.applicants_count < p.quota);
        return available?.id ?? paths[0]?.id ?? 1;
    };

    const [pathId, setPathId] = useState<number>(resolveDefaultPathId);
    const [isOrphan, setIsOrphan] = useState<boolean>(false);
    const [hasSiblingHere, setHasSiblingHere] = useState<boolean>(false);
    const [installmentMonths, setInstallmentMonths] = useState<number>(3);

    const [nisn, setNisn] = useState<string>('');
    const [fullName, setFullName] = useState<string>('');
    const [gender, setGender] = useState<'L' | 'P'>('L');
    const [birthPlace, setBirthPlace] = useState<string>('');
    const [birthDate, setBirthDate] = useState<string>('');
    const [previousSchool, setPreviousSchool] = useState<string>('');
    const [averageReportScore, setAverageReportScore] = useState<string>('');

    const [parentName, setParentName] = useState<string>('');
    const [whatsappNumber, setWhatsappNumber] = useState<string>('');
    const [address, setAddress] = useState<string>('');

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState<boolean>(false);

    useEffect(() => {
        if (!jalurSlugFromQuery) {
            return;
        }
        const matched = paths.find(
            (p) =>
                p.slug === jalurSlugFromQuery && p.applicants_count < p.quota,
        );
        if (matched) {
            setPathId(matched.id);
        }
    }, [jalurSlugFromQuery, paths]);

    const activePath = paths.find((p) => p.id === pathId) ?? paths[0]!;
    const feeCalc = calculateSpmbFee(
        activePath,
        isOrphan,
        hasSiblingHere,
        installmentMonths,
    );
    const liveAgeResult = checkAgeEligibility(birthDate, 2026);

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        setErrors({});
        setSubmitting(true);

        const parsedScore =
            averageReportScore.trim() !== ''
                ? Number(averageReportScore)
                : null;

        const result = registerApplicant({
            registration_path_id: pathId,
            nisn,
            full_name: fullName,
            gender,
            birth_place: birthPlace,
            birth_date: birthDate,
            previous_school: previousSchool,
            parent_name: parentName,
            whatsapp_number: whatsappNumber,
            address,
            is_orphan: isOrphan,
            has_sibling_here: hasSiblingHere,
            average_report_score:
                parsedScore !== null && !Number.isNaN(parsedScore)
                    ? parsedScore
                    : null,
            installment_months: installmentMonths,
        });

        setSubmitting(false);

        if (!result.ok || !result.data) {
            setErrors(result.fieldErrors ?? {});
            toast.error(result.message);
            return;
        }

        toast.success(result.message);
        navigate(
            `/cek-status?reg=${encodeURIComponent(result.data.registration_number)}&nisn=${encodeURIComponent(result.data.nisn)}`,
            {
                flashSuccess: `Alhamdulillah! Pendaftaran berhasil disimpan. Catat Nomor Pendaftaran calon murid: ${result.data.registration_number}`,
            },
        );
    };

    const steps = [
        { num: '1', label: 'Isi Biodata', active: true },
        { num: '2', label: 'Unggah Berkas', active: false },
        { num: '3', label: 'Cetak Bukti', active: false },
    ];

    return (
        <PublicShell activePage="register">
            {/* Header Ringkas & Indikator 3 Langkah */}
            <section className="relative overflow-hidden bg-[#EEF4FB] border-b border-[#DCE5F0] py-8 sm:py-11">
                <ArchitecturalGridBackground variant="section" />
                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        <div className="space-y-2">
                            <SpmbLink
                                to="/"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00509D] hover:text-[#002855]"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>Kembali ke Beranda SPMB</span>
                            </SpmbLink>
                            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#002855]">
                                Formulir Pendaftaran Murid Baru
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                {academicYear.wave_name} · TA{' '}
                                {academicYear.name} ·{' '}
                                <strong className="text-[#002855]">
                                    Praktis tanpa wajib akun (dapat diisi
                                    mandiri dari HP atau dibantu di madrasah).
                                </strong>
                            </p>
                        </div>

                        {/* Indikator 3 Langkah */}
                        <ol className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                            {steps.map((step, index) => (
                                <React.Fragment key={step.num}>
                                    <li
                                        className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold border ${
                                            step.active
                                                ? 'bg-[#002855] text-white border-[#002855]'
                                                : 'bg-white text-slate-600 border-[#DCE5F0]'
                                        }`}
                                    >
                                        <span
                                            className={`inline-flex h-5 w-5 items-center justify-center rounded text-[11px] font-bold tabular-nums ${
                                                step.active
                                                    ? 'bg-[#FBBF24] text-[#002855]'
                                                    : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {step.num}
                                        </span>
                                        <span>{step.label}</span>
                                    </li>
                                    {index < steps.length - 1 && (
                                        <span
                                            className="hidden sm:inline text-slate-400 text-xs"
                                            aria-hidden="true"
                                        >
                                            →
                                        </span>
                                    )}
                                </React.Fragment>
                            ))}
                        </ol>
                    </div>
                </div>
            </section>

            {/* Konten Form 2 Kolom */}
            <section className="relative py-10 sm:py-14 bg-[#FAFAF8] overflow-hidden">
                <ArchitecturalGridBackground variant="white" />
                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {Object.keys(errors).length > 0 && (
                        <div className="mb-7 rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3 text-xs sm:text-sm text-rose-900">
                            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                            <div>
                                <p className="font-bold">
                                    Mohon periksa kembali data berikut:
                                </p>
                                <ul className="mt-1 list-disc list-inside space-y-0.5 text-xs">
                                    {Object.values(errors).map((err) => (
                                        <li key={err}>{err}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 items-start"
                    >
                        {/* KOLOM KIRI (8 Kolom): 3 Bagian Formulir Terstruktur */}
                        <div className="lg:col-span-8 space-y-7">
                            {/* BAGIAN 01 — Jalur & Keringanan */}
                            <div className="rounded-2xl border border-[#DCE5F0] bg-white p-5 sm:p-7 space-y-6 shadow-2xs">
                                <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#002855] text-xs font-extrabold text-[#FBBF24] tabular-nums">
                                        01
                                    </span>
                                    <div>
                                        <h2 className="text-base sm:text-lg font-bold text-[#002855]">
                                            Jalur & Keringanan Biaya
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Kuota dihitung otomatis. Jalur yang
                                            penuh dinonaktifkan.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                    {paths.map((p) => {
                                        const remaining = Math.max(
                                            0,
                                            p.quota - p.applicants_count,
                                        );
                                        const isFull = remaining === 0;
                                        const isSelected = p.id === pathId;

                                        return (
                                            <button
                                                key={p.id}
                                                type="button"
                                                disabled={isFull}
                                                onClick={() => setPathId(p.id)}
                                                className={`text-left rounded-xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                                                    isFull
                                                        ? 'border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed'
                                                        : isSelected
                                                          ? 'border-[#003B73] ring-2 ring-[#003B73]/20 bg-[#EEF4FB] cursor-pointer'
                                                          : 'border-[#E2E8F0] bg-white hover:border-[#003B73]/50 cursor-pointer'
                                                }`}
                                            >
                                                <div className="space-y-1.5">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span
                                                            className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                                                                p.discount_percent ===
                                                                100
                                                                    ? 'bg-emerald-100 text-emerald-900'
                                                                    : p.discount_percent >
                                                                        0
                                                                      ? 'bg-amber-100 text-amber-900'
                                                                      : 'bg-slate-100 text-slate-700'
                                                            }`}
                                                        >
                                                            {p.discount_percent ===
                                                            100
                                                                ? 'Gratis 100%'
                                                                : p.discount_percent >
                                                                    0
                                                                  ? `Potongan ${p.discount_percent}%`
                                                                  : 'Biaya Reguler'}
                                                        </span>
                                                        {isSelected && (
                                                            <CheckCircle2 className="h-4 w-4 text-[#003B73]" />
                                                        )}
                                                    </div>
                                                    <div className="text-sm font-bold text-[#002855]">
                                                        {p.name}
                                                    </div>
                                                </div>

                                                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs tabular-nums">
                                                    <span className="text-slate-500">
                                                        Sisa Kuota:
                                                    </span>
                                                    <span
                                                        className={`font-bold ${
                                                            isFull
                                                                ? 'text-rose-600'
                                                                : 'text-[#002855]'
                                                        }`}
                                                    >
                                                        {isFull
                                                            ? 'Penuh'
                                                            : `${remaining} / ${p.quota} Kursi`}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <label className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 cursor-pointer hover:border-[#003B73]/40">
                                        <input
                                            type="checkbox"
                                            checked={isOrphan}
                                            onChange={(e) =>
                                                setIsOrphan(e.target.checked)
                                            }
                                            className="mt-0.5 h-4 w-4 accent-[#003B73]"
                                        />
                                        <div className="text-xs leading-snug">
                                            <span className="font-bold text-slate-900 tabular-nums">
                                                Anak Yatim / Piatu (+50%)
                                            </span>
                                            <p className="text-slate-500 mt-0.5">
                                                Tambahan potongan biaya masuk
                                                madrasah.
                                            </p>
                                        </div>
                                    </label>

                                    <label className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 cursor-pointer hover:border-[#003B73]/40">
                                        <input
                                            type="checkbox"
                                            checked={hasSiblingHere}
                                            onChange={(e) =>
                                                setHasSiblingHere(
                                                    e.target.checked,
                                                )
                                            }
                                            className="mt-0.5 h-4 w-4 accent-[#003B73]"
                                        />
                                        <div className="text-xs leading-snug">
                                            <span className="font-bold text-slate-900 tabular-nums">
                                                Saudara Kandung di MA (+15%)
                                            </span>
                                            <p className="text-slate-500 mt-0.5">
                                                Memiliki kakak/adik aktif di MA
                                                Muhammadiyah Kadudampit.
                                            </p>
                                        </div>
                                    </label>
                                </div>

                                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5">
                                    <div className="flex items-center justify-between text-xs sm:text-sm">
                                        <label
                                            htmlFor="reg-installment-slider"
                                            className="font-semibold text-slate-800"
                                        >
                                            Rencana Angsuran Daftar Ulang
                                        </label>
                                        <span className="font-bold text-[#003B73] tabular-nums">
                                            {feeCalc.finalFee === 0
                                                ? 'Bebas Biaya (Gratis)'
                                                : installmentMonths === 1
                                                  ? '1x Pembayaran Lunas'
                                                  : `Cicilan ${installmentMonths}x Bulan`}
                                        </span>
                                    </div>
                                    <input
                                        id="reg-installment-slider"
                                        type="range"
                                        min={1}
                                        max={6}
                                        step={1}
                                        disabled={feeCalc.finalFee === 0}
                                        value={installmentMonths}
                                        onChange={(e) =>
                                            setInstallmentMonths(
                                                Number(e.target.value),
                                            )
                                        }
                                        className="w-full accent-[#003B73] cursor-pointer disabled:opacity-40"
                                    />
                                    <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                                        <span>1x (Lunas)</span>
                                        <span>2x</span>
                                        <span>3x</span>
                                        <span>4x</span>
                                        <span>5x</span>
                                        <span>6x Bulan</span>
                                    </div>
                                </div>
                            </div>

                            {/* BAGIAN 02 — Biodata Calon Siswa (+ Validasi Usia Inline) */}
                            <div className="rounded-2xl border border-[#DCE5F0] bg-white p-5 sm:p-7 space-y-5 shadow-2xs">
                                <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#002855] text-xs font-extrabold text-[#FBBF24] tabular-nums">
                                        02
                                    </span>
                                    <div>
                                        <h2 className="text-base sm:text-lg font-bold text-[#002855] flex items-center gap-2">
                                            <User className="h-4 w-4 text-[#003B73]" />
                                            <span>Biodata Calon Siswa</span>
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Isi sesuai Kartu Keluarga, Akta
                                            Kelahiran, atau Rapor SMP/MTs.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div>
                                        <label
                                            htmlFor="field-nisn"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            NISN (Tepat 10 Digit Angka){' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="field-nisn"
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={10}
                                            placeholder="Contoh: 0112233445"
                                            value={nisn}
                                            onChange={(e) =>
                                                setNisn(
                                                    e.target.value.replace(
                                                        /\D/g,
                                                        '',
                                                    ),
                                                )
                                            }
                                            className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 ${
                                                errors.nisn
                                                    ? 'border-rose-400 focus:ring-rose-200'
                                                    : 'border-slate-300 focus:border-[#003B73] focus:ring-[#003B73]/20'
                                            }`}
                                        />
                                        <div className="mt-1 flex justify-between text-[11px] text-slate-500 tabular-nums">
                                            <span>
                                                Digunakan sebagai kunci Cek
                                                Status
                                            </span>
                                            <span>{nisn.length}/10 digit</span>
                                        </div>
                                        {errors.nisn && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.nisn}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="field-gender"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            Jenis Kelamin{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <div
                                            id="field-gender"
                                            className="grid grid-cols-2 gap-2.5"
                                        >
                                            {(
                                                [
                                                    ['L', 'Laki-laki'],
                                                    ['P', 'Perempuan'],
                                                ] as const
                                            ).map(([val, label]) => (
                                                <button
                                                    key={val}
                                                    type="button"
                                                    onClick={() =>
                                                        setGender(val)
                                                    }
                                                    className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                                                        gender === val
                                                            ? 'border-[#003B73] bg-[#EEF4FB] text-[#002855]'
                                                            : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label
                                            htmlFor="field-fullname"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            Nama Lengkap Calon Siswa{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="field-fullname"
                                            type="text"
                                            placeholder="Masukkan nama lengkap sesuai Akta Kelahiran"
                                            value={fullName}
                                            onChange={(e) =>
                                                setFullName(e.target.value)
                                            }
                                            className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                                                errors.full_name
                                                    ? 'border-rose-400 focus:ring-rose-200'
                                                    : 'border-slate-300 focus:border-[#003B73] focus:ring-[#003B73]/20'
                                            }`}
                                        />
                                        {errors.full_name && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.full_name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="field-birthplace"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            Tempat Lahir{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="field-birthplace"
                                            type="text"
                                            placeholder="Contoh: Sukabumi"
                                            value={birthPlace}
                                            onChange={(e) =>
                                                setBirthPlace(e.target.value)
                                            }
                                            className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                                                errors.birth_place
                                                    ? 'border-rose-400 focus:ring-rose-200'
                                                    : 'border-slate-300 focus:border-[#003B73] focus:ring-[#003B73]/20'
                                            }`}
                                        />
                                        {errors.birth_place && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.birth_place}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="field-birthdate"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            Tanggal Lahir{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="field-birthdate"
                                            type="date"
                                            value={birthDate}
                                            onChange={(e) =>
                                                setBirthDate(e.target.value)
                                            }
                                            className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                                                errors.birth_date
                                                    ? 'border-rose-400 focus:ring-rose-200'
                                                    : 'border-slate-300 focus:border-[#003B73] focus:ring-[#003B73]/20'
                                            }`}
                                        />
                                        {/* Validasi Kelayakan Usia Inline Otomatis (Acuan per 1 Juli 2026: 13-21 Tahun) */}
                                        {liveAgeResult ? (
                                            <div
                                                className={`mt-2 rounded-xl px-3 py-2 text-xs flex items-start gap-2 border tabular-nums ${
                                                    liveAgeResult.eligible
                                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                                        : 'bg-rose-50 border-rose-200 text-rose-900'
                                                }`}
                                            >
                                                {liveAgeResult.eligible ? (
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                                ) : (
                                                    <AlertCircle className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
                                                )}
                                                <span>
                                                    <strong>
                                                        {liveAgeResult.age}{' '}
                                                        tahun
                                                    </strong>{' '}
                                                    (per 1 Juli 2026) —{' '}
                                                    {liveAgeResult.eligible
                                                        ? 'Memenuhi syarat usia Kelas X MA (13–21 tahun).'
                                                        : liveAgeResult.title}
                                                </span>
                                            </div>
                                        ) : (
                                            <p className="mt-1 text-[11px] text-slate-500">
                                                Syarat usia: 13–21 tahun per 1
                                                Juli 2026.
                                            </p>
                                        )}
                                        {errors.birth_date && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.birth_date}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="field-school"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            Asal Sekolah (SMP / MTs){' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="field-school"
                                            type="text"
                                            placeholder="Contoh: MTs Muhammadiyah Kadudampit"
                                            value={previousSchool}
                                            onChange={(e) =>
                                                setPreviousSchool(
                                                    e.target.value,
                                                )
                                            }
                                            className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                                                errors.previous_school
                                                    ? 'border-rose-400 focus:ring-rose-200'
                                                    : 'border-slate-300 focus:border-[#003B73] focus:ring-[#003B73]/20'
                                            }`}
                                        />
                                        {errors.previous_school && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.previous_school}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="field-score"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            Rata-rata Nilai Rapor{' '}
                                            <span className="text-slate-400 font-normal">
                                                (Opsional)
                                            </span>
                                        </label>
                                        <input
                                            id="field-score"
                                            type="number"
                                            min={0}
                                            max={100}
                                            step="0.1"
                                            placeholder="Contoh: 84.5"
                                            value={averageReportScore}
                                            onChange={(e) =>
                                                setAverageReportScore(
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums focus:border-[#003B73] focus:outline-none focus:ring-2 focus:ring-[#003B73]/20"
                                        />
                                        {errors.average_report_score && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.average_report_score}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* BAGIAN 03 — Data Orang Tua / Wali & Alamat */}
                            <div className="rounded-2xl border border-[#DCE5F0] bg-white p-5 sm:p-7 space-y-5 shadow-2xs">
                                <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#002855] text-xs font-extrabold text-[#FBBF24] tabular-nums">
                                        03
                                    </span>
                                    <div>
                                        <h2 className="text-base sm:text-lg font-bold text-[#002855] flex items-center gap-2">
                                            <Users className="h-4 w-4 text-[#003B73]" />
                                            <span>
                                                Data Orang Tua / Wali & Alamat
                                            </span>
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Nomor WhatsApp digunakan panitia
                                            untuk informasi jadwal asesmen BTQ.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div>
                                        <label
                                            htmlFor="field-parent"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            Nama Orang Tua / Wali{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="field-parent"
                                            type="text"
                                            placeholder="Contoh: Bapak Hendra Suryana"
                                            value={parentName}
                                            onChange={(e) =>
                                                setParentName(e.target.value)
                                            }
                                            className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                                                errors.parent_name
                                                    ? 'border-rose-400 focus:ring-rose-200'
                                                    : 'border-slate-300 focus:border-[#003B73] focus:ring-[#003B73]/20'
                                            }`}
                                        />
                                        {errors.parent_name && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.parent_name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="field-wa"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            Nomor WhatsApp Aktif{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="field-wa"
                                            type="tel"
                                            placeholder="Contoh: 085721445566"
                                            value={whatsappNumber}
                                            onChange={(e) =>
                                                setWhatsappNumber(
                                                    e.target.value,
                                                )
                                            }
                                            className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2 ${
                                                errors.whatsapp_number
                                                    ? 'border-rose-400 focus:ring-rose-200'
                                                    : 'border-slate-300 focus:border-[#003B73] focus:ring-[#003B73]/20'
                                            }`}
                                        />
                                        {errors.whatsapp_number && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.whatsapp_number}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label
                                            htmlFor="field-address"
                                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                                        >
                                            Alamat Lengkap Tempat Tinggal{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <textarea
                                            id="field-address"
                                            rows={3}
                                            placeholder="Tuliskan Kampung/Jalan, RT/RW, Desa/Kelurahan, Kecamatan, dan Kabupaten"
                                            value={address}
                                            onChange={(e) =>
                                                setAddress(e.target.value)
                                            }
                                            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                                                errors.address
                                                    ? 'border-rose-400 focus:ring-rose-200'
                                                    : 'border-slate-300 focus:border-[#003B73] focus:ring-[#003B73]/20'
                                            }`}
                                        />
                                        {errors.address && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.address}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* KOLOM KANAN (4 Kolom): Sticky Ringkasan Biaya & Syarat Berkas */}
                        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
                            <div className="rounded-2xl border border-[#DCE5F0] bg-white overflow-hidden shadow-xs">
                                <div className="bg-[#002855] p-5 text-white space-y-3 tabular-nums">
                                    <div className="flex items-center justify-between text-xs text-[#FBBF24] font-semibold">
                                        <span>RINGKASAN BIAYA OTOMATIS</span>
                                        <ShieldCheck className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-slate-300">
                                            Jalur Terpilih:
                                        </div>
                                        <div className="text-base font-bold">
                                            {activePath.name}
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-white/15 space-y-1.5 text-xs">
                                        <div className="flex justify-between text-slate-300">
                                            <span>Biaya Dasar</span>
                                            <span>
                                                {formatRupiah(feeCalc.baseFee)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-slate-300">
                                            <span>
                                                Total Potongan (
                                                {feeCalc.totalDiscountPercent}%)
                                            </span>
                                            <span className="text-[#FBBF24] font-semibold">
                                                -{' '}
                                                {formatRupiah(
                                                    feeCalc.discountAmount,
                                                )}
                                            </span>
                                        </div>
                                        <div className="pt-2 flex items-baseline justify-between gap-2">
                                            <span className="font-semibold text-white">
                                                Estimasi Biaya Akhir
                                            </span>
                                            <AnimatePresence
                                                mode="wait"
                                                initial={false}
                                            >
                                                <motion.span
                                                    key={feeCalc.finalFee}
                                                    initial={{
                                                        opacity: 0,
                                                        y: 5,
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0,
                                                    }}
                                                    exit={{ opacity: 0, y: -5 }}
                                                    transition={{
                                                        duration:
                                                            DURATION.micro,
                                                        ease: EASE_SMOOTH,
                                                    }}
                                                    className="text-xl font-extrabold text-[#FBBF24] break-words"
                                                >
                                                    {feeCalc.finalFee === 0
                                                        ? 'GRATIS (Rp 0)'
                                                        : formatRupiah(
                                                              feeCalc.finalFee,
                                                          )}
                                                </motion.span>
                                            </AnimatePresence>
                                        </div>
                                        <div className="text-[11px] text-slate-300 flex justify-between gap-2 pt-1">
                                            <span>Skema Pembayaran:</span>
                                            <span className="font-semibold text-white text-right">
                                                {feeCalc.finalFee === 0
                                                    ? 'Beasiswa Penuh'
                                                    : `${feeCalc.installmentMonths}x @ ${formatRupiah(feeCalc.monthlyInstallment)}/bln`}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-5 space-y-4">
                                    <div>
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#002855] flex items-center gap-1.5">
                                            <FileCheck2 className="h-4 w-4 text-[#003B73]" />
                                            <span>
                                                Dokumen Syarat Jalur Ini
                                            </span>
                                        </h3>
                                        <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                                            {activePath.required_documents.map(
                                                (doc) => (
                                                    <li
                                                        key={doc}
                                                        className="flex items-start gap-2"
                                                    >
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-[#003B73] shrink-0 mt-0.5" />
                                                        <span>{doc}</span>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    </div>

                                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
                                        <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                                        <p className="leading-relaxed">
                                            <strong>
                                                Berkas tidak wajib diunggah saat
                                                ini.
                                            </strong>{' '}
                                            Setelah menekan tombol kirim, Anda
                                            akan mendapatkan Nomor Pendaftaran
                                            dan dapat mengunggah berkas kapan
                                            saja di menu Cek Status.
                                        </p>
                                    </div>

                                    <motion.button
                                        type="submit"
                                        whileTap={{ scale: 0.98 }}
                                        disabled={submitting}
                                        className="group min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#003B73] hover:bg-[#002855] disabled:opacity-60 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
                                    >
                                        <span>
                                            {submitting
                                                ? 'Menyimpan Pendaftaran...'
                                                : 'Kirim Pendaftaran Sekarang'}
                                        </span>
                                        <ArrowRight className="h-4 w-4 text-[#FBBF24] transition-transform duration-200 group-hover:translate-x-1" />
                                    </motion.button>
                                </div>
                            </div>
                        </aside>
                    </form>
                </div>
            </section>
        </PublicShell>
    );
}

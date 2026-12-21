import type {
    AgeEligibilityResult,
    Applicant,
    ApplicantStatus,
    BtqLevel,
    DocumentVerificationStatus,
    FeeCalculationResult,
    PlacementEvaluationResult,
    RegistrationPath,
} from '@/types/spmb';

export const SCHOOL_INFO = {
    name: 'MA Muhammadiyah Kadudampit',
    foundation: 'Pimpinan Daerah Muhammadiyah Kabupaten Sukabumi',
    council: 'Majelis Pendidikan Dasar, Menengah, dan Pendidikan Nonformal',
    shortAddress: 'Kp. Cipetir, Kec. Kadudampit, Kab. Sukabumi',
    fullAddress:
        'Kp. Cipetir RT 02/RW 01, Kec. Kadudampit, Kabupaten Sukabumi, Jawa Barat 43153',
    serviceHours: 'Senin–Sabtu, 08.00–14.00 WIB',
    whatsappDisplay: '0857-2345-6789',
    whatsappNumber: '6285723456789',
    email: 'spmb@mamkadudampit.sch.id',
    nsm: '131232020045',
    npsn: '20277184',
} as const;

export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatDateIndo(dateString: string): string {
    if (!dateString) {
        return '-';
    }
    const parsed = new Date(dateString);
    if (Number.isNaN(parsed.getTime())) {
        return dateString;
    }
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(parsed);
}

/**
 * Modul 2: Simulasi Biaya Masuk, Akumulasi Potongan (maksimal 100%), & Rencana Angsuran 1-6 Bulan.
 */
export function calculateSpmbFee(
    path: Pick<RegistrationPath, 'base_fee' | 'discount_percent'> | undefined,
    isOrphan: boolean,
    hasSiblingHere: boolean,
    installmentMonths: number,
): FeeCalculationResult {
    const baseFee = path?.base_fee ?? 1_200_000;
    const pathDiscountPercent = path?.discount_percent ?? 0;
    const orphanDiscountPercent = isOrphan ? 50 : 0;
    const siblingDiscountPercent = hasSiblingHere ? 15 : 0;

    const totalDiscountPercent = Math.min(
        100,
        pathDiscountPercent + orphanDiscountPercent + siblingDiscountPercent,
    );
    const discountAmount = Math.round((baseFee * totalDiscountPercent) / 100);
    const finalFee = Math.max(0, baseFee - discountAmount);
    const safeMonths = Math.min(
        6,
        Math.max(1, Math.round(installmentMonths || 1)),
    );
    const monthlyInstallment =
        finalFee > 0 ? Math.ceil(finalFee / safeMonths) : 0;

    return {
        baseFee,
        pathDiscountPercent,
        orphanDiscountPercent,
        siblingDiscountPercent,
        totalDiscountPercent,
        discountAmount,
        finalFee,
        installmentMonths: safeMonths,
        monthlyInstallment,
    };
}

/**
 * Validasi kelayakan usia otomatis inline pada formulir pendaftaran (acuan per 1 Juli 2026: 13-21 tahun).
 */
export function checkAgeEligibility(
    birthDate: string,
    entryYear = 2026,
): AgeEligibilityResult | null {
    if (!birthDate) {
        return null;
    }
    const dob = new Date(`${birthDate}T00:00:00`);
    if (Number.isNaN(dob.getTime())) {
        return null;
    }

    const referenceDate = new Date(entryYear, 6, 1); // 1 Juli 2026
    let age = referenceDate.getFullYear() - dob.getFullYear();
    const monthDiff = referenceDate.getMonth() - dob.getMonth();
    if (
        monthDiff < 0 ||
        (monthDiff === 0 && referenceDate.getDate() < dob.getDate())
    ) {
        age--;
    }

    const referenceDateLabel = `1 Juli ${entryYear}`;

    if (age > 21) {
        return {
            eligible: false,
            age,
            referenceDateLabel,
            title: 'Melebihi Batas Usia Reguler MA',
            message: `Per ${referenceDateLabel}, usia tercatat ${age} tahun (batas maksimal reguler Kelas X MA adalah 21 tahun). Silakan hubungi Panitia SPMB untuk konsultasi lebih lanjut.`,
        };
    }

    if (age < 13) {
        return {
            eligible: false,
            age,
            referenceDateLabel,
            title: 'Belum Memenuhi Usia Minimal Kelas X',
            message: `Per ${referenceDateLabel}, usia tercatat ${age} tahun (minimal 13 tahun untuk jenjang Kelas X MA). Mohon periksa kembali tahun lahir yang dimasukkan.`,
        };
    }

    return {
        eligible: true,
        age,
        referenceDateLabel,
        title: 'Memenuhi Syarat Usia Kelas X',
        message: `Per ${referenceDateLabel}, usia calon murid adalah ${age} tahun dan memenuhi syarat pendaftaran Kelas X MA Muhammadiyah Kadudampit.`,
    };
}

/**
 * Modul 3: Rumus Pemetaan Asesmen BTQ Otomatis (IPO Inti).
 * Nilai Akhir = (0.4 x Akademik) + (0.4 x BTQ) + (0.2 x Wawancara)
 */
export function evaluateBtqPlacement(
    academicScore: number,
    btqScore: number,
    interviewScore: number,
): PlacementEvaluationResult {
    const safeAcademic = Math.min(100, Math.max(0, Number(academicScore) || 0));
    const safeBtq = Math.min(100, Math.max(0, Number(btqScore) || 0));
    const safeInterview = Math.min(
        100,
        Math.max(0, Number(interviewScore) || 0),
    );

    const rawFinal =
        0.4 * safeAcademic + 0.4 * safeBtq + 0.2 * safeInterview;
    const finalScore = Number(rawFinal.toFixed(1));

    let btqLevel: BtqLevel = 'cukup';
    let btqLevelLabel = 'Cukup';
    if (safeBtq >= 80) {
        btqLevel = 'lancar';
        btqLevelLabel = 'Lancar';
    } else if (safeBtq < 60) {
        btqLevel = 'perlu_bimbingan';
        btqLevelLabel = 'Perlu Bimbingan';
    }

    let recommendedClass = 'Kelas X — Reguler';
    let explanation =
        'Murid ditempatkan di kelas reguler dengan pembinaan tahsin terjadwal dan kurikulum terpadu madrasah.';

    if (safeBtq < 60) {
        recommendedClass = 'Kelas X — Pendampingan BTQ Khusus';
        explanation =
            'Murid tetap diterima dan memperoleh jam bimbingan intensif Baca Tulis Al-Qur’an secara bertahap sejak awal semester.';
    } else if (finalScore >= 85 && safeBtq >= 80) {
        recommendedClass = 'Kelas X — Unggulan / Tahfidz';
        explanation =
            'Capaian akademik dan kelancaran tajwid sangat baik. Direkomendasikan masuk kelas pengayaan akademik & tahfidz Al-Qur’an.';
    }

    return {
        finalScore,
        btqLevel,
        btqLevelLabel,
        recommendedClass,
        explanation,
    };
}

export function getBtqLevelLabel(level: BtqLevel): string {
    switch (level) {
        case 'lancar':
            return 'Lancar';
        case 'cukup':
            return 'Cukup';
        case 'perlu_bimbingan':
            return 'Perlu Bimbingan';
    }
}

export function getStatusMeta(status: ApplicantStatus): {
    label: string;
    shortLabel: string;
    badgeClass: string;
    dotClass: string;
    description: string;
} {
    switch (status) {
        case 'pending':
            return {
                label: 'Menunggu Verifikasi Panitia',
                shortLabel: 'Menunggu',
                badgeClass:
                    'bg-amber-50 text-amber-800 border border-amber-200',
                dotClass: 'bg-amber-500',
                description:
                    'Data pendaftaran telah tercatat. Silakan unggah foto/PDF berkas persyaratan di bawah ini atau serahkan salinan fisiknya langsung ke Panitia SPMB di madrasah.',
            };
        case 'verified':
            return {
                label: 'Berkas Terverifikasi · Siap Asesmen BTQ',
                shortLabel: 'Terverifikasi',
                badgeClass:
                    'bg-[#003B73]/10 text-[#002855] border border-[#003B73]/25',
                dotClass: 'bg-[#003B73]',
                description:
                    'Seluruh berkas persyaratan telah dinyatakan valid oleh panitia. Silakan mengikuti jadwal pemetaan BTQ dan wawancara di MA Muhammadiyah Kadudampit.',
            };
        case 'accepted':
            return {
                label: 'Diterima Sebagai Murid Baru',
                shortLabel: 'Diterima',
                badgeClass:
                    'bg-emerald-50 text-emerald-800 border border-emerald-200',
                dotClass: 'bg-emerald-600',
                description:
                    'Alhamdulillah, selamat bergabung di MA Muhammadiyah Kadudampit. Silakan cetak Bukti Pendaftaran resmi dan lakukan konfirmasi daftar ulang bersama orang tua/wali.',
            };
        case 'revision':
            return {
                label: 'Perlu Revisi Berkas',
                shortLabel: 'Perlu Revisi',
                badgeClass: 'bg-rose-50 text-rose-800 border border-rose-200',
                dotClass: 'bg-rose-600',
                description:
                    'Terdapat dokumen yang perlu diperbaiki sesuai catatan panitia di bawah ini. Silakan unggah ulang foto/PDF yang lebih jelas.',
            };
    }
}

export function getDocStatusMeta(status: DocumentVerificationStatus): {
    label: string;
    badgeClass: string;
} {
    switch (status) {
        case 'missing':
            return {
                label: 'Belum Ada',
                badgeClass:
                    'bg-slate-100 text-slate-600 border border-slate-200',
            };
        case 'pending':
            return {
                label: 'Menunggu Cek',
                badgeClass:
                    'bg-amber-50 text-amber-800 border border-amber-200',
            };
        case 'valid':
            return {
                label: 'Valid',
                badgeClass:
                    'bg-emerald-50 text-emerald-800 border border-emerald-200',
            };
        case 'revision':
            return {
                label: 'Perlu Revisi',
                badgeClass: 'bg-rose-50 text-rose-800 border border-rose-200',
            };
    }
}

export function buildWhatsAppConfirmationUrl(
    applicant: Applicant,
    pathName: string,
): string {
    const message = [
        `Assalamu'alaikum Wr. Wb. Panitia SPMB ${SCHOOL_INFO.name},`,
        '',
        'Saya ingin mengonfirmasi pendaftaran murid baru dengan data berikut:',
        `- No. Pendaftaran: *${applicant.registration_number}*`,
        `- Nama Calon Murid: *${applicant.full_name}*`,
        `- NISN: *${applicant.nisn}*`,
        `- Jalur Pendaftaran: *${pathName}*`,
        `- Asal Sekolah: *${applicant.previous_school}*`,
        '',
        'Mohon arahan jadwal selanjutnya. Terima kasih.',
    ].join('\n');

    return `https://wa.me/${SCHOOL_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

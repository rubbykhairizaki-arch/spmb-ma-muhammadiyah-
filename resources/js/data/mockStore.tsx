import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';
import type {
    AcademicYear,
    Applicant,
    ApplicantStatus,
    AssessmentInputPayload,
    DocumentVerificationPayload,
    PanitiaUser,
    RegistrationFormPayload,
    RegistrationPath,
} from '@/types/spmb';
import {
    calculateSpmbFee,
    checkAgeEligibility,
    evaluateBtqPlacement,
} from '@/utils/spmbLogic';

const STORAGE_KEY_APPLICANTS = 'spmb_mam_kadudampit_kp_v2';
const STORAGE_KEY_AUTH = 'spmb_mam_kadudampit_panitia_auth_v2';

const DEMO_PANITIA_ACCOUNT: PanitiaUser = {
    name: 'Ust. H. Dadang Suherman, S.Ag.',
    role: 'Ketua Panitia SPMB',
    email: 'panitia@mamkadudampit.sch.id',
};

export const INITIAL_REGISTRATION_PATHS: Omit<
    RegistrationPath,
    'applicants_count'
>[] = [
    {
        id: 1,
        academic_year_id: 1,
        name: 'Jalur Reguler',
        short_name: 'Reguler',
        slug: 'reguler',
        badge_text: 'Kuota Utama · Angsuran s/d 6 Bulan',
        quota: 50,
        base_fee: 1_200_000,
        discount_percent: 0,
        description:
            'Terbuka bagi seluruh lulusan SMP/MTs sederajat dengan komitmen pembinaan akhlak, kurikulum terpadu Kementerian Agama, serta keleluasaan rencana angsuran biaya daftar ulang hingga 6 bulan.',
        required_documents: [
            'Fotokopi / Foto Kartu Keluarga (KK)',
            'Fotokopi / Foto Akta Kelahiran',
            'Fotokopi Rapor Semester 1–5 atau Surat Keterangan Lulus (SKL)',
            'Pas Foto Berwarna Ukuran 3x4 (Latar Biru/Merah)',
        ],
        is_active: true,
    },
    {
        id: 2,
        academic_year_id: 1,
        name: 'Jalur Prestasi',
        short_name: 'Prestasi',
        slug: 'prestasi',
        badge_text: 'Potongan Biaya Masuk 50%',
        quota: 20,
        base_fee: 1_200_000,
        discount_percent: 50,
        description:
            'Apresiasi khusus bagi lulusan SMP/MTs yang memiliki capaian peringkat kelas (1–5), hafalan Al-Qur’an minimal 1 Juz, atau sertifikat kejuaraan akademik, olahraga, seni, dan organisasi pelajar.',
        required_documents: [
            'Fotokopi / Foto Kartu Keluarga (KK)',
            'Fotokopi / Foto Akta Kelahiran',
            'Fotokopi Rapor Semester 1–5 atau Surat Keterangan Lulus (SKL)',
            'Pas Foto Berwarna Ukuran 3x4 (Latar Biru/Merah)',
            'Sertifikat Prestasi / Piagam Kejuaraan / Surat Keterangan Tahfidz',
        ],
        is_active: true,
    },
    {
        id: 3,
        academic_year_id: 1,
        name: 'Jalur Beasiswa Yatim & Dhuafa',
        short_name: 'Beasiswa Yatim & Dhuafa',
        slug: 'beasiswa-yatim-dhuafa',
        badge_text: 'Bebas Biaya Masuk 100% (Gratis)',
        quota: 20,
        base_fee: 1_200_000,
        discount_percent: 100,
        description:
            'Program kepedulian pendidikan Persyarikatan Muhammadiyah agar tidak ada lulusan SMP/MTs di Kadudampit dan Sukabumi yang terputus sekolah karena kendala biaya maupun kehilangan orang tua.',
        required_documents: [
            'Fotokopi / Foto Kartu Keluarga (KK)',
            'Fotokopi / Foto Akta Kelahiran',
            'Fotokopi Rapor Semester 1–5 atau Surat Keterangan Lulus (SKL)',
            'Pas Foto Berwarna Ukuran 3x4 (Latar Biru/Merah)',
            'Surat Keterangan Tidak Mampu (SKTM) / Keterangan Yatim dari Desa atau DKM',
        ],
        is_active: true,
    },
];

export const INITIAL_ACADEMIC_YEAR_META: Omit<
    AcademicYear,
    'registration_paths'
> = {
    id: 1,
    name: '2026/2027',
    wave_name: 'Gelombang 1',
    wave_period: '1 Januari – 30 April 2026',
    start_date: '2026-01-01',
    end_date: '2026-04-30',
    total_quota: 90,
    is_active: true,
};

/**
 * 5 Data Pendaftar Dummy Realistis (Mencakup 3 Jalur & 4 Status + Hasil Asesmen BTQ Lengkap)
 */
export const INITIAL_APPLICANTS: Applicant[] = [
    {
        id: 1,
        registration_number: 'SPMB-2627-0001',
        academic_year_id: 1,
        registration_path_id: 2, // Jalur Prestasi
        nisn: '0112233441',
        full_name: 'Muhammad Rizki Pratama',
        gender: 'L',
        birth_place: 'Sukabumi',
        birth_date: '2011-03-18',
        previous_school: 'MTs Muhammadiyah Kadudampit',
        parent_name: 'Bapak Hendra Suryana',
        whatsapp_number: '085721445566',
        address:
            'Kp. Cipetir RT 03/RW 02, Kec. Kadudampit, Kab. Sukabumi',
        is_orphan: false,
        has_sibling_here: false,
        average_report_score: 88.5,
        base_fee: 1_200_000,
        discount_percent: 50,
        discount_amount: 600_000,
        final_fee: 600_000,
        installment_months: 3,
        status: 'accepted',
        placement_group: 'Kelas X — Unggulan / Tahfidz',
        created_at: '2026-02-10T08:45:00+07:00',
        documents: [
            {
                id: 101,
                applicant_id: 1,
                document_type: 'Fotokopi / Foto Kartu Keluarga (KK)',
                file_path: 'spmb-documents/SPMB-2627-0001/kk-rizki.pdf',
                file_name: 'KK_Muhammad_Rizki_Pratama.pdf',
                file_size_kb: 420,
                file_mime: 'application/pdf',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 102,
                applicant_id: 1,
                document_type: 'Fotokopi / Foto Akta Kelahiran',
                file_path: 'spmb-documents/SPMB-2627-0001/akta-rizki.jpg',
                file_name: 'Akta_Lahir_Rizki.jpg',
                file_size_kb: 380,
                file_mime: 'image/jpeg',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 103,
                applicant_id: 1,
                document_type:
                    'Fotokopi Rapor Semester 1–5 atau Surat Keterangan Lulus (SKL)',
                file_path: 'spmb-documents/SPMB-2627-0001/rapor-rizki.pdf',
                file_name: 'Rapor_Sem1_5_Rizki.pdf',
                file_size_kb: 910,
                file_mime: 'application/pdf',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 104,
                applicant_id: 1,
                document_type:
                    'Pas Foto Berwarna Ukuran 3x4 (Latar Biru/Merah)',
                file_path: 'spmb-documents/SPMB-2627-0001/foto-rizki.jpg',
                file_name: 'PasFoto_3x4_Rizki.jpg',
                file_size_kb: 245,
                file_mime: 'image/jpeg',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 105,
                applicant_id: 1,
                document_type:
                    'Sertifikat Prestasi / Piagam Kejuaraan / Surat Keterangan Tahfidz',
                file_path: 'spmb-documents/SPMB-2627-0001/tahfidz-2juz.pdf',
                file_name: 'Syahadah_Tahfidz_2_Juz.pdf',
                file_size_kb: 515,
                file_mime: 'application/pdf',
                verification_status: 'valid',
                notes: null,
            },
        ],
        assessment: {
            id: 1,
            applicant_id: 1,
            academic_score: 88,
            btq_score: 86,
            interview_score: 90,
            final_score: 87.6,
            btq_level: 'lancar',
            recommended_class: 'Kelas X — Unggulan / Tahfidz',
            notes: 'Bacaan Al-Qur’an tartil, makharijul huruf sangat baik, memiliki hafalan Juz 30 & Juz 29 dengan lancar.',
            assessed_at: '2026-02-14T10:20:00+07:00',
            assessor_name: 'Ust. H. Dadang Suherman, S.Ag.',
        },
    },
    {
        id: 2,
        registration_number: 'SPMB-2627-0002',
        academic_year_id: 1,
        registration_path_id: 1, // Jalur Reguler + Saudara Kandung
        nisn: '0114567892',
        full_name: 'Siti Nurhaliza Rahmawati',
        gender: 'P',
        birth_place: 'Sukabumi',
        birth_date: '2011-07-04',
        previous_school: 'SMPN 1 Kadudampit',
        parent_name: 'Ibu Neneng Hasanah',
        whatsapp_number: '081382334455',
        address:
            'Kp. Sungapan RT 01/RW 04, Desa Kadudampit, Kec. Kadudampit, Kab. Sukabumi',
        is_orphan: false,
        has_sibling_here: true,
        average_report_score: 82.0,
        base_fee: 1_200_000,
        discount_percent: 15,
        discount_amount: 180_000,
        final_fee: 1_020_000,
        installment_months: 6,
        status: 'revision',
        placement_group: null,
        created_at: '2026-02-15T13:10:00+07:00',
        documents: [
            {
                id: 201,
                applicant_id: 2,
                document_type: 'Fotokopi / Foto Kartu Keluarga (KK)',
                file_path: 'spmb-documents/SPMB-2627-0002/kk-siti-blur.jpg',
                file_name: 'Foto_KK_Siti.jpg',
                file_size_kb: 310,
                file_mime: 'image/jpeg',
                verification_status: 'revision',
                notes: 'Foto Kartu Keluarga agak buram pada kolom NIK siswa. Mohon unggah ulang foto yang lebih terang dan terbaca jelas.',
            },
            {
                id: 202,
                applicant_id: 2,
                document_type: 'Fotokopi / Foto Akta Kelahiran',
                file_path: 'spmb-documents/SPMB-2627-0002/akta-siti.jpg',
                file_name: 'Akta_Kelahiran_Siti.jpg',
                file_size_kb: 410,
                file_mime: 'image/jpeg',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 203,
                applicant_id: 2,
                document_type:
                    'Fotokopi Rapor Semester 1–5 atau Surat Keterangan Lulus (SKL)',
                file_path: 'spmb-documents/SPMB-2627-0002/rapor-siti.pdf',
                file_name: 'Rapor_SMPN1_Kadudampit.pdf',
                file_size_kb: 790,
                file_mime: 'application/pdf',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 204,
                applicant_id: 2,
                document_type:
                    'Pas Foto Berwarna Ukuran 3x4 (Latar Biru/Merah)',
                file_path: null,
                verification_status: 'missing',
                notes: null,
            },
        ],
        assessment: null,
    },
    {
        id: 3,
        registration_number: 'SPMB-2627-0003',
        academic_year_id: 1,
        registration_path_id: 3, // Jalur Beasiswa Yatim & Dhuafa
        nisn: '0113344553',
        full_name: 'Ahmad Fauzan Hakim',
        gender: 'L',
        birth_place: 'Sukabumi',
        birth_date: '2010-11-22',
        previous_school: 'MTs Al-Mujahidin Kadudampit',
        parent_name: 'Ibu Aisyah Maryati (Wali)',
        whatsapp_number: '085860112233',
        address:
            'Kp. Cikahuripan RT 04/RW 02, Desa Gede Pangrango, Kec. Kadudampit, Kab. Sukabumi',
        is_orphan: true,
        has_sibling_here: false,
        average_report_score: 84.0,
        base_fee: 1_200_000,
        discount_percent: 100,
        discount_amount: 1_200_000,
        final_fee: 0,
        installment_months: 1,
        status: 'verified',
        placement_group: null,
        created_at: '2026-02-18T09:30:00+07:00',
        documents: [
            {
                id: 301,
                applicant_id: 3,
                document_type: 'Fotokopi / Foto Kartu Keluarga (KK)',
                file_path: 'spmb-documents/SPMB-2627-0003/kk-fauzan.pdf',
                file_name: 'KK_Ahmad_Fauzan.pdf',
                file_size_kb: 415,
                file_mime: 'application/pdf',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 302,
                applicant_id: 3,
                document_type: 'Fotokopi / Foto Akta Kelahiran',
                file_path: 'spmb-documents/SPMB-2627-0003/akta-fauzan.jpg',
                file_name: 'Akta_Fauzan.jpg',
                file_size_kb: 340,
                file_mime: 'image/jpeg',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 303,
                applicant_id: 3,
                document_type:
                    'Fotokopi Rapor Semester 1–5 atau Surat Keterangan Lulus (SKL)',
                file_path: 'spmb-documents/SPMB-2627-0003/rapor-fauzan.pdf',
                file_name: 'Rapor_MTs_AlMujahidin.pdf',
                file_size_kb: 820,
                file_mime: 'application/pdf',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 304,
                applicant_id: 3,
                document_type:
                    'Pas Foto Berwarna Ukuran 3x4 (Latar Biru/Merah)',
                file_path: 'spmb-documents/SPMB-2627-0003/foto-fauzan.jpg',
                file_name: 'PasFoto_Fauzan.jpg',
                file_size_kb: 215,
                file_mime: 'image/jpeg',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 305,
                applicant_id: 3,
                document_type:
                    'Surat Keterangan Tidak Mampu (SKTM) / Keterangan Yatim dari Desa atau DKM',
                file_path: 'spmb-documents/SPMB-2627-0003/sk-yatim.pdf',
                file_name: 'Surat_Keterangan_Yatim_Desa.pdf',
                file_size_kb: 390,
                file_mime: 'application/pdf',
                verification_status: 'valid',
                notes: 'Surat Keterangan Yatim dari Desa Gede Pangrango telah diverifikasi valid.',
            },
        ],
        assessment: null,
    },
    {
        id: 4,
        registration_number: 'SPMB-2627-0004',
        academic_year_id: 1,
        registration_path_id: 1, // Jalur Reguler
        nisn: '0117788994',
        full_name: 'Nabila Putri Azzahra',
        gender: 'P',
        birth_place: 'Cianjur',
        birth_date: '2011-05-09',
        previous_school: 'SMPN 1 Kadudampit',
        parent_name: 'Bapak Dedi Kusnadi',
        whatsapp_number: '082114556677',
        address:
            'Kp. Muaradua RT 02/RW 05, Desa Muaradua, Kec. Kadudampit, Kab. Sukabumi',
        is_orphan: false,
        has_sibling_here: false,
        average_report_score: 81.2,
        base_fee: 1_200_000,
        discount_percent: 0,
        discount_amount: 0,
        final_fee: 1_200_000,
        installment_months: 4,
        status: 'pending',
        placement_group: null,
        created_at: '2026-02-20T16:15:00+07:00',
        documents: [
            {
                id: 401,
                applicant_id: 4,
                document_type: 'Fotokopi / Foto Kartu Keluarga (KK)',
                file_path: 'spmb-documents/SPMB-2627-0004/kk-nabila.jpg',
                file_name: 'KK_Keluarga_Dedi_Kusnadi.jpg',
                file_size_kb: 495,
                file_mime: 'image/jpeg',
                verification_status: 'pending',
                notes: null,
            },
            {
                id: 402,
                applicant_id: 4,
                document_type: 'Fotokopi / Foto Akta Kelahiran',
                file_path: 'spmb-documents/SPMB-2627-0004/akta-nabila.jpg',
                file_name: 'Akta_Nabila_Putri.jpg',
                file_size_kb: 360,
                file_mime: 'image/jpeg',
                verification_status: 'pending',
                notes: null,
            },
            {
                id: 403,
                applicant_id: 4,
                document_type:
                    'Fotokopi Rapor Semester 1–5 atau Surat Keterangan Lulus (SKL)',
                file_path: null,
                verification_status: 'missing',
                notes: null,
            },
            {
                id: 404,
                applicant_id: 4,
                document_type:
                    'Pas Foto Berwarna Ukuran 3x4 (Latar Biru/Merah)',
                file_path: null,
                verification_status: 'missing',
                notes: null,
            },
        ],
        assessment: null,
    },
    {
        id: 5,
        registration_number: 'SPMB-2627-0005',
        academic_year_id: 1,
        registration_path_id: 1, // Jalur Reguler + Keringanan Yatim/Piatu 50%
        nisn: '0119900115',
        full_name: 'Dede Ilham Maulana',
        gender: 'L',
        birth_place: 'Sukabumi',
        birth_date: '2011-01-27',
        previous_school: 'SMPN 2 Cisaat',
        parent_name: 'Ibu Euis Komariah',
        whatsapp_number: '085624889900',
        address:
            'Kp. Cipetir RT 01/RW 01, Kec. Kadudampit, Kab. Sukabumi',
        is_orphan: true,
        has_sibling_here: false,
        average_report_score: 77.5,
        base_fee: 1_200_000,
        discount_percent: 50,
        discount_amount: 600_000,
        final_fee: 600_000,
        installment_months: 6,
        status: 'accepted',
        placement_group: 'Kelas X — Pendampingan BTQ Khusus',
        created_at: '2026-02-12T11:05:00+07:00',
        documents: [
            {
                id: 501,
                applicant_id: 5,
                document_type: 'Fotokopi / Foto Kartu Keluarga (KK)',
                file_path: 'spmb-documents/SPMB-2627-0005/kk-ilham.jpg',
                file_name: 'KK_Dede_Ilham.jpg',
                file_size_kb: 390,
                file_mime: 'image/jpeg',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 502,
                applicant_id: 5,
                document_type: 'Fotokopi / Foto Akta Kelahiran',
                file_path: 'spmb-documents/SPMB-2627-0005/akta-ilham.jpg',
                file_name: 'Akta_Dede_Ilham.jpg',
                file_size_kb: 345,
                file_mime: 'image/jpeg',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 503,
                applicant_id: 5,
                document_type:
                    'Fotokopi Rapor Semester 1–5 atau Surat Keterangan Lulus (SKL)',
                file_path: 'spmb-documents/SPMB-2627-0005/rapor-ilham.pdf',
                file_name: 'Rapor_SMPN2_Cisaat.pdf',
                file_size_kb: 810,
                file_mime: 'application/pdf',
                verification_status: 'valid',
                notes: null,
            },
            {
                id: 504,
                applicant_id: 5,
                document_type:
                    'Pas Foto Berwarna Ukuran 3x4 (Latar Biru/Merah)',
                file_path: 'spmb-documents/SPMB-2627-0005/foto-ilham.jpg',
                file_name: 'PasFoto_Dede_Ilham.jpg',
                file_size_kb: 205,
                file_mime: 'image/jpeg',
                verification_status: 'valid',
                notes: null,
            },
        ],
        assessment: {
            id: 2,
            applicant_id: 5,
            academic_score: 76,
            btq_score: 54,
            interview_score: 84,
            final_score: 68.8,
            btq_level: 'perlu_bimbingan',
            recommended_class: 'Kelas X — Pendampingan BTQ Khusus',
            notes: 'Semangat belajar dan adab sangat santun. Masih perlu bimbingan penyambungan huruf hijaiyah & panjang pendek bacaan (mad), ditempatkan di program pendampingan BTQ khusus.',
            assessed_at: '2026-02-16T09:50:00+07:00',
            assessor_name: 'Ustz. Hj. Rina Mardiana, S.Pd.I.',
        },
    },
];

export interface RouteState {
    pathname: string;
    search: string;
    hash: string;
    query: URLSearchParams;
}

interface ActionResult<T = undefined> {
    ok: boolean;
    message: string;
    fieldErrors?: Record<string, string>;
    data?: T;
}

interface SpmbContextValue {
    academicYear: AcademicYear;
    paths: RegistrationPath[];
    applicants: Applicant[];
    totalApplicants: number;
    panitiaUser: PanitiaUser | null;
    isAuthenticated: boolean;
    flashMessage: string | null;
    clearFlashMessage: () => void;
    route: RouteState;
    navigate: (
        to: string,
        options?: { replace?: boolean; flashSuccess?: string },
    ) => void;
    registerApplicant: (
        payload: RegistrationFormPayload,
    ) => ActionResult<Applicant>;
    findApplicantProtected: (
        regNumber: string,
        nisn: string,
    ) => Applicant | null;
    getApplicantById: (id: number) => Applicant | null;
    getPathById: (id: number) => RegistrationPath | undefined;
    uploadDocument: (
        regNumber: string,
        nisn: string,
        documentId: number,
        file: File,
    ) => Promise<ActionResult>;
    verifyDocument: (
        applicantId: number,
        documentId: number,
        payload: DocumentVerificationPayload,
    ) => ActionResult;
    updateApplicantStatus: (
        applicantId: number,
        status: ApplicantStatus,
    ) => ActionResult;
    saveAssessment: (
        applicantId: number,
        payload: AssessmentInputPayload,
    ) => ActionResult;
    loginPanitia: (email: string, password: string) => ActionResult;
    logoutPanitia: () => void;
    resetSimulationData: () => void;
}

const SpmbContext = createContext<SpmbContextValue | null>(null);

function readWindowRoute(fallbackPath?: string): RouteState {
    if (typeof window === 'undefined') {
        const clean = fallbackPath ?? '/';
        return {
            pathname: clean,
            search: '',
            hash: '',
            query: new URLSearchParams(),
        };
    }
    return {
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
        hash: window.location.hash || '',
        query: new URLSearchParams(window.location.search || ''),
    };
}

function loadInitialApplicants(): Applicant[] {
    if (typeof window === 'undefined') {
        return INITIAL_APPLICANTS;
    }
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY_APPLICANTS);
        if (!saved) {
            window.localStorage.setItem(
                STORAGE_KEY_APPLICANTS,
                JSON.stringify(INITIAL_APPLICANTS),
            );
            return INITIAL_APPLICANTS;
        }
        const parsed = JSON.parse(saved) as Applicant[];
        if (!Array.isArray(parsed) || parsed.length === 0) {
            return INITIAL_APPLICANTS;
        }
        return parsed;
    } catch {
        return INITIAL_APPLICANTS;
    }
}

function loadInitialAuth(): PanitiaUser | null {
    if (typeof window === 'undefined') {
        return null;
    }
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY_AUTH);
        if (!saved) {
            return null;
        }
        return JSON.parse(saved) as PanitiaUser;
    } catch {
        return null;
    }
}

function fileToDataUrl(file: File): Promise<string | null> {
    return new Promise((resolve) => {
        if (!file.type.startsWith('image/') || file.size > 1_200_000) {
            resolve(null);
            return;
        }
        const reader = new FileReader();
        reader.onload = () =>
            resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
    });
}

export function SpmbProvider({
    initialPath,
    children,
}: {
    initialPath?: string;
    children: React.ReactNode;
}) {
    const [applicants, setApplicants] = useState<Applicant[]>(() =>
        loadInitialApplicants(),
    );
    const [panitiaUser, setPanitiaUser] = useState<PanitiaUser | null>(() =>
        loadInitialAuth(),
    );
    const [route, setRoute] = useState<RouteState>(() =>
        readWindowRoute(initialPath),
    );
    const [flashMessage, setFlashMessage] = useState<string | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            window.localStorage.setItem(
                STORAGE_KEY_APPLICANTS,
                JSON.stringify(applicants),
            );
        } catch {
            // Abaikan bila batas storage browser penuh
        }
    }, [applicants]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        const handlePopState = () => {
            setRoute(readWindowRoute());
        };
        const handleStorage = (event: StorageEvent) => {
            if (event.key === STORAGE_KEY_APPLICANTS && event.newValue) {
                try {
                    setApplicants(JSON.parse(event.newValue) as Applicant[]);
                } catch {
                    // ignore
                }
            }
            if (event.key === STORAGE_KEY_AUTH) {
                setPanitiaUser(
                    event.newValue
                        ? (JSON.parse(event.newValue) as PanitiaUser)
                        : null,
                );
            }
        };

        window.addEventListener('popstate', handlePopState);
        window.addEventListener('storage', handleStorage);
        return () => {
            window.removeEventListener('popstate', handlePopState);
            window.removeEventListener('storage', handleStorage);
        };
    }, []);

    const navigate = useCallback(
        (
            to: string,
            options?: { replace?: boolean; flashSuccess?: string },
        ) => {
            if (typeof window === 'undefined') {
                return;
            }
            const url = new URL(to, window.location.origin);
            if (options?.replace) {
                window.history.replaceState(
                    {},
                    '',
                    url.pathname + url.search + url.hash,
                );
            } else {
                window.history.pushState(
                    {},
                    '',
                    url.pathname + url.search + url.hash,
                );
            }
            setRoute({
                pathname: url.pathname,
                search: url.search,
                hash: url.hash,
                query: new URLSearchParams(url.search),
            });

            if (options?.flashSuccess !== undefined) {
                setFlashMessage(options.flashSuccess);
            }

            if (url.hash) {
                requestAnimationFrame(() => {
                    const el = document.querySelector(url.hash);
                    if (el) {
                        el.scrollIntoView({ behavior: 'smooth' });
                    }
                });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        },
        [],
    );

    const clearFlashMessage = useCallback(() => setFlashMessage(null), []);

    const paths = useMemo<RegistrationPath[]>(() => {
        return INITIAL_REGISTRATION_PATHS.map((basePath) => {
            const usedCount = applicants.filter(
                (a) => a.registration_path_id === basePath.id,
            ).length;
            return {
                ...basePath,
                applicants_count: usedCount,
            };
        });
    }, [applicants]);

    const academicYear = useMemo<AcademicYear>(() => {
        return {
            ...INITIAL_ACADEMIC_YEAR_META,
            registration_paths: paths,
        };
    }, [paths]);

    const validateBiodata = useCallback(
        (payload: RegistrationFormPayload): Record<string, string> => {
            const errors: Record<string, string> = {};
            const selectedPath = paths.find(
                (p) => p.id === Number(payload.registration_path_id),
            );

            if (!selectedPath) {
                errors.registration_path_id =
                    'Silakan pilih salah satu jalur pendaftaran.';
            } else if (selectedPath.applicants_count >= selectedPath.quota) {
                errors.registration_path_id = `Mohon maaf, kuota untuk ${selectedPath.name} telah penuh.`;
            }

            const cleanNisn = payload.nisn.trim();
            if (!/^\d{10}$/.test(cleanNisn)) {
                errors.nisn =
                    'NISN wajib terdiri dari tepat 10 digit angka (contoh: 0112233441).';
            } else if (applicants.some((a) => a.nisn === cleanNisn)) {
                errors.nisn =
                    'NISN ini sudah terdaftar dalam sistem. Silakan buka halaman Cek Status untuk memantau berkas.';
            }

            if (payload.full_name.trim().length < 3) {
                errors.full_name =
                    'Nama lengkap calon murid wajib diisi sesuai Akta/Ijazah (minimal 3 karakter).';
            }

            if (payload.birth_place.trim().length < 2) {
                errors.birth_place = 'Tempat lahir wajib diisi.';
            }

            if (!payload.birth_date) {
                errors.birth_date = 'Tanggal lahir wajib diisi.';
            } else {
                const ageCheck = checkAgeEligibility(payload.birth_date, 2026);
                if (!ageCheck || !ageCheck.eligible) {
                    errors.birth_date =
                        ageCheck?.message ??
                        'Tanggal lahir tidak memenuhi syarat usia Kelas X MA.';
                }
            }

            if (payload.previous_school.trim().length < 3) {
                errors.previous_school =
                    'Nama sekolah asal (SMP/MTs) wajib diisi.';
            }

            if (payload.parent_name.trim().length < 3) {
                errors.parent_name =
                    'Nama orang tua atau wali murid wajib diisi.';
            }

            const cleanWa = payload.whatsapp_number.replace(/[\s\-+]/g, '');
            if (!/^\d{10,15}$/.test(cleanWa)) {
                errors.whatsapp_number =
                    'Masukkan nomor WhatsApp aktif yang valid (10–15 digit angka).';
            }

            if (payload.address.trim().length < 10) {
                errors.address =
                    'Mohon tuliskan alamat lengkap (Kampung/Jalan, RT/RW, Desa, Kecamatan).';
            }

            if (
                payload.average_report_score !== null &&
                (payload.average_report_score < 0 ||
                    payload.average_report_score > 100)
            ) {
                errors.average_report_score =
                    'Rata-rata nilai rapor harus berada di antara 0 hingga 100.';
            }

            return errors;
        },
        [applicants, paths],
    );

    const generateNextRegistrationNumber = useCallback(
        (currentList: Applicant[]): string => {
            const maxSeq = currentList.reduce((acc, item) => {
                const match = item.registration_number.match(/(\d+)$/);
                const num = match ? Number(match[1]) : 0;
                return Math.max(acc, num);
            }, 0);
            const nextSeq = String(maxSeq + 1).padStart(4, '0');
            return `SPMB-2627-${nextSeq}`;
        },
        [],
    );

    const registerApplicant = useCallback(
        (payload: RegistrationFormPayload): ActionResult<Applicant> => {
            const fieldErrors = validateBiodata(payload);
            if (Object.keys(fieldErrors).length > 0) {
                return {
                    ok: false,
                    message:
                        'Mohon periksa kembali beberapa isian formulir yang belum sesuai.',
                    fieldErrors,
                };
            }

            const selectedPath = paths.find(
                (p) => p.id === Number(payload.registration_path_id),
            )!;
            const fee = calculateSpmbFee(
                selectedPath,
                payload.is_orphan,
                payload.has_sibling_here,
                payload.installment_months,
            );

            const nextId =
                applicants.reduce((max, item) => Math.max(max, item.id), 0) + 1;
            const regNumber = generateNextRegistrationNumber(applicants);

            const newApplicant: Applicant = {
                id: nextId,
                registration_number: regNumber,
                academic_year_id: academicYear.id,
                registration_path_id: selectedPath.id,
                nisn: payload.nisn.trim(),
                full_name: payload.full_name.trim(),
                gender: payload.gender,
                birth_place: payload.birth_place.trim(),
                birth_date: payload.birth_date,
                previous_school: payload.previous_school.trim(),
                parent_name: payload.parent_name.trim(),
                whatsapp_number: payload.whatsapp_number.replace(/[^0-9]/g, ''),
                address: payload.address.trim(),
                is_orphan: payload.is_orphan,
                has_sibling_here: payload.has_sibling_here,
                average_report_score: payload.average_report_score,
                base_fee: fee.baseFee,
                discount_percent: fee.totalDiscountPercent,
                discount_amount: fee.discountAmount,
                final_fee: fee.finalFee,
                installment_months: fee.installmentMonths,
                status: 'pending',
                placement_group: null,
                created_at: new Date().toISOString(),
                documents: selectedPath.required_documents.map(
                    (docType, idx) => ({
                        id: nextId * 100 + idx + 1,
                        applicant_id: nextId,
                        document_type: docType,
                        file_path: null,
                        verification_status: 'missing',
                        notes: null,
                    }),
                ),
                assessment: null,
            };

            setApplicants((prev) => [newApplicant, ...prev]);

            return {
                ok: true,
                message: `Alhamdulillah! Pendaftaran berhasil tercatat dengan Nomor Pendaftaran ${regNumber}.`,
                data: newApplicant,
            };
        },
        [
            academicYear.id,
            applicants,
            generateNextRegistrationNumber,
            paths,
            validateBiodata,
        ],
    );

    const findApplicantProtected = useCallback(
        (regNumber: string, nisn: string): Applicant | null => {
            const cleanReg = regNumber.trim().toUpperCase();
            const cleanNisn = nisn.trim();
            if (!cleanReg || !cleanNisn) {
                return null;
            }
            return (
                applicants.find(
                    (a) =>
                        a.registration_number.toUpperCase() === cleanReg &&
                        a.nisn === cleanNisn,
                ) ?? null
            );
        },
        [applicants],
    );

    const getApplicantById = useCallback(
        (id: number): Applicant | null => {
            return applicants.find((a) => a.id === id) ?? null;
        },
        [applicants],
    );

    const getPathById = useCallback(
        (id: number): RegistrationPath | undefined => {
            return paths.find((p) => p.id === id);
        },
        [paths],
    );

    const uploadDocument = useCallback(
        async (
            regNumber: string,
            nisn: string,
            documentId: number,
            file: File,
        ): Promise<ActionResult> => {
            const allowedTypes = [
                'image/jpeg',
                'image/jpg',
                'image/png',
                'application/pdf',
            ];
            if (!allowedTypes.includes(file.type)) {
                return {
                    ok: false,
                    message:
                        'Format berkas tidak didukung. Gunakan foto JPG, PNG, atau dokumen PDF.',
                };
            }
            if (file.size > 2 * 1024 * 1024) {
                return {
                    ok: false,
                    message:
                        'Ukuran berkas melebihi batas maksimal 2 MB. Silakan kompres foto terlebih dahulu.',
                };
            }

            const target = findApplicantProtected(regNumber, nisn);
            if (!target) {
                return {
                    ok: false,
                    message:
                        'Data pendaftar tidak cocok. Pastikan Nomor Pendaftaran dan NISN benar.',
                };
            }

            const previewUrl = await fileToDataUrl(file);
            const sizeKb = Math.max(1, Math.round(file.size / 1024));

            setApplicants((prev) =>
                prev.map((applicant) => {
                    if (applicant.id !== target.id) {
                        return applicant;
                    }
                    const updatedDocs = applicant.documents.map((doc) => {
                        if (doc.id !== documentId) {
                            return doc;
                        }
                        return {
                            ...doc,
                            file_path: `spmb-documents/${applicant.registration_number}/${file.name}`,
                            file_name: file.name,
                            file_size_kb: sizeKb,
                            file_mime: file.type,
                            preview_url: previewUrl,
                            verification_status: 'pending' as const,
                            notes: null,
                            updated_at: new Date().toISOString(),
                        };
                    });

                    let nextStatus = applicant.status;
                    if (applicant.status !== 'accepted') {
                        const stillHasRevision = updatedDocs.some(
                            (d) => d.verification_status === 'revision',
                        );
                        nextStatus = stillHasRevision ? 'revision' : 'pending';
                    }

                    return {
                        ...applicant,
                        documents: updatedDocs,
                        status: nextStatus,
                    };
                }),
            );

            return {
                ok: true,
                message: `Berkas "${file.name}" berhasil diunggah dan menunggu pemeriksaan panitia.`,
            };
        },
        [findApplicantProtected],
    );

    const verifyDocument = useCallback(
        (
            applicantId: number,
            documentId: number,
            payload: DocumentVerificationPayload,
        ): ActionResult => {
            setApplicants((prev) =>
                prev.map((applicant) => {
                    if (applicant.id !== applicantId) {
                        return applicant;
                    }
                    const updatedDocs = applicant.documents.map((doc) =>
                        doc.id === documentId
                            ? {
                                  ...doc,
                                  verification_status:
                                      payload.verification_status,
                                  notes: payload.notes?.trim()
                                      ? payload.notes.trim()
                                      : null,
                                  updated_at: new Date().toISOString(),
                              }
                            : doc,
                    );

                    let nextStatus = applicant.status;
                    if (applicant.status !== 'accepted') {
                        const hasRevision = updatedDocs.some(
                            (d) => d.verification_status === 'revision',
                        );
                        const allValid = updatedDocs.every(
                            (d) => d.verification_status === 'valid',
                        );
                        if (hasRevision) {
                            nextStatus = 'revision';
                        } else if (allValid) {
                            nextStatus = 'verified';
                        } else {
                            nextStatus = 'pending';
                        }
                    }

                    return {
                        ...applicant,
                        documents: updatedDocs,
                        status: nextStatus,
                    };
                }),
            );

            return {
                ok: true,
                message:
                    'Status verifikasi berkas berhasil disimpan dan disinkronkan.',
            };
        },
        [],
    );

    const updateApplicantStatus = useCallback(
        (applicantId: number, status: ApplicantStatus): ActionResult => {
            setApplicants((prev) =>
                prev.map((applicant) =>
                    applicant.id === applicantId
                        ? { ...applicant, status }
                        : applicant,
                ),
            );
            return {
                ok: true,
                message: 'Status pendaftaran calon murid berhasil diperbarui.',
            };
        },
        [],
    );

    const saveAssessment = useCallback(
        (
            applicantId: number,
            payload: AssessmentInputPayload,
        ): ActionResult => {
            const evaluation = evaluateBtqPlacement(
                payload.academic_score,
                payload.btq_score,
                payload.interview_score,
            );

            setApplicants((prev) =>
                prev.map((applicant) => {
                    if (applicant.id !== applicantId) {
                        return applicant;
                    }
                    return {
                        ...applicant,
                        placement_group: evaluation.recommendedClass,
                        status: payload.mark_accepted
                            ? 'accepted'
                            : applicant.status,
                        assessment: {
                            id: applicant.assessment?.id ?? Date.now(),
                            applicant_id: applicantId,
                            academic_score: payload.academic_score,
                            btq_score: payload.btq_score,
                            interview_score: payload.interview_score,
                            final_score: evaluation.finalScore,
                            btq_level: evaluation.btqLevel,
                            recommended_class: evaluation.recommendedClass,
                            notes: payload.notes?.trim()
                                ? payload.notes.trim()
                                : null,
                            assessed_at: new Date().toISOString(),
                            assessor_name:
                                panitiaUser?.name ?? DEMO_PANITIA_ACCOUNT.name,
                        },
                    };
                }),
            );

            return {
                ok: true,
                message: `Hasil asesmen BTQ tersimpan (Nilai Akhir: ${evaluation.finalScore} · ${evaluation.recommendedClass}).`,
            };
        },
        [panitiaUser?.name],
    );

    const loginPanitia = useCallback(
        (email: string, password: string): ActionResult => {
            const cleanEmail = email.trim().toLowerCase();
            if (!cleanEmail || !password.trim()) {
                return {
                    ok: false,
                    message: 'Email panitia dan kata sandi wajib diisi.',
                };
            }
            if (
                cleanEmail === DEMO_PANITIA_ACCOUNT.email &&
                password === 'password123'
            ) {
                setPanitiaUser(DEMO_PANITIA_ACCOUNT);
                if (typeof window !== 'undefined') {
                    window.localStorage.setItem(
                        STORAGE_KEY_AUTH,
                        JSON.stringify(DEMO_PANITIA_ACCOUNT),
                    );
                }
                return {
                    ok: true,
                    message:
                        'Selamat datang di Panel Panitia SPMB MA Muhammadiyah Kadudampit.',
                };
            }

            return {
                ok: false,
                message:
                    'Email atau kata sandi tidak sesuai. Gunakan akun demo panitia@mamkadudampit.sch.id / password123.',
            };
        },
        [],
    );

    const logoutPanitia = useCallback(() => {
        setPanitiaUser(null);
        if (typeof window !== 'undefined') {
            window.localStorage.removeItem(STORAGE_KEY_AUTH);
        }
    }, []);

    const resetSimulationData = useCallback(() => {
        setApplicants(INITIAL_APPLICANTS);
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(
                STORAGE_KEY_APPLICANTS,
                JSON.stringify(INITIAL_APPLICANTS),
            );
        }
        setFlashMessage(
            'Data simulasi berhasil dikembalikan ke 5 pendaftar sampel awal.',
        );
    }, []);

    const value = useMemo<SpmbContextValue>(
        () => ({
            academicYear,
            paths,
            applicants,
            totalApplicants: applicants.length,
            panitiaUser,
            isAuthenticated: panitiaUser !== null,
            flashMessage,
            clearFlashMessage,
            route,
            navigate,
            registerApplicant,
            findApplicantProtected,
            getApplicantById,
            getPathById,
            uploadDocument,
            verifyDocument,
            updateApplicantStatus,
            saveAssessment,
            loginPanitia,
            logoutPanitia,
            resetSimulationData,
        }),
        [
            academicYear,
            applicants,
            clearFlashMessage,
            findApplicantProtected,
            flashMessage,
            getApplicantById,
            getPathById,
            loginPanitia,
            logoutPanitia,
            navigate,
            panitiaUser,
            paths,
            registerApplicant,
            resetSimulationData,
            route,
            saveAssessment,
            updateApplicantStatus,
            uploadDocument,
            verifyDocument,
        ],
    );

    return (
        <SpmbContext.Provider value={value}>{children}</SpmbContext.Provider>
    );
}

export function useSpmbStore(): SpmbContextValue {
    const context = useContext(SpmbContext);
    if (!context) {
        throw new Error('useSpmbStore harus digunakan di dalam SpmbProvider.');
    }
    return context;
}

export function SpmbLink({
    to,
    children,
    className,
    onClick,
    title,
}: {
    to: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    title?: string;
}) {
    const { navigate } = useSpmbStore();

    const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
        if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
        ) {
            return;
        }
        event.preventDefault();
        onClick?.();
        navigate(to);
    };

    return (
        <a
            href={to}
            onClick={handleClick}
            className={className}
            title={title}
        >
            {children}
        </a>
    );
}

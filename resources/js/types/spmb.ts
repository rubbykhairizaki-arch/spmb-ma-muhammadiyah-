export type ApplicantStatus = 'pending' | 'verified' | 'accepted' | 'revision';

export type DocumentVerificationStatus =
    | 'missing'
    | 'pending'
    | 'valid'
    | 'revision';

export type BtqLevel = 'lancar' | 'cukup' | 'perlu_bimbingan';

export interface RegistrationPath {
    id: number;
    academic_year_id: number;
    name: string;
    short_name: string;
    slug: string;
    badge_text: string;
    quota: number;
    base_fee: number;
    discount_percent: number;
    description: string;
    required_documents: string[];
    is_active: boolean;
    applicants_count: number;
}

export interface AcademicYear {
    id: number;
    name: string;
    wave_name: string;
    wave_period: string;
    start_date: string;
    end_date: string;
    total_quota: number;
    is_active: boolean;
    registration_paths: RegistrationPath[];
}

export interface ApplicantDocument {
    id: number;
    applicant_id: number;
    document_type: string;
    file_path: string | null;
    file_name?: string | null;
    file_size_kb?: number | null;
    file_mime?: string | null;
    preview_url?: string | null;
    verification_status: DocumentVerificationStatus;
    notes: string | null;
    updated_at?: string;
}

export interface Assessment {
    id: number;
    applicant_id: number;
    academic_score: number;
    btq_score: number;
    interview_score: number;
    final_score: number;
    btq_level: BtqLevel;
    recommended_class: string;
    notes: string | null;
    assessed_at: string;
    assessor_name: string;
}

export interface Applicant {
    id: number;
    registration_number: string;
    academic_year_id: number;
    registration_path_id: number;
    nisn: string;
    full_name: string;
    gender: 'L' | 'P';
    birth_place: string;
    birth_date: string;
    previous_school: string;
    parent_name: string;
    whatsapp_number: string;
    address: string;
    is_orphan: boolean;
    has_sibling_here: boolean;
    average_report_score: number | null;
    base_fee: number;
    discount_percent: number;
    discount_amount: number;
    final_fee: number;
    installment_months: number;
    status: ApplicantStatus;
    placement_group: string | null;
    created_at: string;
    documents: ApplicantDocument[];
    assessment: Assessment | null;
}

export interface FeeCalculationResult {
    baseFee: number;
    pathDiscountPercent: number;
    orphanDiscountPercent: number;
    siblingDiscountPercent: number;
    totalDiscountPercent: number;
    discountAmount: number;
    finalFee: number;
    installmentMonths: number;
    monthlyInstallment: number;
}

export interface AgeEligibilityResult {
    eligible: boolean;
    age: number;
    referenceDateLabel: string;
    title: string;
    message: string;
}

export interface PlacementEvaluationResult {
    finalScore: number;
    btqLevel: BtqLevel;
    btqLevelLabel: string;
    recommendedClass: string;
    explanation: string;
}

export interface RegistrationFormPayload {
    registration_path_id: number;
    nisn: string;
    full_name: string;
    gender: 'L' | 'P';
    birth_place: string;
    birth_date: string;
    previous_school: string;
    parent_name: string;
    whatsapp_number: string;
    address: string;
    is_orphan: boolean;
    has_sibling_here: boolean;
    average_report_score: number | null;
    installment_months: number;
}

export interface DocumentVerificationPayload {
    verification_status: DocumentVerificationStatus;
    notes: string | null;
}

export interface AssessmentInputPayload {
    academic_score: number;
    btq_score: number;
    interview_score: number;
    notes: string | null;
    mark_accepted: boolean;
}

export interface PanitiaUser {
    name: string;
    role: string;
    email: string;
}

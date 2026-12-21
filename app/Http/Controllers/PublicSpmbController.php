<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Applicant;
use App\Models\ApplicantDocument;
use App\Models\RegistrationPath;
use App\Services\SpmbProcessService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class PublicSpmbController extends Controller
{
    public function __construct(
        protected SpmbProcessService $spmbService
    ) {}

    /**
     * 1. Halaman Utama (Landing Page SPMB)
     */
    public function index(): Response
    {
        $academicYear = AcademicYear::where('is_active', true)
            ->with(['registrationPaths' => function ($query) {
                $query->where('is_active', true)->withCount('applicants');
            }])
            ->first();

        $totalApplicants = $academicYear
            ? $academicYear->registrationPaths->sum('applicants_count')
            : 0;

        return Inertia::render('spmb/home', [
            'academicYear' => $academicYear,
            'totalApplicants' => $totalApplicants,
        ]);
    }

    /**
     * 2. Halaman Formulir Pendaftaran Online Ringkas (Tanpa Wajib Login)
     */
    public function create(Request $request): Response
    {
        $academicYear = AcademicYear::where('is_active', true)
            ->with(['registrationPaths' => function ($query) {
                $query->where('is_active', true)->withCount('applicants');
            }])
            ->first();

        return Inertia::render('spmb/register', [
            'academicYear' => $academicYear,
            'selectedPathSlug' => $request->query('jalur', ''),
        ]);
    }

    /**
     * 3. Proses Simpan Pendaftaran + Mesin IPO (Validasi Usia, Kuota, & Biaya Otomatis)
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'registration_path_id' => ['required', 'exists:registration_paths,id'],
            'nisn' => ['required', 'digits:10', 'unique:applicants,nisn'],
            'full_name' => ['required', 'string', 'min:3', 'max:120'],
            'gender' => ['required', 'in:L,P'],
            'birth_place' => ['required', 'string', 'max:80'],
            'birth_date' => ['required', 'date', 'before:today'],
            'previous_school' => ['required', 'string', 'max:120'],
            'parent_name' => ['required', 'string', 'max:120'],
            'whatsapp_number' => ['required', 'regex:/^[0-9+\-\s]{10,16}$/'],
            'address' => ['required', 'string', 'min:10', 'max:500'],
            'is_orphan' => ['boolean'],
            'has_sibling_here' => ['boolean'],
            'average_report_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'installment_months' => ['required', 'integer', 'min:1', 'max:6'],
        ], [
            'nisn.digits' => 'NISN wajib terdiri dari tepat 10 digit angka.',
            'nisn.unique' => 'NISN ini sudah terdaftar. Silakan gunakan menu Cek Status.',
            'whatsapp_number.regex' => 'Format nomor WhatsApp tidak valid (contoh: 085712345678).',
        ]);

        $academicYear = AcademicYear::where('is_active', true)->first();
        if (! $academicYear) {
            throw ValidationException::withMessages([
                'registration_path_id' => 'Pendaftaran tahun ajaran aktif belum dibuka.',
            ]);
        }

        $path = RegistrationPath::where('id', $validated['registration_path_id'])
            ->where('academic_year_id', $academicYear->id)
            ->where('is_active', true)
            ->withCount('applicants')
            ->firstOrFail();

        // Proses 1: Cek Sisa Kuota Jalur
        if ($path->applicants_count >= $path->quota) {
            throw ValidationException::withMessages([
                'registration_path_id' => "Mohon maaf, kuota untuk {$path->name} sudah penuh.",
            ]);
        }

        // Proses 2: Cek Kelayakan Usia (UWCSEA Logic)
        $entryYear = (int) substr($academicYear->name, 0, 4) ?: 2026;
        $ageCheck = $this->spmbService->checkAgeEligibility($validated['birth_date'], $entryYear);
        if (! $ageCheck['eligible']) {
            throw ValidationException::withMessages([
                'birth_date' => $ageCheck['message'],
            ]);
        }

        // Proses 3: Kalkulasi Biaya, Potongan, & Cicilan Otomatis (SMK Telkom Logic)
        $isOrphan = (bool) ($validated['is_orphan'] ?? false);
        $hasSibling = (bool) ($validated['has_sibling_here'] ?? false);
        $fee = $this->spmbService->calculateFee(
            $path,
            $isOrphan,
            $hasSibling,
            (int) $validated['installment_months']
        );

        // Simpan ke Database secara Atomik (Transaksi)
        $applicant = DB::transaction(function () use ($validated, $academicYear, $path, $isOrphan, $hasSibling, $fee) {
            $regNumber = $this->spmbService->generateRegistrationNumber($academicYear->name);

            $applicant = Applicant::create([
                'registration_number' => $regNumber,
                'academic_year_id' => $academicYear->id,
                'registration_path_id' => $path->id,
                'input_channel' => 'online',
                'nisn' => $validated['nisn'],
                'full_name' => trim($validated['full_name']),
                'gender' => $validated['gender'],
                'birth_place' => trim($validated['birth_place']),
                'birth_date' => $validated['birth_date'],
                'previous_school' => trim($validated['previous_school']),
                'parent_name' => trim($validated['parent_name']),
                'whatsapp_number' => preg_replace('/[^0-9]/', '', $validated['whatsapp_number']),
                'address' => trim($validated['address']),
                'is_orphan' => $isOrphan,
                'has_sibling_here' => $hasSibling,
                'average_report_score' => $validated['average_report_score'] ?? null,
                'base_fee' => $fee['base_fee'],
                'discount_amount' => $fee['discount_amount'],
                'final_fee' => $fee['final_fee'],
                'installment_months' => $fee['installment_months'],
                'status' => 'pending',
            ]);

            // Buat daftar checklist berkas wajib otomatis sesuai jalur yang dipilih
            foreach ($path->required_documents as $docType) {
                ApplicantDocument::create([
                    'applicant_id' => $applicant->id,
                    'document_type' => $docType,
                    'submission_method' => 'physical_at_school',
                    'verification_status' => 'missing',
                ]);
            }

            return $applicant;
        });

        return redirect()
            ->route('spmb.status', [
                'reg' => $applicant->registration_number,
                'nisn' => $applicant->nisn,
            ])
            ->with('success', "Alhamdulillah! Pendaftaran berhasil. Simpan Nomor Pendaftaran Anda: {$applicant->registration_number}");
    }

    /**
     * 4. Portal Cek Status & Checklist Berkas (Adaptasi Phillips Exeter Tanpa Login)
     * Wajib mencocokkan Nomor Pendaftaran + NISN demi privasi data siswa.
     */
    public function status(Request $request): Response
    {
        $reg = strtoupper(trim((string) $request->query('reg', '')));
        $nisn = trim((string) $request->query('nisn', ''));

        $applicant = null;
        $notFound = false;

        if ($reg !== '' && $nisn !== '') {
            $applicant = Applicant::with(['academicYear', 'registrationPath', 'documents', 'assessment'])
                ->where('registration_number', $reg)
                ->where('nisn', $nisn)
                ->first();

            if (! $applicant) {
                $notFound = true;
            }
        }

        return Inertia::render('spmb/status', [
            'filters' => [
                'reg' => $reg,
                'nisn' => $nisn,
            ],
            'applicant' => $applicant,
            'notFound' => $notFound,
            'flashSuccess' => $request->session()->get('success'),
        ]);
    }

    /**
     * 5. Upload Berkas Persyaratan dari Rumah (Disimpan Privat di storage/app/private)
     */
    public function uploadDocument(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'registration_number' => ['required', 'string'],
            'nisn' => ['required', 'digits:10'],
            'document_id' => ['required', 'integer'],
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ], [
            'file.mimes' => 'Format file harus JPG, PNG, atau PDF.',
            'file.max' => 'Ukuran file maksimal 2 MB.',
        ]);

        // Verifikasi kepemilikan dokumen (Anti-IDOR)
        $applicant = Applicant::where('registration_number', strtoupper(trim($validated['registration_number'])))
            ->where('nisn', trim($validated['nisn']))
            ->firstOrFail();

        $document = $applicant->documents()
            ->where('id', $validated['document_id'])
            ->firstOrFail();

        // Hapus file lama jika siswa mengunggah ulang (revisi)
        if ($document->file_path && Storage::disk('local')->exists($document->file_path)) {
            Storage::disk('local')->delete($document->file_path);
        }

        // Simpan ke disk 'local' (storage/app/private) agar tidak bisa diakses publik tanpa izin
        $storedPath = $request->file('file')->store(
            "spmb-documents/{$applicant->registration_number}",
            'local'
        );

        $document->update([
            'submission_method' => 'upload',
            'file_path' => $storedPath,
            'verification_status' => 'pending',
            'notes' => null,
        ]);

        return redirect()
            ->route('spmb.status', [
                'reg' => $applicant->registration_number,
                'nisn' => $applicant->nisn,
            ])
            ->with('success', "Berkas {$document->document_type} berhasil diunggah dan menunggu verifikasi panitia.");
    }

    /**
     * 6. Output KP: Cetak Bukti Pendaftaran & Rincian Biaya (PDF)
     */
    public function downloadProof(Request $request): HttpResponse
    {
        $reg = strtoupper(trim((string) $request->query('reg', '')));
        $nisn = trim((string) $request->query('nisn', ''));

        $applicant = Applicant::with(['academicYear', 'registrationPath', 'documents', 'assessment'])
            ->where('registration_number', $reg)
            ->where('nisn', $nisn)
            ->firstOrFail();

        $monthlyInstallment = $applicant->final_fee > 0
            ? (int) ceil($applicant->final_fee / max(1, $applicant->installment_months))
            : 0;

        $pdf = Pdf::loadView('pdf.proof', [
            'applicant' => $applicant,
            'monthlyInstallment' => $monthlyInstallment,
        ])->setPaper('a4', 'portrait');

        return $pdf->stream("Bukti-Pendaftaran-{$applicant->registration_number}.pdf");
    }
}
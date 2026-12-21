<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Applicant;
use App\Models\ApplicantDocument;
use App\Models\Assessment;
use App\Models\RegistrationPath;
use App\Services\SpmbProcessService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminSpmbController extends Controller
{
    public function __construct(
        protected SpmbProcessService $spmbService
    ) {}

    /**
     * 1. Dashboard Utama Panitia SPMB (Statistik, Grafik, Filter & Daftar Pendaftar)
     */
    public function dashboard(Request $request): Response
    {
        $academicYear = AcademicYear::where('is_active', true)
            ->with(['registrationPaths' => function ($query) {
                $query->where('is_active', true)->withCount('applicants');
            }])
            ->first();

        $search = trim((string) $request->query('search', ''));
        $statusFilter = trim((string) $request->query('status', ''));
        $pathFilter = trim((string) $request->query('path', ''));
        $channelFilter = trim((string) $request->query('channel', ''));

        $query = Applicant::with(['registrationPath', 'documents', 'assessment'])
            ->when($academicYear, fn ($q) => $q->where('academic_year_id', $academicYear->id))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('full_name', 'like', "%{$search}%")
                        ->orWhere('nisn', 'like', "%{$search}%")
                        ->orWhere('registration_number', 'like', "%{$search}%")
                        ->orWhere('previous_school', 'like', "%{$search}%");
                });
            })
            ->when($statusFilter !== '', fn ($q) => $q->where('status', $statusFilter))
            ->when($pathFilter !== '', fn ($q) => $q->where('registration_path_id', $pathFilter))
            ->when($channelFilter !== '', fn ($q) => $q->where('input_channel', $channelFilter))
            ->latest();

        $applicants = $query->paginate(15)->withQueryString();

        // Hitung Ringkasan KPI untuk Dashboard
        $baseScope = Applicant::query()
            ->when($academicYear, fn ($q) => $q->where('academic_year_id', $academicYear->id));

        $totalApplicants = (clone $baseScope)->count();
        $pendingCount = (clone $baseScope)->where('status', 'pending')->count();
        $verifiedCount = (clone $baseScope)->where('status', 'verified')->count();
        $acceptedCount = (clone $baseScope)->where('status', 'accepted')->count();
        $walkInCount = (clone $baseScope)->where('input_channel', 'walk_in')->count();
        $onlineCount = (clone $baseScope)->where('input_channel', 'online')->count();

        // Data Grafik 1: Keterisian per Jalur
        $pathStats = ($academicYear?->registrationPaths ?? collect())->map(fn ($path) => [
            'id' => $path->id,
            'name' => $path->name,
            'used' => $path->applicants_count,
            'quota' => $path->quota,
            'remaining' => max(0, $path->quota - $path->applicants_count),
        ])->values();

        // Data Grafik 2: Distribusi Status Seleksi
        $statusStats = [
            ['name' => 'Menunggu', 'value' => $pendingCount],
            ['name' => 'Terverifikasi', 'value' => $verifiedCount],
            ['name' => 'Diterima', 'value' => $acceptedCount],
            ['name' => 'Revisi', 'value' => (clone $baseScope)->where('status', 'revision')->count()],
        ];

        return Inertia::render('dashboard', [
            'academicYear' => $academicYear,
            'applicants' => $applicants,
            'filters' => [
                'search' => $search,
                'status' => $statusFilter,
                'path' => $pathFilter,
                'channel' => $channelFilter,
            ],
            'stats' => [
                'total' => $totalApplicants,
                'quota' => $academicYear?->total_quota ?? 90,
                'pending' => $pendingCount,
                'verified' => $verifiedCount,
                'accepted' => $acceptedCount,
                'walk_in' => $walkInCount,
                'online' => $onlineCount,
            ],
            'pathStats' => $pathStats,
            'statusStats' => $statusStats,
            'flashSuccess' => $request->session()->get('success'),
        ]);
    }

    /**
     * 2. Input Pendaftar Baru Mode Walk-In (Loket Tata Usaha Madrasah)
     */
    public function storeWalkIn(Request $request): RedirectResponse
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
            'address' => ['required', 'string', 'min:5', 'max:500'],
            'is_orphan' => ['boolean'],
            'has_sibling_here' => ['boolean'],
            'average_report_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'installment_months' => ['required', 'integer', 'min:1', 'max:6'],
            'received_documents' => ['array'],
            'received_documents.*' => ['string'],
        ], [
            'nisn.digits' => 'NISN wajib terdiri dari tepat 10 digit angka.',
            'nisn.unique' => 'NISN tersebut sudah terdaftar dalam sistem.',
        ]);

        $academicYear = AcademicYear::where('is_active', true)->firstOrFail();
        $path = RegistrationPath::where('id', $validated['registration_path_id'])
            ->where('academic_year_id', $academicYear->id)
            ->withCount('applicants')
            ->firstOrFail();

        if ($path->applicants_count >= $path->quota) {
            throw ValidationException::withMessages([
                'registration_path_id' => "Kuota untuk {$path->name} sudah penuh.",
            ]);
        }

        $entryYear = (int) substr($academicYear->name, 0, 4) ?: 2026;
        $ageCheck = $this->spmbService->checkAgeEligibility($validated['birth_date'], $entryYear);
        if (! $ageCheck['eligible']) {
            throw ValidationException::withMessages([
                'birth_date' => $ageCheck['message'],
            ]);
        }

        $isOrphan = (bool) ($validated['is_orphan'] ?? false);
        $hasSibling = (bool) ($validated['has_sibling_here'] ?? false);
        $fee = $this->spmbService->calculateFee(
            $path,
            $isOrphan,
            $hasSibling,
            (int) $validated['installment_months']
        );

        $receivedDocs = $validated['received_documents'] ?? [];
        $panitiaId = $request->user()->id;

        $applicant = DB::transaction(function () use ($validated, $academicYear, $path, $isOrphan, $hasSibling, $fee, $receivedDocs, $panitiaId) {
            $regNumber = $this->spmbService->generateRegistrationNumber($academicYear->name);
            $allValid = count($path->required_documents) > 0
                && count(array_intersect($path->required_documents, $receivedDocs)) === count($path->required_documents);

            $applicant = Applicant::create([
                'registration_number' => $regNumber,
                'academic_year_id' => $academicYear->id,
                'registration_path_id' => $path->id,
                'input_channel' => 'walk_in',
                'input_by' => $panitiaId,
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
                'status' => $allValid ? 'verified' : 'pending',
            ]);

            foreach ($path->required_documents as $docType) {
                $isReceived = in_array($docType, $receivedDocs, true);

                ApplicantDocument::create([
                    'applicant_id' => $applicant->id,
                    'document_type' => $docType,
                    'submission_method' => 'physical_at_school',
                    'verification_status' => $isReceived ? 'valid' : 'missing',
                    'verified_by' => $isReceived ? $panitiaId : null,
                ]);
            }

            return $applicant;
        });

        return redirect()
            ->route('admin.applicants.show', $applicant)
            ->with('success', "Pendaftar Walk-in berhasil disimpan ({$applicant->registration_number}). Anda dapat langsung mencetak Bukti Pendaftaran PDF.");
    }

    /**
     * 3. Halaman Detail Pendaftar (Verifikasi Berkas + Asesmen BTQ + Keputusan)
     */
    public function show(Request $request, Applicant $applicant): Response
    {
        $applicant->load(['academicYear', 'registrationPath', 'documents', 'assessment']);

        return Inertia::render('admin/applicant-show', [
            'applicant' => $applicant,
            'flashSuccess' => $request->session()->get('success'),
        ]);
    }

    /**
     * 4. Verifikasi Berkas Fisik / Online per Dokumen
     */
    public function verifyDocument(Request $request, ApplicantDocument $document): RedirectResponse
    {
        $validated = $request->validate([
            'verification_status' => ['required', 'in:missing,pending,valid,revision'],
            'submission_method' => ['required', 'in:upload,physical_at_school'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $document->update([
            'verification_status' => $validated['verification_status'],
            'submission_method' => $validated['submission_method'],
            'notes' => $validated['notes'] ? trim($validated['notes']) : null,
            'verified_by' => $request->user()->id,
        ]);

        // Sinkronisasi otomatis status pendaftar berdasarkan kelengkapan berkas
        $applicant = $document->applicant()->with('documents')->first();
        if ($applicant && $applicant->status !== 'accepted') {
            $hasRevision = $applicant->documents->contains('verification_status', 'revision');
            $allValid = $applicant->documents->every(fn ($d) => $d->verification_status === 'valid');

            if ($hasRevision) {
                $applicant->update(['status' => 'revision']);
            } elseif ($allValid) {
                $applicant->update(['status' => 'verified']);
            } else {
                $applicant->update(['status' => 'pending']);
            }
        }

        return back()->with('success', "Status berkas {$document->document_type} berhasil diperbarui.");
    }

    /**
     * 5. Akses Aman Dokumen Privat Siswa (Hanya untuk Panitia Terautentikasi)
     */
    public function viewDocument(ApplicantDocument $document): StreamedResponse
    {
        if (! $document->file_path || ! Storage::disk('local')->exists($document->file_path)) {
            abort(404, 'File dokumen tidak ditemukan di penyimpanan privat.');
        }

        return Storage::disk('local')->response($document->file_path);
    }

    /**
     * 6. Input Nilai Asesmen & Pemetaan Kelas BTQ Otomatis (Mesin IPO KP)
     */
    public function saveAssessment(Request $request, Applicant $applicant): RedirectResponse
    {
        $validated = $request->validate([
            'academic_score' => ['required', 'integer', 'min:0', 'max:100'],
            'btq_score' => ['required', 'integer', 'min:0', 'max:100'],
            'interview_score' => ['required', 'integer', 'min:0', 'max:100'],
            'notes' => ['nullable', 'string', 'max:500'],
            'mark_accepted' => ['boolean'],
        ]);

        $placement = $this->spmbService->evaluatePlacement(
            (int) $validated['academic_score'],
            (int) $validated['btq_score'],
            (int) $validated['interview_score']
        );

        Assessment::updateOrCreate(
            ['applicant_id' => $applicant->id],
            [
                'academic_score' => $validated['academic_score'],
                'btq_score' => $validated['btq_score'],
                'interview_score' => $validated['interview_score'],
                'final_score' => $placement['final_score'],
                'btq_level' => $placement['btq_level'],
                'recommended_class' => $placement['recommended_class'],
                'notes' => $validated['notes'] ? trim($validated['notes']) : null,
                'assessed_by' => $request->user()->id,
            ]
        );

        $updateData = [
            'placement_group' => $placement['recommended_class'],
        ];

        if (! empty($validated['mark_accepted'])) {
            $updateData['status'] = 'accepted';
        }

        $applicant->update($updateData);

        return back()->with(
            'success',
            "Asesmen tersimpan! Nilai Akhir: {$placement['final_score']} · Rekomendasi: {$placement['recommended_class']}."
        );
    }

    /**
     * 7. Ubah Status Kelulusan Pendaftar Secara Manual
     */
    public function updateStatus(Request $request, Applicant $applicant): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,verified,accepted,revision'],
        ]);

        $applicant->update(['status' => $validated['status']]);

        return back()->with('success', 'Status pendaftaran siswa berhasil diperbarui.');
    }

    /**
     * 8. Output KP: Ekspor Data Pendaftar Format Excel/CSV Siap Salin ke EMIS Madrasah
     */
    public function exportEmis(Request $request): StreamedResponse
    {
        $academicYear = AcademicYear::where('is_active', true)->first();
        $statusFilter = trim((string) $request->query('status', ''));

        $applicants = Applicant::with(['registrationPath', 'assessment'])
            ->when($academicYear, fn ($q) => $q->where('academic_year_id', $academicYear->id))
            ->when($statusFilter !== '', fn ($q) => $q->where('status', $statusFilter))
            ->orderBy('registration_number')
            ->get();

        $fileName = 'Data-SPMB-EMIS-MAM-Cipetir-' . now()->format('Ymd-Hi') . '.csv';

        // Cegah CSV Formula Injection saat dibuka di Microsoft Excel
        $sanitizeCell = static function ($value): string {
            $text = (string) ($value ?? '');
            if ($text !== '' && in_array($text[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
                return "'" . $text;
            }
            return $text;
        };

        return response()->streamDownload(function () use ($applicants, $sanitizeCell) {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM agar Excel Windows membaca karakter Indonesia dengan rapi
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'No. Pendaftaran',
                'NISN',
                'Nama Lengkap',
                'L/P',
                'Tempat Lahir',
                'Tanggal Lahir',
                'Asal Sekolah (SMP/MTs)',
                'Nama Orang Tua/Wali',
                'No. WhatsApp',
                'Alamat Lengkap',
                'Jalur Pendaftaran',
                'Kanal Daftar',
                'Status Yatim',
                'Saudara di MA',
                'Biaya Dasar',
                'Potongan',
                'Total Biaya Akhir',
                'Rencana Cicilan (Bln)',
                'Nilai Akhir',
                'Level BTQ',
                'Rekomendasi Kelas',
                'Status Kelulusan',
            ]);

            foreach ($applicants as $row) {
                fputcsv($handle, [
                    $sanitizeCell($row->registration_number),
                    $sanitizeCell("'" . $row->nisn),
                    $sanitizeCell($row->full_name),
                    $sanitizeCell($row->gender),
                    $sanitizeCell($row->birth_place),
                    $sanitizeCell(optional($row->birth_date)->format('Y-m-d')),
                    $sanitizeCell($row->previous_school),
                    $sanitizeCell($row->parent_name),
                    $sanitizeCell("'" . $row->whatsapp_number),
                    $sanitizeCell($row->address),
                    $sanitizeCell($row->registrationPath?->name),
                    $sanitizeCell($row->input_channel === 'walk_in' ? 'Walk-in TU' : 'Online'),
                    $row->is_orphan ? 'Ya' : 'Tidak',
                    $row->has_sibling_here ? 'Ya' : 'Tidak',
                    $row->base_fee,
                    $row->discount_amount,
                    $row->final_fee,
                    $row->installment_months,
                    $row->assessment?->final_score ?? '-',
                    $sanitizeCell($row->assessment?->btq_level ?? '-'),
                    $sanitizeCell($row->placement_group ?? '-'),
                    strtoupper($row->status),
                ]);
            }

            fclose($handle);
        }, $fileName, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
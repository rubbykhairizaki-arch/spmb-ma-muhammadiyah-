<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\Applicant;
use App\Models\ApplicantDocument;
use App\Models\RegistrationPath;
use App\Models\User;
use App\Services\SpmbProcessService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SpmbSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'panitia@mamcipetir.sch.id'],
            [
                'name' => 'Panitia SPMB MA Muhammadiyah Cipetir',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'wave_name' => 'Gelombang 1 (Prioritas)',
            'start_date' => '2026-12-01',
            'end_date' => '2027-07-10',
            'total_quota' => 90,
            'is_active' => true,
        ]);

        $pathsData = [
            [
                'name' => 'Jalur Reguler',
                'slug' => 'reguler',
                'quota' => 50,
                'base_fee' => 1200000,
                'discount_percent' => 0,
                'description' => 'Terbuka untuk seluruh lulusan SMP/MTs dengan fasilitas cicilan biaya masuk hingga 6 kali.',
                'required_documents' => ['Kartu Keluarga', 'Akta Kelahiran', 'Ijazah / SKL', 'Rapor Semester 1-5'],
            ],
            [
                'name' => 'Jalur Prestasi',
                'slug' => 'prestasi',
                'quota' => 20,
                'base_fee' => 1200000,
                'discount_percent' => 50,
                'description' => 'Potongan biaya masuk 50% bagi pendaftar berprestasi akademik, olahraga, seni, atau tahfidz minimal 1 juz.',
                'required_documents' => ['Kartu Keluarga', 'Akta Kelahiran', 'Rapor Semester 1-5', 'Piagam / Sertifikat Prestasi'],
            ],
            [
                'name' => 'Jalur Beasiswa Yatim & Dhuafa',
                'slug' => 'beasiswa-yatim-dhuafa',
                'quota' => 20,
                'base_fee' => 1200000,
                'discount_percent' => 100,
                'description' => 'Pembebasan biaya masuk 100% sebagai wujud komitmen dakwah pendidikan MA Muhammadiyah Cipetir.',
                'required_documents' => ['Kartu Keluarga', 'Akta Kelahiran', 'Ijazah / SKL', 'SKTM / KIP / Surat Keterangan Yatim'],
            ],
        ];

        $paths = [];
        foreach ($pathsData as $data) {
            $paths[$data['slug']] = RegistrationPath::create([
                ...$data,
                'academic_year_id' => $year->id,
                'is_active' => true,
            ]);
        }

        // Data sampel pendaftar agar Live Quota & fitur Cek Status langsung bisa dites
        $service = new SpmbProcessService();
        $samples = [
            ['nisn' => '0112233441', 'name' => 'Ahmad Fauzan', 'gender' => 'L', 'school' => 'MTs Al-Ikhlas Kadudampit', 'path' => 'reguler', 'channel' => 'walk_in', 'orphan' => false, 'sibling' => true, 'status' => 'verified'],
            ['nisn' => '0112233442', 'name' => 'Siti Nurhaliza', 'gender' => 'P', 'school' => 'SMPN 1 Kadudampit', 'path' => 'prestasi', 'channel' => 'online', 'orphan' => false, 'sibling' => false, 'status' => 'accepted'],
            ['nisn' => '0112233443', 'name' => 'Muhammad Rizki', 'gender' => 'L', 'school' => 'MTs Muhammadiyah Cipetir', 'path' => 'beasiswa-yatim-dhuafa', 'channel' => 'walk_in', 'orphan' => true, 'sibling' => false, 'status' => 'pending'],
        ];

        foreach ($samples as $sample) {
            $path = $paths[$sample['path']];
            $fee = $service->calculateFee($path, $sample['orphan'], $sample['sibling'], 3);

            $applicant = Applicant::create([
                'registration_number' => $service->generateRegistrationNumber($year->name),
                'academic_year_id' => $year->id,
                'registration_path_id' => $path->id,
                'input_channel' => $sample['channel'],
                'input_by' => $sample['channel'] === 'walk_in' ? $admin->id : null,
                'nisn' => $sample['nisn'],
                'full_name' => $sample['name'],
                'gender' => $sample['gender'],
                'birth_place' => 'Sukabumi',
                'birth_date' => '2011-05-14',
                'previous_school' => $sample['school'],
                'parent_name' => 'Orang Tua ' . $sample['name'],
                'whatsapp_number' => '085712345678',
                'address' => 'Kp. Cipetir, Kec. Kadudampit, Kab. Sukabumi',
                'is_orphan' => $sample['orphan'],
                'has_sibling_here' => $sample['sibling'],
                'average_report_score' => 84.5,
                'base_fee' => $fee['base_fee'],
                'discount_amount' => $fee['discount_amount'],
                'final_fee' => $fee['final_fee'],
                'installment_months' => $fee['installment_months'],
                'status' => $sample['status'],
            ]);

            foreach ($path->required_documents as $index => $docType) {
                ApplicantDocument::create([
                    'applicant_id' => $applicant->id,
                    'document_type' => $docType,
                    'submission_method' => $sample['channel'] === 'walk_in' ? 'physical_at_school' : 'upload',
                    'verification_status' => $index < 2 ? 'valid' : 'pending',
                ]);
            }
        }
    }
}
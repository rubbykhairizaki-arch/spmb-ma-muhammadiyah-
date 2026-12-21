<?php

namespace App\Services;

use App\Models\Applicant;
use App\Models\RegistrationPath;
use Carbon\Carbon;

class SpmbProcessService
{
    public function generateRegistrationNumber(string $academicYearName): string
    {
        $shortYear = preg_replace('/[^0-9]/', '', $academicYearName);
        $code = strlen($shortYear) >= 8
            ? substr($shortYear, 2, 2) . substr($shortYear, 6, 2)
            : now()->format('ym');

        $lastCount = Applicant::where('registration_number', 'like', "SPMB-{$code}-%")->count();
        $sequence = str_pad((string) ($lastCount + 1), 4, '0', STR_PAD_LEFT);

        return "SPMB-{$code}-{$sequence}";
    }

    public function checkAgeEligibility(string $birthDate, int $entryYear = 2026): array
    {
        $dob = Carbon::parse($birthDate);
        $referenceDate = Carbon::create($entryYear, 7, 1);
        $age = $dob->diffInYears($referenceDate);

        if ($age > 21) {
            return [
                'eligible' => false,
                'age' => $age,
                'message' => "Usia {$age} tahun melebihi batas maksimal jenjang Madrasah Aliyah (21 tahun).",
            ];
        }

        if ($age < 13) {
            return [
                'eligible' => false,
                'age' => $age,
                'message' => "Usia {$age} tahun belum memenuhi syarat minimal masuk Kelas X MA.",
            ];
        }

        return [
            'eligible' => true,
            'age' => $age,
            'message' => "Memenuhi syarat! Usia {$age} tahun sesuai untuk masuk Kelas X MA Muhammadiyah Cipetir.",
        ];
    }

    public function calculateFee(
        RegistrationPath $path,
        bool $isOrphan = false,
        bool $hasSiblingHere = false,
        int $installmentMonths = 3
    ): array {
        $baseFee = $path->base_fee;
        $totalDiscountPercent = $path->discount_percent;

        if ($isOrphan && $totalDiscountPercent < 100) {
            $totalDiscountPercent = min(100, $totalDiscountPercent + 50);
        }

        if ($hasSiblingHere && $totalDiscountPercent < 100) {
            $totalDiscountPercent = min(100, $totalDiscountPercent + 15);
        }

        $discountAmount = (int) round(($baseFee * $totalDiscountPercent) / 100);
        $finalFee = max(0, $baseFee - $discountAmount);
        $months = max(1, min(6, $installmentMonths));
        $monthlyInstallment = $finalFee > 0 ? (int) ceil($finalFee / $months) : 0;

        return [
            'base_fee' => $baseFee,
            'discount_percent' => $totalDiscountPercent,
            'discount_amount' => $discountAmount,
            'final_fee' => $finalFee,
            'installment_months' => $months,
            'monthly_installment' => $monthlyInstallment,
        ];
    }

    public function evaluatePlacement(int $academicScore, int $btqScore, int $interviewScore): array
    {
        $finalScore = round(($academicScore * 0.40) + ($btqScore * 0.40) + ($interviewScore * 0.20), 2);

        $btqLevel = match (true) {
            $btqScore >= 80 => 'lancar',
            $btqScore >= 60 => 'cukup',
            default => 'perlu_bimbingan',
        };

        $recommendedClass = match (true) {
            $finalScore >= 82 && $btqLevel === 'lancar' => 'Kelas X-A (Unggulan & Tahfidz)',
            $btqLevel === 'perlu_bimbingan' => 'Kelas X-C (Reguler + Pendampingan BTQ)',
            default => 'Kelas X-B (Reguler)',
        };

        return [
            'final_score' => $finalScore,
            'btq_level' => $btqLevel,
            'recommended_class' => $recommendedClass,
        ];
    }
}
<?php

use App\Http\Controllers\AdminSpmbController;
use App\Http\Controllers\PublicSpmbController;
use App\Http\Middleware\EnsurePanitiaRole;
use Illuminate\Support\Facades\Route;

// =========================================================================
// 1. HALAMAN PUBLIK (Rate Limiter Umum: maks 60 akses/menit)
// =========================================================================
Route::middleware('throttle:60,1')->group(function () {
    Route::get('/', [PublicSpmbController::class, 'index'])->name('home');
    Route::get('/daftar', [PublicSpmbController::class, 'create'])->name('spmb.create');
    Route::get('/cek-status', [PublicSpmbController::class, 'status'])->name('spmb.status');
    Route::get('/bukti-pendaftaran', [PublicSpmbController::class, 'downloadProof'])
        ->middleware('throttle:20,1')
        ->name('spmb.proof');
});

// Pengiriman Data & Upload Berkas (Rate Limiter Ketat: maks 15 kirim/menit)
Route::middleware('throttle:15,1')->group(function () {
    Route::post('/daftar', [PublicSpmbController::class, 'store'])->name('spmb.store');
    Route::post('/cek-status/upload', [PublicSpmbController::class, 'uploadDocument'])->name('spmb.upload');
});

// Blokir paksa /register agar orang luar tidak bisa membuat akun panitia
Route::any('/register', function () {
    abort(404);
});

// =========================================================================
// 2. PANEL INTERNAL PANITIA & ADMIN (Wajib Login + Role Panitia)
// =========================================================================
Route::middleware(['auth', 'verified', EnsurePanitiaRole::class])->group(function () {
    Route::get('/dashboard', [AdminSpmbController::class, 'dashboard'])->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::post('/applicants/walk-in', [AdminSpmbController::class, 'storeWalkIn'])
            ->name('applicants.walk-in');

        Route::get('/applicants/{applicant}', [AdminSpmbController::class, 'show'])
            ->name('applicants.show');

        Route::patch('/applicants/{applicant}/status', [AdminSpmbController::class, 'updateStatus'])
            ->name('applicants.status');

        Route::post('/applicants/{applicant}/assessment', [AdminSpmbController::class, 'saveAssessment'])
            ->name('applicants.assessment');

        Route::patch('/documents/{document}/verify', [AdminSpmbController::class, 'verifyDocument'])
            ->name('documents.verify');

        Route::get('/documents/{document}/file', [AdminSpmbController::class, 'viewDocument'])
            ->name('documents.view');

        Route::get('/export/emis', [AdminSpmbController::class, 'exportEmis'])
            ->name('export.emis');
    });
});

require __DIR__.'/settings.php';
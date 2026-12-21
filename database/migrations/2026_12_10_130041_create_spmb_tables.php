<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['admin', 'panitia'])->default('panitia')->after('email');
        });

        Schema::create('academic_years', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('wave_name')->default('Gelombang 1');
            $table->date('start_date');
            $table->date('end_date');
            $table->unsignedInteger('total_quota')->default(90);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('registration_paths', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->unsignedInteger('quota');
            $table->unsignedInteger('base_fee');
            $table->unsignedTinyInteger('discount_percent')->default(0);
            $table->text('description')->nullable();
            $table->json('required_documents');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('applicants', function (Blueprint $table) {
            $table->id();
            $table->string('registration_number')->unique();
            $table->foreignId('academic_year_id')->constrained()->cascadeOnDelete();
            $table->foreignId('registration_path_id')->constrained()->restrictOnDelete();
            $table->enum('input_channel', ['online', 'walk_in'])->default('online');
            $table->foreignId('input_by')->nullable()->constrained('users')->nullOnDelete();

            $table->string('nisn', 10)->unique();
            $table->string('full_name');
            $table->enum('gender', ['L', 'P']);
            $table->string('birth_place');
            $table->date('birth_date');
            $table->string('previous_school');
            $table->string('parent_name');
            $table->string('whatsapp_number', 20);
            $table->text('address');

            $table->boolean('is_orphan')->default(false);
            $table->boolean('has_sibling_here')->default(false);
            $table->decimal('average_report_score', 5, 2)->nullable();

            $table->unsignedInteger('base_fee')->default(0);
            $table->unsignedInteger('discount_amount')->default(0);
            $table->unsignedInteger('final_fee')->default(0);
            $table->unsignedTinyInteger('installment_months')->default(3);
            $table->enum('status', ['pending', 'verified', 'accepted', 'revision'])->default('pending');
            $table->string('placement_group')->nullable();
            $table->timestamps();
        });

        Schema::create('applicant_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('applicant_id')->constrained()->cascadeOnDelete();
            $table->string('document_type');
            $table->enum('submission_method', ['upload', 'physical_at_school'])->default('physical_at_school');
            $table->string('file_path')->nullable();
            $table->enum('verification_status', ['missing', 'pending', 'valid', 'revision'])->default('missing');
            $table->string('notes')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('applicant_id')->unique()->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('btq_score')->default(0);
            $table->unsignedTinyInteger('interview_score')->default(0);
            $table->unsignedTinyInteger('academic_score')->default(0);
            $table->decimal('final_score', 5, 2)->default(0);
            $table->enum('btq_level', ['lancar', 'cukup', 'perlu_bimbingan'])->default('cukup');
            $table->string('recommended_class');
            $table->text('notes')->nullable();
            $table->foreignId('assessed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assessments');
        Schema::dropIfExists('applicant_documents');
        Schema::dropIfExists('applicants');
        Schema::dropIfExists('registration_paths');
        Schema::dropIfExists('academic_years');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });
    }
};
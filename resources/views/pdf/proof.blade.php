<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Bukti Pendaftaran - {{ $applicant->registration_number }}</title>
    <style>
        @page {
            margin: 18mm 18mm 18mm 18mm;
        }
        body {
            font-family: DejaVu Sans, Arial, Helvetica, sans-serif;
            font-size: 11px;
            color: #1e293b;
            line-height: 1.45;
        }
        .kop {
            border-bottom: 3px double #003b73;
            padding-bottom: 10px;
            margin-bottom: 16px;
            text-align: center;
        }
        .kop-org {
            font-size: 10.5px;
            font-weight: bold;
            text-transform: uppercase;
            color: #003b73;
            letter-spacing: 0.6px;
        }
        .kop-school {
            font-size: 17px;
            font-weight: bold;
            text-transform: uppercase;
            color: #002855;
            margin: 3px 0;
        }
        .kop-address {
            font-size: 9.5px;
            color: #475569;
        }
        .title-box {
            background-color: #f0f6fc;
            border: 1px solid #bfdbfe;
            border-left: 4px solid #003b73;
            padding: 10px 14px;
            margin-bottom: 16px;
        }
        .title-table {
            width: 100%;
            border-collapse: collapse;
        }
        .doc-title {
            font-size: 13px;
            font-weight: bold;
            color: #002855;
            text-transform: uppercase;
        }
        .reg-number {
            font-size: 15px;
            font-weight: bold;
            color: #003b73;
            text-align: right;
        }
        .section-heading {
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            color: #003b73;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 4px;
            margin-top: 14px;
            margin-bottom: 8px;
        }
        table.info {
            width: 100%;
            border-collapse: collapse;
        }
        table.info td {
            padding: 4px 6px;
            vertical-align: top;
        }
        table.info td.label {
            width: 32%;
            color: #475569;
            font-weight: bold;
        }
        table.info td.sep {
            width: 3%;
        }
        table.bordered {
            width: 100%;
            border-collapse: collapse;
            margin-top: 6px;
        }
        table.bordered th,
        table.bordered td {
            border: 1px solid #cbd5e1;
            padding: 6px 8px;
            text-align: left;
        }
        table.bordered th {
            background-color: #002855;
            color: #ffffff;
            font-weight: bold;
        }
        .text-right {
            text-align: right !important;
        }
        .total-row td {
            background-color: #f0f6fc;
            font-weight: bold;
            color: #002855;
            font-size: 12px;
        }
        .note-box {
            margin-top: 14px;
            padding: 9px 12px;
            background-color: #fffbeb;
            border: 1px solid #fde68a;
            border-left: 4px solid #f59e0b;
            font-size: 10px;
            color: #78350f;
        }
        table.signature {
            width: 100%;
            margin-top: 26px;
            border-collapse: collapse;
        }
        table.signature td {
            width: 50%;
            text-align: center;
            vertical-align: top;
        }
        .sign-space {
            height: 55px;
        }
        .footer-meta {
            margin-top: 20px;
            border-top: 1px dashed #cbd5e1;
            padding-top: 6px;
            font-size: 9px;
            color: #64748b;
            text-align: center;
        }
    </style>
</head>
<body>
    <!-- KOP MADRASAH -->
    <div class="kop">
        <div class="kop-org">Pimpinan Daerah Muhammadiyah Kabupaten Sukabumi</div>
        <div class="kop-school">Madrasah Aliyah (MA) Muhammadiyah Cipetir</div>
        <div class="kop-address">
            Kampung Cipetir, Desa Cipetir, Kec. Kadudampit, Kab. Sukabumi, Jawa Barat · Portal SPMB Resmi
        </div>
    </div>

    <!-- JUDUL & NOMOR PENDAFTARAN -->
    <div class="title-box">
        <table class="title-table">
            <tr>
                <td>
                    <div class="doc-title">Bukti Pendaftaran Murid Baru (SPMB)</div>
                    <div style="font-size: 10px; color: #334155;">
                        Tahun Ajaran {{ $applicant->academicYear->name ?? '2026/2027' }} · {{ $applicant->academicYear->wave_name ?? 'Gelombang 1' }}
                    </div>
                </td>
                <td class="reg-number">
                    {{ $applicant->registration_number }}
                    <div style="font-size: 9.5px; font-weight: normal; color: #475569;">
                        Status: {{ strtoupper($applicant->status) }}
                    </div>
                </td>
            </tr>
        </table>
    </div>

    <!-- A. IDENTITAS CALON SISWA -->
    <div class="section-heading">A. Data Calon Siswa</div>
    <table class="info">
        <tr>
            <td class="label">NISN</td>
            <td class="sep">:</td>
            <td>{{ $applicant->nisn }}</td>
        </tr>
        <tr>
            <td class="label">Nama Lengkap</td>
            <td class="sep">:</td>
            <td><strong>{{ $applicant->full_name }}</strong></td>
        </tr>
        <tr>
            <td class="label">Jenis Kelamin</td>
            <td class="sep">:</td>
            <td>{{ $applicant->gender === 'L' ? 'Laki-laki' : 'Perempuan' }}</td>
        </tr>
        <tr>
            <td class="label">Tempat, Tanggal Lahir</td>
            <td class="sep">:</td>
            <td>{{ $applicant->birth_place }}, {{ optional($applicant->birth_date)->translatedFormat('d F Y') ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Asal Sekolah (SMP / MTs)</td>
            <td class="sep">:</td>
            <td>{{ $applicant->previous_school }}</td>
        </tr>
        <tr>
            <td class="label">Nama Orang Tua / Wali</td>
            <td class="sep">:</td>
            <td>{{ $applicant->parent_name }} (WA: {{ $applicant->whatsapp_number }})</td>
        </tr>
        <tr>
            <td class="label">Alamat</td>
            <td class="sep">:</td>
            <td>{{ $applicant->address }}</td>
        </tr>
        <tr>
            <td class="label">Jalur Pendaftaran</td>
            <td class="sep">:</td>
            <td>
                <strong>{{ $applicant->registrationPath->name ?? '-' }}</strong>
                ({{ $applicant->input_channel === 'walk_in' ? 'Input Panitia TU / Walk-in' : 'Pendaftaran Online' }})
            </td>
        </tr>
    </table>

    <!-- B. RINCIAN BIAYA OTOMATIS (HASIL PROSES IPO) -->
    <div class="section-heading">B. Rincian Biaya Masuk & Simulasi Angsuran</div>
    <table class="bordered">
        <thead>
            <tr>
                <th>Komponen Perhitungan</th>
                <th class="text-right" style="width: 35%;">Nominal</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>Biaya Masuk Dasar ({{ $applicant->registrationPath->name ?? 'Reguler' }})</td>
                <td class="text-right">Rp {{ number_format($applicant->base_fee, 0, ',', '.') }}</td>
            </tr>
            <tr>
                <td>
                    Potongan / Beasiswa
                    @if($applicant->is_orphan) · Yatim/Piatu @endif
                    @if($applicant->has_sibling_here) · Saudara Kandung @endif
                </td>
                <td class="text-right">- Rp {{ number_format($applicant->discount_amount, 0, ',', '.') }}</td>
            </tr>
            <tr class="total-row">
                <td>Total Biaya Masuk yang Dibayarkan</td>
                <td class="text-right">
                    @if($applicant->final_fee === 0)
                        GRATIS (Rp 0)
                    @else
                        Rp {{ number_format($applicant->final_fee, 0, ',', '.') }}
                    @endif
                </td>
            </tr>
            <tr>
                <td>Rencana Angsuran ({{ $applicant->installment_months }}x Bulan)</td>
                <td class="text-right">
                    @if($applicant->final_fee === 0)
                        Bebas Biaya Masuk
                    @else
                        Rp {{ number_format($monthlyInstallment, 0, ',', '.') }} / bulan
                    @endif
                </td>
            </tr>
        </tbody>
    </table>

    <!-- C. CHECKLIST BERKAS -->
    <div class="section-heading">C. Status Kelengkapan Berkas Persyaratan</div>
    <table class="bordered">
        <thead>
            <tr>
                <th style="width: 8%;">No</th>
                <th>Jenis Berkas</th>
                <th style="width: 28%;">Metode Penyerahan</th>
                <th style="width: 22%;">Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($applicant->documents as $index => $doc)
                <tr>
                    <td>{{ $index + 1 }}</td>
                    <td>{{ $doc->document_type }}</td>
                    <td>{{ $doc->submission_method === 'upload' ? 'Unggah Online' : 'Fisik di Sekolah (TU)' }}</td>
                    <td>
                        @if($doc->verification_status === 'valid')
                            Valid
                        @elseif($doc->verification_status === 'pending')
                            Menunggu Cek
                        @elseif($doc->verification_status === 'revision')
                            Perlu Revisi
                        @else
                            Belum Diserahkan
                        @endif
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>

    @if($applicant->assessment)
        <div class="section-heading">D. Hasil Asesmen BTQ & Rekomendasi Kelas</div>
        <table class="info">
            <tr>
                <td class="label">Nilai Akhir Gabungan</td>
                <td class="sep">:</td>
                <td><strong>{{ $applicant->assessment->final_score }}</strong></td>
            </tr>
            <tr>
                <td class="label">Level Baca Tulis Al-Qur'an</td>
                <td class="sep">:</td>
                <td>{{ strtoupper(str_replace('_', ' ', $applicant->assessment->btq_level)) }}</td>
            </tr>
            <tr>
                <td class="label">Rekomendasi Kelas</td>
                <td class="sep">:</td>
                <td><strong>{{ $applicant->assessment->recommended_class }}</strong></td>
            </tr>
        </table>
    @endif

    <div class="note-box">
        <strong>Catatan Penting:</strong> Bawa lembar bukti ini (boleh dicetak atau cukup tunjukkan di layar HP)
        beserta berkas fotokopi yang belum diunggah saat datang ke Kantor TU MA Muhammadiyah Cipetir untuk verifikasi dan tes BTQ.
    </div>

    <table class="signature">
        <tr>
            <td>
                Orang Tua / Calon Siswa,
                <div class="sign-space"></div>
                <strong>( {{ $applicant->full_name }} )</strong>
            </td>
            <td>
                Sukabumi, {{ now()->translatedFormat('d F Y') }}<br>
                Panitia SPMB MA Muhammadiyah Cipetir,
                <div class="sign-space"></div>
                <strong>( __________________________ )</strong>
            </td>
        </tr>
    </table>

    <div class="footer-meta">
        Dicetak otomatis melalui Sistem SPMB MA Muhammadiyah Cipetir · {{ now()->format('d/m/Y H:i') }} WIB
    </div>
</body>
</html>
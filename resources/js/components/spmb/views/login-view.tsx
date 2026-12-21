import { motion } from 'framer-motion';
import {
    AlertCircle,
    ArrowLeft,
    Eye,
    EyeOff,
    KeyRound,
    Lock,
    ShieldCheck,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ArchitecturalGridBackground } from '@/components/spmb/architectural-grid-bg';
import { MuhammadiyahSunLogo } from '@/components/spmb/muhammadiyah-emblem';
import { SpmbLink, useSpmbStore } from '@/data/mockStore';
import { DURATION, EASE_SMOOTH } from '@/lib/motion';
import { SCHOOL_INFO } from '@/utils/spmbLogic';

export function LoginView() {
    const { isAuthenticated, loginPanitia, navigate } = useSpmbStore();

    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const handleQuickFillDemo = () => {
        setEmail('panitia@mamkadudampit.sch.id');
        setPassword('password123');
        setErrorMessage(null);
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        setErrorMessage(null);

        const result = loginPanitia(email, password);
        if (!result.ok) {
            setErrorMessage(result.message);
            return;
        }

        toast.success(result.message);
        navigate('/dashboard', { replace: true });
    };

    return (
        <div className="relative min-h-screen w-full overflow-x-hidden bg-[#EEF4FB] flex flex-col justify-between">
            <ArchitecturalGridBackground variant="hero" />

            {/* Top Bar Kembali ke Portal Publik */}
            <header className="relative z-10 bg-white/95 backdrop-blur-xs border-b border-[#DCE5F0]">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
                    <SpmbLink
                        to="/"
                        className="inline-flex min-h-[44px] items-center gap-2 text-xs sm:text-sm font-semibold text-[#003B73] hover:text-[#002855]"
                    >
                        <ArrowLeft className="h-4 w-4 shrink-0" />
                        <span>Kembali ke Beranda Publik SPMB</span>
                    </SpmbLink>
                    <span className="text-xs text-slate-500 hidden sm:inline">
                        Akses Internal Panitia SPMB
                    </span>
                </div>
            </header>

            {/* Kartu Login Panitia (Tanpa Link Register Publik) */}
            <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: DURATION.reveal,
                        ease: EASE_SMOOTH,
                    }}
                    className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_18px_40px_-18px_rgba(0,40,85,0.14)] overflow-hidden"
                >
                    {/* Header Biru Muhammadiyah */}
                    <div className="bg-[#002855] px-6 sm:px-7 py-7 text-white text-center space-y-3">
                        <MuhammadiyahSunLogo
                            className="h-14 w-14 mx-auto"
                            coreFill="#003B73"
                        />
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FBBF24]">
                                Portal Internal Panitia SPMB
                            </p>
                            <h1 className="text-lg sm:text-xl font-bold mt-0.5">
                                {SCHOOL_INFO.name}
                            </h1>
                            <p className="text-xs text-slate-300 mt-1">
                                Tahun Ajaran 2026/2027 ·{' '}
                                {SCHOOL_INFO.shortAddress}
                            </p>
                        </div>
                    </div>

                    <div className="p-5 sm:p-8 space-y-5">
                        {/* Quick-Fill Demo Akun Panitia */}
                        <div className="rounded-xl border border-[#003B73]/20 bg-[#F4F7FB] p-3.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#002855]">
                                    <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#003B73]" />
                                    <span>Akun Demo Pengujian</span>
                                </span>
                                <button
                                    type="button"
                                    onClick={handleQuickFillDemo}
                                    className="inline-flex min-h-[36px] items-center rounded-lg bg-[#003B73] hover:bg-[#002855] px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
                                >
                                    Isi Otomatis
                                </button>
                            </div>
                            <div className="text-[11px] text-slate-600 font-mono leading-relaxed break-all">
                                Email: panitia@mamkadudampit.sch.id
                                <br />
                                Sandi: password123
                            </div>
                        </div>

                        {errorMessage && (
                            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 flex items-start gap-2.5 text-xs text-rose-900">
                                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="panitia-email"
                                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                                >
                                    Email Resmi Panitia
                                </label>
                                <input
                                    id="panitia-email"
                                    type="email"
                                    required
                                    autoComplete="username"
                                    placeholder="panitia@mamkadudampit.sch.id"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#003B73] focus:outline-none focus:ring-2 focus:ring-[#003B73]/20"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="panitia-password"
                                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                                >
                                    Kata Sandi
                                </label>
                                <div className="relative">
                                    <input
                                        id="panitia-password"
                                        type={
                                            showPassword ? 'text' : 'password'
                                        }
                                        required
                                        autoComplete="current-password"
                                        placeholder="Masukkan kata sandi"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        className="w-full min-h-[44px] rounded-lg border border-slate-300 pl-3.5 pr-11 py-2.5 text-sm focus:border-[#003B73] focus:outline-none focus:ring-2 focus:ring-[#003B73]/20"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-slate-500 hover:text-slate-700 cursor-pointer"
                                        aria-label={
                                            showPassword
                                                ? 'Sembunyikan kata sandi'
                                                : 'Tampilkan kata sandi'
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <motion.button
                                type="submit"
                                whileTap={{ scale: 0.98 }}
                                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#003B73] hover:bg-[#002855] px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors cursor-pointer"
                            >
                                <Lock className="h-4 w-4 text-[#FBBF24]" />
                                <span>Masuk ke Panel Panitia</span>
                            </motion.button>
                        </form>

                        {/* Catatan Keamanan Tertutup (Tanpa Tombol Register) */}
                        <div className="pt-3 border-t border-[#E2E8F0] flex items-start gap-2.5 text-[11px] text-slate-500 leading-relaxed">
                            <ShieldCheck className="h-4 w-4 text-[#003B73] shrink-0 mt-0.5" />
                            <p>
                                Halaman ini khusus bagi Panitia SPMB{' '}
                                {SCHOOL_INFO.name}. Pendaftaran akun publik
                                ditutup demi menjaga kerahasiaan dokumen dan
                                hasil pemetaan calon murid.
                            </p>
                        </div>
                    </div>
                </motion.div>
            </main>

            <footer className="relative z-10 py-4 px-4 text-center text-xs text-slate-500">
                © 2026 {SCHOOL_INFO.name} · Sistem Penerimaan Murid Baru
            </footer>
        </div>
    );
}

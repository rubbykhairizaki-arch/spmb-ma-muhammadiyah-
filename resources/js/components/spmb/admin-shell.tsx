import { AnimatePresence, motion } from 'framer-motion';
import {
    ExternalLink,
    LayoutDashboard,
    LogOut,
    Menu,
    RotateCcw,
    ShieldCheck,
    Users,
    X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ArchitecturalGridBackground } from '@/components/spmb/architectural-grid-bg';
import { MuhammadiyahSunLogo } from '@/components/spmb/muhammadiyah-emblem';
import { SpmbLink, useSpmbStore } from '@/data/mockStore';
import { DURATION, EASE_SMOOTH } from '@/lib/motion';
import { SCHOOL_INFO } from '@/utils/spmbLogic';

export function AdminShell({
    children,
    activeNav = 'dashboard',
}: {
    children: React.ReactNode;
    activeNav?: 'dashboard' | 'applicants';
}) {
    const {
        isAuthenticated,
        panitiaUser,
        logoutPanitia,
        navigate,
        resetSimulationData,
        totalApplicants,
    } = useSpmbStore();
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    if (!isAuthenticated) {
        return null;
    }

    const handleLogout = () => {
        logoutPanitia();
        toast.success('Anda telah keluar dari Panel Panitia SPMB.');
        navigate('/login', { replace: true });
    };

    const handleResetDemo = () => {
        resetSimulationData();
        toast.success(
            'Data simulasi berhasil dikembalikan ke 5 pendaftar sampel awal.',
        );
    };

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between bg-[#002855] text-slate-100">
            <div className="space-y-6 p-5">
                {/* Brand Lockup */}
                <div className="flex items-center justify-between gap-2.5 border-b border-white/10 pb-5">
                    <SpmbLink
                        to="/dashboard"
                        onClick={() => setMobileSidebarOpen(false)}
                        className="flex items-center gap-3 min-w-0"
                    >
                        <MuhammadiyahSunLogo
                            className="h-10 w-10 shrink-0"
                            coreFill="#003B73"
                        />
                        <div className="leading-snug min-w-0">
                            <span className="block text-[10px] font-bold uppercase tracking-widest text-[#FBBF24]">
                                Panel Panitia SPMB
                            </span>
                            <div className="text-xs font-bold text-white leading-tight">
                                {SCHOOL_INFO.name}
                            </div>
                        </div>
                    </SpmbLink>
                    <button
                        type="button"
                        onClick={() => setMobileSidebarOpen(false)}
                        className="lg:hidden inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
                        aria-label="Tutup menu samping"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Menu Utama */}
                <nav className="space-y-1.5" aria-label="Menu Panel Panitia">
                    <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Menu Seleksi & BTQ
                    </p>
                    <SpmbLink
                        to="/dashboard"
                        onClick={() => setMobileSidebarOpen(false)}
                        className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                            activeNav === 'dashboard'
                                ? 'bg-[#003B73] text-white border border-white/15'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <LayoutDashboard className="h-4 w-4 shrink-0 text-[#FBBF24]" />
                        <span>Dashboard Utama</span>
                    </SpmbLink>

                    <SpmbLink
                        to="/dashboard#daftar-pendaftar"
                        onClick={() => setMobileSidebarOpen(false)}
                        className={`flex min-h-[44px] items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                            activeNav === 'applicants'
                                ? 'bg-[#003B73] text-white border border-white/15'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="flex items-center gap-3">
                            <Users className="h-4 w-4 shrink-0 text-[#FBBF24]" />
                            <span>Data Pendaftar</span>
                        </span>
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                            {totalApplicants}
                        </span>
                    </SpmbLink>

                    <div className="pt-4">
                        <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                            Pintasan Publik
                        </p>
                        <SpmbLink
                            to="/"
                            onClick={() => setMobileSidebarOpen(false)}
                            className="flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                        >
                            <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
                            <span>Kembali ke Portal Publik</span>
                        </SpmbLink>
                    </div>
                </nav>
            </div>

            {/* Footer Akun Panitia & Keluar */}
            <div className="border-t border-white/10 p-4 space-y-3 bg-[#001F42]">
                <div className="rounded-lg bg-white/5 border border-white/10 p-3">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-[#FBBF24]">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>Sesi Panitia Aktif</span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-white truncate">
                        {panitiaUser?.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                        {panitiaUser?.role}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={handleResetDemo}
                        title="Kembalikan data simulasi localStorage ke 5 pendaftar sampel awal"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-2.5 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                        <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                        <span>Reset Data</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 px-2.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                    >
                        <LogOut className="h-3.5 w-3.5 shrink-0" />
                        <span>Keluar</span>
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen w-full overflow-x-hidden bg-[#F4F7FB] text-slate-900 flex">
            {/* Desktop Sidebar */}
            <aside className="no-print hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-20">
                {sidebarContent}
            </aside>

            {/* Mobile Slide-Over Sidebar Drawer */}
            <AnimatePresence>
                {mobileSidebarOpen && (
                    <div
                        className="no-print fixed inset-0 z-50 lg:hidden flex"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Navigasi Panel Panitia"
                    >
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{
                                duration: DURATION.micro,
                                ease: EASE_SMOOTH,
                            }}
                            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
                            onClick={() => setMobileSidebarOpen(false)}
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{
                                duration: DURATION.tab,
                                ease: EASE_SMOOTH,
                            }}
                            className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl"
                        >
                            {sidebarContent}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Main Workspace */}
            <div className="relative flex-1 min-w-0 flex flex-col">
                <ArchitecturalGridBackground variant="section" />

                {/* Mobile & Tablet Top Bar */}
                <header className="no-print lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 h-16 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileSidebarOpen(true)}
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#002855] hover:bg-[#F8FAFC] cursor-pointer"
                            aria-label="Buka navigasi panitia"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-[#00509D]">
                                Panel Panitia SPMB
                            </div>
                            <div className="text-xs sm:text-sm font-bold text-[#002855] truncate">
                                {SCHOOL_INFO.name}
                            </div>
                        </div>
                    </div>
                    <SpmbLink
                        to="/"
                        className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg px-2.5 text-xs font-semibold text-[#003B73] hover:bg-[#F4F7FB]"
                    >
                        Portal Publik
                    </SpmbLink>
                </header>

                <main className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}

import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowRight,
    Building2,
    Clock,
    ExternalLink,
    FileSearch,
    Mail,
    MapPin,
    Menu,
    MessageCircle,
    Navigation,
    Phone,
    ShieldCheck,
    Users,
    X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { ArchitecturalGridBackground } from '@/components/spmb/architectural-grid-bg';
import { MuhammadiyahSunLogo } from '@/components/spmb/muhammadiyah-emblem';
import { SpmbLink, useSpmbStore } from '@/data/mockStore';
import { DURATION, EASE_SMOOTH } from '@/lib/motion';
import { SCHOOL_INFO } from '@/utils/spmbLogic';

const HOME_NAV_ITEMS = [
    {
        id: 'jalur-simulasi',
        label: 'Jalur & Simulasi',
        href: '/#jalur-simulasi',
    },
    {
        id: 'alur-daftar',
        label: 'Alur Daftar',
        href: '/#alur-daftar',
    },
    {
        id: 'keunggulan',
        label: 'Keunggulan',
        href: '/#keunggulan',
    },
    {
        id: 'faq',
        label: 'Tanya Jawab',
        href: '/#faq',
    },
] as const;

export function PublicShell({
    children,
    activePage,
}: {
    children: React.ReactNode;
    activePage: 'home' | 'register' | 'status';
}) {
    const { isAuthenticated, academicYear, totalApplicants } = useSpmbStore();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [showFloatingDock, setShowFloatingDock] = useState(false);
    const [activeSectionId, setActiveSectionId] = useState<string>('');
    const manualClickLockUntil = useRef<number>(0);

    const adminTarget = isAuthenticated ? '/dashboard' : '/login';
    const remainingSeats = Math.max(
        0,
        academicYear.total_quota - totalApplicants,
    );

    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            const maxScroll = Math.max(
                1,
                document.documentElement.scrollHeight - window.innerHeight,
            );
            setIsScrolled(scrollY > 24);
            setScrollProgress(
                Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)),
            );

            if (activePage !== 'home') {
                setActiveSectionId('');
                setShowFloatingDock(false);
                return;
            }

            setShowFloatingDock(scrollY > 520 && scrollY < maxScroll - 360);

            if (Date.now() < manualClickLockUntil.current) {
                return;
            }

            if (scrollY < 380) {
                setActiveSectionId('');
                return;
            }

            const probeY = scrollY + 160;
            let currentId = '';
            for (const item of HOME_NAV_ITEMS) {
                const el = document.getElementById(item.id);
                if (!el) {
                    continue;
                }
                const elementTop =
                    el.getBoundingClientRect().top + window.scrollY;
                if (probeY >= elementTop) {
                    currentId = item.id;
                }
            }
            setActiveSectionId(currentId);
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [activePage]);

    const handleNavItemClick = (id: string) => {
        manualClickLockUntil.current = Date.now() + 850;
        setActiveSectionId(id);
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-slate-900 overflow-x-hidden">
            {/* 1. Top Utility Bar (1 Baris Ringkas di Mobile, Lengkap di Desktop) */}
            <div className="no-print bg-[#002855] text-slate-100 text-[11px] sm:text-xs">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-4 min-w-0">
                        <span className="inline-flex items-center gap-1.5 text-slate-200 truncate">
                            <MapPin className="h-3.5 w-3.5 text-[#FBBF24] shrink-0" />
                            <span className="truncate">
                                {SCHOOL_INFO.shortAddress}
                            </span>
                        </span>
                        <span className="hidden md:inline-flex items-center gap-1.5 text-slate-200 shrink-0">
                            <Clock className="h-3.5 w-3.5 text-[#FBBF24] shrink-0" />
                            <span>
                                Layanan Madrasah: {SCHOOL_INFO.serviceHours}
                            </span>
                        </span>
                    </div>
                    <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                        <SpmbLink
                            to="/cek-status"
                            className={`inline-flex items-center gap-1 transition-colors font-medium ${
                                activePage === 'status'
                                    ? 'text-[#FBBF24]'
                                    : 'text-slate-200 hover:text-[#FBBF24]'
                            }`}
                        >
                            <FileSearch className="h-3.5 w-3.5 hidden sm:inline" />
                            <span>Cek Status</span>
                        </SpmbLink>
                        <span className="text-white/20" aria-hidden="true">
                            |
                        </span>
                        <SpmbLink
                            to={adminTarget}
                            className="inline-flex items-center gap-1 text-slate-200 hover:text-[#FBBF24] transition-colors font-medium"
                        >
                            <ShieldCheck className="h-3.5 w-3.5 hidden sm:inline" />
                            <span>
                                {isAuthenticated
                                    ? 'Dashboard Panitia'
                                    : 'Portal Panitia'}
                            </span>
                        </SpmbLink>
                    </div>
                </div>
            </div>

            {/* 2. Sticky Navbar + Scroll Progress Hairline 2px */}
            <header
                className={`no-print sticky top-0 z-40 transition-all duration-300 ${
                    isScrolled
                        ? 'bg-white/95 backdrop-blur-md shadow-xs border-b border-[#DCE5F0]'
                        : 'bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]'
                }`}
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2.5 sm:gap-4">
                    <SpmbLink
                        to="/"
                        onClick={() => {
                            manualClickLockUntil.current = Date.now() + 700;
                            setActiveSectionId('');
                            setMobileMenuOpen(false);
                        }}
                        className="flex items-center gap-2.5 min-w-0 group focus:outline-none"
                    >
                        <MuhammadiyahSunLogo className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]" />
                        <div className="leading-tight min-w-0">
                            <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.12em] text-[#00509D] truncate">
                                SPMB {academicYear.name}
                            </div>
                            <div className="text-[13px] sm:text-[15px] font-extrabold tracking-tight text-[#002855] truncate">
                                MA Muhammadiyah Kadudampit
                            </div>
                        </div>
                    </SpmbLink>

                    {/* Desktop Navigation — Satu Baris Bersih + Garis Bawah Aktif */}
                    <nav
                        className="hidden lg:flex items-center gap-6 xl:gap-8 h-full"
                        aria-label="Navigasi Utama"
                    >
                        {HOME_NAV_ITEMS.map((item) => {
                            const isActive =
                                activePage === 'home' &&
                                activeSectionId === item.id;

                            return (
                                <SpmbLink
                                    key={item.id}
                                    to={item.href}
                                    onClick={() => handleNavItemClick(item.id)}
                                    className={`relative h-full inline-flex items-center whitespace-nowrap text-[13.5px] xl:text-sm transition-colors ${
                                        isActive
                                            ? 'font-bold text-[#002855]'
                                            : 'font-medium text-slate-600 hover:text-[#002855]'
                                    }`}
                                >
                                    <span>{item.label}</span>
                                    {isActive && (
                                        <motion.span
                                            layoutId="cleanNavUnderline"
                                            transition={{
                                                duration: DURATION.tab,
                                                ease: EASE_SMOOTH,
                                            }}
                                            className="absolute bottom-0 inset-x-0 h-[2.5px] rounded-full bg-[#003B73]"
                                        />
                                    )}
                                </SpmbLink>
                            );
                        })}
                    </nav>

                    {/* Desktop Pill CTAs */}
                    <div className="hidden sm:flex items-center gap-2.5 shrink-0">
                        <SpmbLink
                            to="/cek-status"
                            className={`whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs xl:text-sm font-semibold border transition-colors ${
                                activePage === 'status'
                                    ? 'border-[#003B73] bg-[#EEF4FB] text-[#002855]'
                                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:border-[#003B73]/40 hover:text-[#002855]'
                            }`}
                        >
                            <FileSearch className="h-3.5 w-3.5 text-[#003B73] shrink-0" />
                            <span>Cek Status</span>
                        </SpmbLink>
                        <SpmbLink
                            to="/daftar"
                            className={`group whitespace-nowrap inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs xl:text-sm font-bold transition-all active:scale-[0.98] ${
                                activePage === 'register'
                                    ? 'bg-[#002855] text-white ring-2 ring-[#003B73]/25'
                                    : 'bg-[#003B73] hover:bg-[#002855] text-white'
                            }`}
                        >
                            <span>Daftar Sekarang</span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#FBBF24] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                        </SpmbLink>
                    </div>

                    {/* Mobile Hamburger Toggle (min-h-44px) */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((v) => !v)}
                        className="lg:hidden shrink-0 inline-flex items-center justify-center h-11 w-11 rounded-full border border-[#E2E8F0] text-[#002855] hover:bg-[#F8FAFC] cursor-pointer"
                        aria-label="Buka menu navigasi"
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </div>

                {/* Scroll Progress Hairline (2px Biru Muhammadiyah -> Amber) */}
                {activePage === 'home' && (
                    <div
                        className="h-[2px] w-full bg-transparent overflow-hidden"
                        aria-hidden="true"
                    >
                        <div
                            className="h-full bg-gradient-to-r from-[#003B73] via-[#00509D] to-[#F59E0B] transition-[width] duration-150 ease-out"
                            style={{ width: `${scrollProgress}%` }}
                        />
                    </div>
                )}

                {/* Mobile Drawer dengan Jarak Sentuh Lega (min-h-44px per item) */}
                <AnimatePresence initial={false}>
                    {mobileMenuOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                            className="lg:hidden overflow-hidden border-t border-[#E2E8F0] bg-white shadow-lg"
                        >
                            <div className="px-4 pt-3 pb-5 space-y-3">
                                <div className="grid gap-1">
                                    {HOME_NAV_ITEMS.map((item) => {
                                        const isActive =
                                            activePage === 'home' &&
                                            activeSectionId === item.id;
                                        return (
                                            <SpmbLink
                                                key={item.id}
                                                to={item.href}
                                                onClick={() => {
                                                    handleNavItemClick(item.id);
                                                    setMobileMenuOpen(false);
                                                }}
                                                className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm flex items-center transition-colors ${
                                                    isActive
                                                        ? 'bg-[#EEF4FB] text-[#002855] font-bold border-l-3 border-[#003B73]'
                                                        : 'font-medium text-slate-700 hover:bg-[#F4F7FB]'
                                                }`}
                                            >
                                                {item.label}
                                            </SpmbLink>
                                        );
                                    })}
                                </div>
                                <div className="pt-2 border-t border-[#E2E8F0] grid grid-cols-2 gap-2.5">
                                    <SpmbLink
                                        to="/cek-status"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full text-xs font-bold border border-[#E2E8F0] text-[#002855] bg-[#F8FAFC]"
                                    >
                                        <FileSearch className="h-3.5 w-3.5" />
                                        <span>Cek Status</span>
                                    </SpmbLink>
                                    <SpmbLink
                                        to="/daftar"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full text-xs font-bold bg-[#003B73] text-white"
                                    >
                                        <span>Daftar Sekarang</span>
                                        <ArrowRight className="h-3.5 w-3.5 text-[#FBBF24]" />
                                    </SpmbLink>
                                </div>
                                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock className="h-3.5 w-3.5 text-[#003B73] shrink-0" />
                                        <span>{SCHOOL_INFO.serviceHours}</span>
                                    </span>
                                    <SpmbLink
                                        to={adminTarget}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="font-semibold text-[#003B73]"
                                    >
                                        Portal Panitia
                                    </SpmbLink>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {/* Main Content */}
            <main className="flex-1">{children}</main>

            {/* Floating Bottom Quick-Action Pill Dock */}
            <AnimatePresence>
                {showFloatingDock && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                        className="no-print fixed bottom-3 sm:bottom-4 inset-x-3 sm:inset-x-0 z-40 pointer-events-none flex justify-center"
                    >
                        <div className="pointer-events-auto flex items-center justify-between gap-3 sm:gap-8 rounded-full bg-white/95 backdrop-blur-md border border-[#DCE5F0] shadow-[0_14px_36px_-10px_rgba(0,40,85,0.22)] pl-2.5 pr-2 py-1.5 sm:pl-3 sm:pr-2.5 sm:py-2 max-w-xl w-full sm:w-auto">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <MuhammadiyahSunLogo className="h-7 w-7 sm:h-8 sm:w-8 shrink-0" />
                                <div className="leading-tight min-w-0">
                                    <div className="text-xs font-extrabold text-[#002855] truncate">
                                        SPMB MA Muhammadiyah Kadudampit
                                    </div>
                                    <div className="text-[10.5px] sm:text-[11px] text-slate-500 truncate tabular-nums">
                                        Sisa{' '}
                                        <strong className="text-[#003B73]">
                                            {remainingSeats} kursi
                                        </strong>{' '}
                                        tersedia
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                <SpmbLink
                                    to="/cek-status"
                                    className="inline-flex items-center px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold text-slate-700 hover:bg-[#F4F7FB] transition-colors"
                                >
                                    Cek Status
                                </SpmbLink>
                                <SpmbLink
                                    to="/daftar"
                                    className="inline-flex items-center gap-1 rounded-full bg-[#003B73] hover:bg-[#002855] px-3.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white transition-colors"
                                >
                                    <span>Daftar</span>
                                    <ArrowRight className="h-3.5 w-3.5 text-[#FBBF24]" />
                                </SpmbLink>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Footer Resmi MA Muhammadiyah Kadudampit */}
            <footer className="no-print relative bg-[#002855] text-slate-200 border-t border-[#003B73] overflow-hidden">
                <ArchitecturalGridBackground variant="dark" />

                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
                        <div className="md:col-span-5 space-y-3.5">
                            <div className="flex items-center gap-3">
                                <MuhammadiyahSunLogo
                                    className="h-11 w-11 shrink-0"
                                    coreFill="#003B73"
                                />
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#FBBF24]">
                                        {SCHOOL_INFO.foundation}
                                    </p>
                                    <h3 className="text-base sm:text-lg font-extrabold text-white">
                                        {SCHOOL_INFO.name}
                                    </h3>
                                </div>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                                Madrasah Aliyah Persyarikatan Muhammadiyah di
                                Kecamatan Kadudampit yang memadukan keunggulan
                                akademik, karakter Islami berkemajuan, dan
                                pendampingan Baca Tulis Al-Qur’an tanpa sistem
                                gugur.
                            </p>
                            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-200 tabular-nums">
                                <span className="px-2.5 py-1 rounded-md bg-white/10">
                                    NSM: {SCHOOL_INFO.nsm}
                                </span>
                                <span className="px-2.5 py-1 rounded-md bg-white/10">
                                    NPSN: {SCHOOL_INFO.npsn}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6 md:col-span-4">
                            <div className="space-y-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                                    Menu SPMB
                                </h4>
                                <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                                    <li>
                                        <SpmbLink
                                            to="/#jalur-simulasi"
                                            className="hover:text-white transition-colors"
                                        >
                                            Jalur & Simulasi
                                        </SpmbLink>
                                    </li>
                                    <li>
                                        <SpmbLink
                                            to="/#alur-daftar"
                                            className="hover:text-white transition-colors"
                                        >
                                            Alur Daftar
                                        </SpmbLink>
                                    </li>
                                    <li>
                                        <SpmbLink
                                            to="/daftar"
                                            className="hover:text-white transition-colors"
                                        >
                                            Formulir Pendaftaran
                                        </SpmbLink>
                                    </li>
                                    <li>
                                        <SpmbLink
                                            to="/cek-status"
                                            className="hover:text-white transition-colors"
                                        >
                                            Cek Status
                                        </SpmbLink>
                                    </li>
                                </ul>
                            </div>

                            <div className="space-y-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                                    Informasi
                                </h4>
                                <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                                    <li>
                                        <SpmbLink
                                            to="/#keunggulan"
                                            className="hover:text-white transition-colors"
                                        >
                                            Keunggulan Madrasah
                                        </SpmbLink>
                                    </li>
                                    <li>
                                        <SpmbLink
                                            to="/#faq"
                                            className="hover:text-white transition-colors"
                                        >
                                            Tanya Jawab
                                        </SpmbLink>
                                    </li>
                                    <li>
                                        <SpmbLink
                                            to={adminTarget}
                                            className="hover:text-white transition-colors"
                                        >
                                            Portal Panitia
                                        </SpmbLink>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="md:col-span-3 space-y-2.5 text-xs text-slate-300 tabular-nums">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                                Ringkasan Kuota Live
                            </h4>
                            <div className="flex items-center gap-2">
                                <Users className="h-3.5 w-3.5 text-[#FBBF24]" />
                                <span>
                                    Pendaftar Masuk:{' '}
                                    <strong className="text-white">
                                        {totalApplicants} Murid
                                    </strong>
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Building2 className="h-3.5 w-3.5 text-[#FBBF24]" />
                                <span>
                                    Sisa Kuota:{' '}
                                    <strong className="text-white">
                                        {remainingSeats} /{' '}
                                        {academicYear.total_quota} Kursi
                                    </strong>
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="h-3.5 w-3.5 text-[#FBBF24]" />
                                <span>{SCHOOL_INFO.serviceHours}</span>
                            </div>
                        </div>
                    </div>

                    {/* Kontak + Kartu Peta Lokasi Madrasah */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                        <div className="lg:col-span-5 space-y-4">
                            <h4 className="text-sm font-bold text-white">
                                Informasi Kontak & Sekretariat
                            </h4>
                            <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
                                <li className="flex items-start gap-3">
                                    <MapPin className="h-4 w-4 text-[#FBBF24] shrink-0 mt-0.5" />
                                    <span className="leading-relaxed">
                                        {SCHOOL_INFO.fullAddress}
                                    </span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Mail className="h-4 w-4 text-[#FBBF24] shrink-0" />
                                    <span className="break-all">
                                        {SCHOOL_INFO.email}
                                    </span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Phone className="h-4 w-4 text-[#FBBF24] shrink-0" />
                                    <span className="tabular-nums">
                                        {SCHOOL_INFO.whatsappDisplay} (WhatsApp
                                        Panitia SPMB)
                                    </span>
                                </li>
                            </ul>

                            <div className="pt-1">
                                <a
                                    href={`https://wa.me/${SCHOOL_INFO.whatsappNumber}?text=${encodeURIComponent(
                                        `Assalamu'alaikum Panitia SPMB ${SCHOOL_INFO.name}, saya ingin bertanya mengenai pendaftaran murid baru TA 2026/2027.`,
                                    )}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                                >
                                    <MessageCircle className="h-3.5 w-3.5 text-[#FBBF24]" />
                                    <span>Chat WhatsApp Panitia</span>
                                </a>
                            </div>
                        </div>

                        <div className="lg:col-span-7 space-y-2.5">
                            <div className="flex items-center justify-between">
                                <h4 className="text-sm font-bold text-white">
                                    Lokasi Madrasah
                                </h4>
                                <a
                                    href="https://www.google.com/maps/search/?api=1&query=MA+Muhammadiyah+Kadudampit+Sukabumi"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#FBBF24] hover:underline"
                                >
                                    <span>Buka di Google Maps</span>
                                    <ExternalLink className="h-3 w-3" />
                                </a>
                            </div>

                            <div className="relative h-44 sm:h-48 rounded-2xl border border-white/15 bg-[#EEF4FB] overflow-hidden">
                                <svg
                                    viewBox="0 0 680 220"
                                    className="h-full w-full object-cover"
                                    aria-hidden="true"
                                >
                                    <rect
                                        width="680"
                                        height="220"
                                        fill="#EEF4FB"
                                    />
                                    <g
                                        stroke="#DCE5F0"
                                        strokeWidth="1"
                                        opacity="0.9"
                                    >
                                        <path d="M0 44 H680 M0 88 H680 M0 132 H680 M0 176 H680" />
                                        <path d="M90 0 V220 M190 0 V220 M290 0 V220 M390 0 V220 M490 0 V220 M590 0 V220" />
                                    </g>
                                    <path
                                        d="M0 0 H260 Q220 90 140 130 L0 160 Z"
                                        fill="#DDF1E4"
                                        opacity="0.8"
                                    />
                                    <path
                                        d="M-10 185 Q 190 150, 345 110 T 690 52"
                                        stroke="#FFFFFF"
                                        strokeWidth="14"
                                        fill="none"
                                    />
                                    <path
                                        d="M-10 185 Q 190 150, 345 110 T 690 52"
                                        stroke="#CBD5E1"
                                        strokeWidth="9"
                                        fill="none"
                                    />
                                    <circle
                                        cx="340"
                                        cy="112"
                                        r="20"
                                        fill="#003B73"
                                        fillOpacity="0.16"
                                    />
                                    <circle
                                        cx="340"
                                        cy="112"
                                        r="9"
                                        fill="#002855"
                                        stroke="#FFFFFF"
                                        strokeWidth="2.5"
                                    />
                                </svg>

                                <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:right-auto rounded-xl bg-white/95 border border-[#E2E8F0] shadow-sm px-3 py-2 flex items-center gap-2.5 text-slate-900">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#002855] text-[#FBBF24]">
                                        <Navigation className="h-3.5 w-3.5" />
                                    </span>
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-[#002855] truncate">
                                            {SCHOOL_INFO.name}
                                        </div>
                                        <div className="text-[11px] text-slate-500 truncate">
                                            {SCHOOL_INFO.shortAddress}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
                        <p>© 2026 {SCHOOL_INFO.name}. Hak Cipta Dilindungi.</p>
                        <p>
                            Sistem Penerimaan Murid Baru (SPMB) TA{' '}
                            {academicYear.name}
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

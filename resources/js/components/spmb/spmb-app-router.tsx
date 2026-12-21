import { Head } from '@inertiajs/react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import React from 'react';
import { ApplicantDetailView } from '@/components/spmb/views/applicant-detail-view';
import { DashboardView } from '@/components/spmb/views/dashboard-view';
import { HomeView } from '@/components/spmb/views/home-view';
import { LoginView } from '@/components/spmb/views/login-view';
import { RegisterView } from '@/components/spmb/views/register-view';
import { StatusView } from '@/components/spmb/views/status-view';
import { SpmbProvider, useSpmbStore } from '@/data/mockStore';
import { EASE_SMOOTH } from '@/lib/motion';

function SpmbRouteSwitch() {
    const { route } = useSpmbStore();
    const path = route.pathname.replace(/\/+$/, '') || '/';

    const renderActiveRoute = () => {
        if (path === '/daftar') {
            return (
                <>
                    <Head title="Formulir Pendaftaran Online — MA Muhammadiyah Kadudampit" />
                    <RegisterView />
                </>
            );
        }

        if (path === '/cek-status') {
            return (
                <>
                    <Head title="Cek Status, Unggah Berkas & Cetak Bukti — MA Muhammadiyah Kadudampit" />
                    <StatusView />
                </>
            );
        }

        if (path === '/login') {
            return (
                <>
                    <Head title="Login Panitia SPMB — MA Muhammadiyah Kadudampit" />
                    <LoginView />
                </>
            );
        }

        if (path === '/dashboard') {
            return (
                <>
                    <Head title="Dashboard Panitia SPMB — MA Muhammadiyah Kadudampit" />
                    <DashboardView />
                </>
            );
        }

        const detailMatch = path.match(/^\/admin\/applicants\/(\d+)$/);
        if (detailMatch) {
            const applicantId = Number(detailMatch[1]);
            return (
                <>
                    <Head
                        title={`Verifikasi & Pemetaan BTQ #${applicantId} — MA Muhammadiyah Kadudampit`}
                    />
                    <ApplicantDetailView applicantId={applicantId} />
                </>
            );
        }

        return (
            <>
                <Head title="SPMB TA 2026/2027 — MA Muhammadiyah Kadudampit" />
                <HomeView />
            </>
        );
    };

    return (
        <AnimatePresence mode="wait" initial={false}>
            <motion.div
                key={path}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE_SMOOTH }}
            >
                {renderActiveRoute()}
            </motion.div>
        </AnimatePresence>
    );
}

export function SpmbPortalApp({ initialPath }: { initialPath?: string }) {
    return (
        <MotionConfig reducedMotion="user">
            <SpmbProvider initialPath={initialPath}>
                <SpmbRouteSwitch />
            </SpmbProvider>
        </MotionConfig>
    );
}

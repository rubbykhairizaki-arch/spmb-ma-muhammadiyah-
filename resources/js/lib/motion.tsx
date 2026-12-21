import {
    animate,
    useInView,
    useReducedMotion,
    type Transition,
    type Variants,
} from 'framer-motion';
import React, { useEffect, useRef, useState } from 'react';

/**
 * ============================================================================
 * MOTION & ANIMATION DESIGN SYSTEM — PORTAL SPMB MA MUHAMMADIYAH KADUDAMPIT
 * Prinsip: Architectural Ease-Out (mulus, mantap, tanpa memantul / anti-alay).
 * ============================================================================
 */

export const EASE_SMOOTH: [number, number, number, number] = [
    0.22, 1, 0.36, 1,
];

export const DURATION = {
    micro: 0.18,
    tab: 0.22,
    modal: 0.26,
    reveal: 0.52,
    progress: 0.65,
    countUp: 0.75,
} as const;

export const VIEWPORT_ONCE = {
    once: true,
    amount: 0.15,
} as const;

export const TRANSITION_GLIDE: Transition = {
    duration: DURATION.tab,
    ease: EASE_SMOOTH,
};

/**
 * Hero Entrance Choreography (stagger 0.07s, y: 14 -> 0)
 */
export const heroContainerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.07,
            delayChildren: 0.03,
        },
    },
};

export const heroItemVariants: Variants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: DURATION.reveal,
            ease: EASE_SMOOTH,
        },
    },
};

/**
 * Scroll-Triggered Section & Stagger Reveals
 */
export const sectionRevealVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: DURATION.reveal,
            ease: EASE_SMOOTH,
        },
    },
};

export const staggerContainerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.07,
        },
    },
};

export const staggerItemVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.48,
            ease: EASE_SMOOTH,
        },
    },
};

/**
 * Tab Panel Content Switch (y: 6 -> 0, 0.22s)
 */
export const tabPanelVariants: Variants = {
    hidden: { opacity: 0, y: 6 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: DURATION.tab,
            ease: EASE_SMOOTH,
        },
    },
    exit: {
        opacity: 0,
        y: -5,
        transition: {
            duration: 0.16,
            ease: EASE_SMOOTH,
        },
    },
};

/**
 * Modal Backdrop & Dialog Panel Transitions
 */
export const modalBackdropVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: 0.2, ease: EASE_SMOOTH },
    },
    exit: {
        opacity: 0,
        transition: { duration: 0.16, ease: EASE_SMOOTH },
    },
};

export const modalContentVariants: Variants = {
    hidden: { opacity: 0, scale: 0.97, y: 8 },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { duration: DURATION.modal, ease: EASE_SMOOTH },
    },
    exit: {
        opacity: 0,
        scale: 0.97,
        y: 6,
        transition: { duration: 0.18, ease: EASE_SMOOTH },
    },
};

/**
 * Smooth Count-Up (0.75s, tabular-nums, berjalan satu kali saat masuk viewport)
 */
export function AnimatedCountUp({
    value,
    duration = DURATION.countUp,
    suffix = '',
    prefix = '',
    className = '',
}: {
    value: number;
    duration?: number;
    suffix?: string;
    prefix?: string;
    className?: string;
}) {
    const ref = useRef<HTMLSpanElement | null>(null);
    const isInView = useInView(ref, { once: true, amount: 0.25 });
    const shouldReduceMotion = useReducedMotion();
    const [displayValue, setDisplayValue] = useState<number>(
        shouldReduceMotion ? value : 0,
    );

    useEffect(() => {
        if (!isInView) {
            return;
        }
        if (shouldReduceMotion) {
            setDisplayValue(value);
            return;
        }

        const controls = animate(0, value, {
            duration,
            ease: EASE_SMOOTH,
            onUpdate: (latest) => {
                setDisplayValue(Math.round(latest));
            },
        });

        return () => controls.stop();
    }, [duration, isInView, shouldReduceMotion, value]);

    return (
        <span ref={ref} className={`tabular-nums ${className}`}>
            {prefix}
            {new Intl.NumberFormat('id-ID').format(displayValue)}
            {suffix}
        </span>
    );
}

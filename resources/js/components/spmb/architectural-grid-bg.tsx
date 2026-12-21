import React from 'react';

/**
 * Corak Latar Garis Arsitektural, Busur Lingkaran Konsentris, Dot-Matrix, & Aksen Diamond
 * Terinspirasi dari corak garis khas SMK Telkom Malang namun dalam identitas Biru Muhammadiyah.
 * Dibuat sedikit lebih tegas (1.5px - 1.8px) dan menyebar merata agar halaman tidak terlihat polos/kosong.
 */
export function ArchitecturalGridBackground({
    variant = 'section',
    className = '',
}: {
    variant?: 'hero' | 'section' | 'white' | 'dark';
    className?: string;
}) {
    const isDark = variant === 'dark';

    // Ketebalan & kontras garis diperjelas agar corak benar-benar terlihat di semua layar monitor
    const gridColor = isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : variant === 'hero'
          ? 'rgba(0, 59, 115, 0.095)'
          : 'rgba(0, 59, 115, 0.075)';

    const arcPrimary = isDark ? '#FFFFFF' : '#003B73';
    const arcAccent = isDark ? '#FBBF24' : '#00509D';

    return (
        <div
            className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
            aria-hidden="true"
        >
            {/* 1. Jaringan Garis Grid Halus Merata (Masking Lebar agar Pinggir Halaman Tidak Polos) */}
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage: `
                        linear-gradient(to right, ${gridColor} 1px, transparent 1px),
                        linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)
                    `,
                    backgroundSize:
                        variant === 'hero' ? '56px 56px' : '68px 68px',
                    maskImage:
                        'radial-gradient(ellipse 100% 95% at 50% 50%, #000 68%, transparent 100%)',
                    WebkitMaskImage:
                        'radial-gradient(ellipse 100% 95% at 50% 50%, #000 68%, transparent 100%)',
                }}
            />

            {/* 2. Busur Lingkaran Besar, Garis Diagonal, Dot-Matrix, & Diamond Accents */}
            <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 1440 800"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
            >
                {/* Lingkaran Busur Konsentris Besar (Khas Referensi Screenshot) */}
                <circle
                    cx="720"
                    cy="420"
                    r="360"
                    stroke={arcPrimary}
                    strokeOpacity={isDark ? '0.16' : '0.16'}
                    strokeWidth="1.6"
                />
                <circle
                    cx="720"
                    cy="420"
                    r="540"
                    stroke={arcPrimary}
                    strokeOpacity={isDark ? '0.13' : '0.14'}
                    strokeWidth="1.5"
                    strokeDasharray="8 8"
                />
                <circle
                    cx="720"
                    cy="420"
                    r="730"
                    stroke={arcAccent}
                    strokeOpacity={isDark ? '0.14' : '0.13'}
                    strokeWidth="1.5"
                />

                {/* Busur Samping Kiri & Kanan agar Sisi Luar Layar Tidak Kosong */}
                <path
                    d="M-120 80 C 180 140, 310 380, 420 790"
                    stroke={arcPrimary}
                    strokeOpacity={isDark ? '0.15' : '0.15'}
                    strokeWidth="1.6"
                />
                <path
                    d="M-140 260 C 120 310, 230 500, 320 820"
                    stroke={arcAccent}
                    strokeOpacity={isDark ? '0.13' : '0.12'}
                    strokeWidth="1.4"
                    strokeDasharray="6 7"
                />
                <path
                    d="M1560 80 C 1260 140, 1130 380, 1020 790"
                    stroke={arcPrimary}
                    strokeOpacity={isDark ? '0.15' : '0.15'}
                    strokeWidth="1.6"
                />
                <path
                    d="M1580 260 C 1320 310, 1210 500, 1120 820"
                    stroke={arcAccent}
                    strokeOpacity={isDark ? '0.13' : '0.12'}
                    strokeWidth="1.4"
                    strokeDasharray="6 7"
                />

                {/* Klaster Dot-Matrix Kiri Bawah (6x4 titik presisi seperti web referensi) */}
                <g
                    fill={isDark ? '#FFFFFF' : '#64748B'}
                    fillOpacity={isDark ? '0.25' : '0.28'}
                >
                    {[0, 1, 2, 3, 4, 5].map((col) =>
                        [0, 1, 2, 3].map((row) => (
                            <circle
                                key={`dl-${col}-${row}`}
                                cx={64 + col * 14}
                                cy={690 + row * 14}
                                r="2.2"
                            />
                        )),
                    )}
                </g>

                {/* Klaster Dot-Matrix Kanan Bawah (Berwarna Aksen Biru/Amber) */}
                <g
                    fill={isDark ? '#FBBF24' : '#003B73'}
                    fillOpacity={isDark ? '0.32' : '0.28'}
                >
                    {[0, 1, 2, 3, 4, 5].map((col) =>
                        [0, 1, 2, 3].map((row) => (
                            <circle
                                key={`dr-${col}-${row}`}
                                cx={1292 + col * 14}
                                cy={690 + row * 14}
                                r="2.2"
                            />
                        )),
                    )}
                </g>

                {/* Klaster Dot-Matrix Atas Halus */}
                <g
                    fill={isDark ? '#FFFFFF' : '#003B73'}
                    fillOpacity={isDark ? '0.18' : '0.18'}
                >
                    {[0, 1, 2, 3, 4].map((col) =>
                        [0, 1, 2].map((row) => (
                            <circle
                                key={`dt-${col}-${row}`}
                                cx={1260 + col * 14}
                                cy={86 + row * 14}
                                r="2"
                            />
                        )),
                    )}
                </g>

                {/* Aksen Diamond Kecil (◆) & Crosshair (+) */}
                <rect
                    x="132"
                    y="188"
                    width="11"
                    height="11"
                    rx="2.5"
                    transform="rotate(45 132 188)"
                    fill={isDark ? '#FBBF24' : '#003B73'}
                    fillOpacity={isDark ? '0.45' : '0.26'}
                />
                <rect
                    x="1308"
                    y="240"
                    width="11"
                    height="11"
                    rx="2.5"
                    transform="rotate(45 1308 240)"
                    fill="#F59E0B"
                    fillOpacity={isDark ? '0.55' : '0.42'}
                />

                <g
                    stroke={isDark ? '#FBBF24' : '#003B73'}
                    strokeOpacity={isDark ? '0.32' : '0.28'}
                    strokeWidth="1.5"
                >
                    <path d="M240 420 V434 M233 427 H247" />
                    <path d="M1200 420 V434 M1193 427 H1207" />
                </g>
            </svg>
        </div>
    );
}

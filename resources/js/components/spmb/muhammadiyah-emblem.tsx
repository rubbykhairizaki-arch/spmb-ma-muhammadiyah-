import React from 'react';

/**
 * Lambang Matahari 12 Sinar khas Persyarikatan Muhammadiyah (vektor bersih).
 * Dapat diganti langsung dengan tag <img src="/logo-mam-kadudampit.png" /> bila file logo resmi tersedia.
 */
export function MuhammadiyahSunLogo({
    className = 'h-10 w-10',
    sunColor = '#F59E0B',
    coreFill = '#002855',
}: {
    className?: string;
    sunColor?: string;
    coreFill?: string;
}) {
    const rays = Array.from({ length: 12 }, (_, index) => index * 30);

    return (
        <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            aria-hidden="true"
        >
            <circle cx="32" cy="32" r="30" fill={coreFill} />
            <g transform="translate(32 32)">
                {rays.map((angle) => (
                    <polygon
                        key={angle}
                        points="0,-25 3.2,-15.5 -3.2,-15.5"
                        fill={sunColor}
                        transform={`rotate(${angle})`}
                    />
                ))}
                <circle
                    cx="0"
                    cy="0"
                    r="13.5"
                    stroke={sunColor}
                    strokeWidth="2.2"
                    fill={coreFill}
                />
                <circle
                    cx="0"
                    cy="0"
                    r="9.5"
                    stroke={sunColor}
                    strokeWidth="1"
                    strokeOpacity="0.55"
                    fill="none"
                />
                <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8.5"
                    fontWeight="700"
                    fontFamily="Georgia, serif"
                >
                    MAM
                </text>
            </g>
        </svg>
    );
}

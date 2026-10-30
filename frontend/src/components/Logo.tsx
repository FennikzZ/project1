import React from "react";

interface LogoProps {
    size?: number;
    // "tile" = deep navy square (default), "light" = pale blue square for dark backgrounds
    variant?: "tile" | "light";
    className?: string;
}

// Capylance mark: a bold C with a sky-blue spark sitting in its opening.
const Logo: React.FC<LogoProps> = ({ size = 36, variant = "tile", className }) => {
    const bg = variant === "light" ? "#EAF2F8" : "#0F3D5E";
    const stroke = variant === "light" ? "#0F3D5E" : "#FFFFFF";
    const spark = "#7BAFD4";
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            className={className}
            role="img"
            aria-label="Capylance"
            style={{ flexShrink: 0, display: "block" }}
        >
            <rect x="0" y="0" width="64" height="64" rx="18" fill={bg} />
            <path
                d="M42.6 21.4 A15 15 0 1 0 42.6 42.6"
                fill="none"
                stroke={stroke}
                strokeWidth="8"
                strokeLinecap="round"
            />
            <circle className="logo-spark" cx="46" cy="32" r="4.5" fill={spark} />
        </svg>
    );
};

export default Logo;

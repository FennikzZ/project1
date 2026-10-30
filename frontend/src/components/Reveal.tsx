import React, { useEffect, useRef, useState } from "react";

interface RevealProps {
    children: React.ReactNode;
    delay?: number;
    className?: string;
    style?: React.CSSProperties;
    as?: keyof JSX.IntrinsicElements;
}

// Fades and lifts its children in the first time they scroll into view.
const Reveal: React.FC<RevealProps> = ({ children, delay = 0, className = "", style, as = "div" }) => {
    const ref = useRef<HTMLElement | null>(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === "undefined") {
            setShown(true);
            return;
        }
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setShown(true);
                    io.disconnect();
                }
            },
            { rootMargin: "0px 0px -8% 0px" }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const Tag = as as any;
    return (
        <Tag
            ref={ref}
            className={`reveal${shown ? " is-visible" : ""} ${className}`.trim()}
            style={{ transitionDelay: `${delay}ms`, ...style }}
        >
            {children}
        </Tag>
    );
};

export default Reveal;

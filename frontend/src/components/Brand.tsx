import React from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";

const Brand: React.FC<{ to?: string; variant?: "tile" | "light" }> = ({ to = "/", variant = "tile" }) => (
    <Link to={to} className="brand" aria-label="Capylance หน้าหลัก">
        <Logo size={36} variant={variant} />
        <span className="brand__name">Capylance</span>
    </Link>
);

export default Brand;

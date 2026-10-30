import { Link } from "react-router-dom";
import { ShieldCheck, Wallet, FileUser } from "lucide-react";
import Logo from "./Logo";
import HeroShowcase from "./HeroShowcase";

// Left-hand panel shared by the sign-in and sign-up screens.
export default function AuthBrandPanel() {
    return (
        <aside className="auth__brand">
            <div className="hero__blob hero__blob--a" aria-hidden="true" />
            <div className="hero__blob hero__blob--c" aria-hidden="true" />

            <Link to="/" className="brand" style={{ position: "relative", zIndex: 1 }}>
                <Logo size={44} variant="light" />
                <span className="brand__name" style={{ fontSize: 22 }}>Capylance</span>
            </Link>

            <div style={{ position: "relative", zIndex: 1 }}>
                <h2 className="auth__headline">งานที่ใช่ กับ<em>คนทำงานที่ใช่</em> ในที่เดียว</h2>
                <p className="auth__lead">จองงาน ส่งงาน และรับเงิน ติดตามได้ทุกขั้นตอน</p>
                <HeroShowcase compact />
                <ul className="auth__points">
                    <li>
                        <span className="auth__point-icon"><FileUser /></span>
                        สร้างเรซูเม่ทีละขั้น พร้อมตัวอย่างสด
                    </li>
                    <li>
                        <span className="auth__point-icon"><ShieldCheck /></span>
                        สถานะงานชัดเจนตั้งแต่จองจนจ่ายเงิน
                    </li>
                    <li>
                        <span className="auth__point-icon"><Wallet /></span>
                        รับเงินผ่าน PromptPay หรือบัตรเดบิต
                    </li>
                </ul>
            </div>

            <p style={{ margin: 0, position: "relative", zIndex: 1, fontSize: 14, color: "rgba(255,255,255,0.6)" }}>
                © {new Date().getFullYear()} Capylance
            </p>
        </aside>
    );
}

import React from "react";
import { BadgeCheck, Wallet, Clock3, Search } from "lucide-react";

// Decorative product mockup (a job list window with two notifications) for the
// landing hero and the sign-in panel. Purely illustrative, not live data.
const sample = [
    { mark: "BT", tone: "#0F3D5E", title: "พัฒนาเว็บไซต์ Landing Page ด้วย React", org: "Bloom Tech", cat: "เขียนโปรแกรม", wage: "฿15,000", time: "2 ชม." },
    { mark: "บส", tone: "#3A75A0", title: "ออกแบบเมนูร้านกาแฟ 2 หน้า", org: "ร้านกาแฟบ้านสวน", cat: "กราฟิกดีไซน์", wage: "฿2,500", time: "5 ชม." },
    { mark: "TP", tone: "#243746", title: "ตัดต่อวิดีโอรีวิวสินค้า TikTok 5 คลิป", org: "TP Shop Online", cat: "ตัดต่อวิดีโอ", wage: "฿3,500", time: "1 วัน" },
];

const HeroShowcase: React.FC<{ compact?: boolean }> = ({ compact }) => (
    <div className={`showcase${compact ? " showcase--compact" : ""}`} aria-hidden="true">
        <div className="showcase__window">
            <div className="showcase__bar">
                <span className="showcase__dots"><i /><i /><i /></span>
                <span className="showcase__search"><Search /> ค้นหางาน...</span>
            </div>
            <div className="showcase__head">
                <span>งานแนะนำสำหรับคุณ</span>
                <span className="pill pill--new">ใหม่ {sample.length}</span>
            </div>
            {(compact ? sample.slice(0, 2) : sample).map((job, i) => (
                <div key={job.title} className={`showcase__row${i === 0 ? " is-active" : ""}`}>
                    <span className="company-mark" style={{ background: job.tone, width: 40, height: 40, fontSize: 13, borderRadius: 10 }}>
                        {job.mark}
                    </span>
                    <div className="showcase__row-main">
                        <div className="showcase__title">{job.title}</div>
                        <div className="showcase__org">{job.org} · {job.time}</div>
                        <div className="showcase__tags">
                            <span className="pill">{job.cat}</span>
                            <span className="pill pill--money">{job.wage}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>

        <div className="showcase__toast showcase__toast--a">
            <span className="showcase__toast-icon showcase__toast-icon--green"><BadgeCheck /></span>
            <div>
                <div className="showcase__toast-title">ผู้จ้างยอมรับการจองแล้ว</div>
                <div className="showcase__toast-sub"><Clock3 /> เมื่อสักครู่</div>
            </div>
        </div>

        <div className="showcase__toast showcase__toast--b">
            <span className="showcase__toast-icon"><Wallet /></span>
            <div>
                <div className="showcase__toast-title">ได้รับเงิน ฿3,500</div>
                <div className="showcase__toast-sub">ผ่าน PromptPay</div>
            </div>
        </div>
    </div>
);

export default HeroShowcase;

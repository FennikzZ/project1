import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Input, Select, Segmented, Drawer } from "antd";
import {
    Search,
    Palette,
    Code2,
    PenLine,
    Languages,
    Camera,
    Clapperboard,
    Megaphone,
    LayoutGrid,
    ArrowRight,
    ShieldCheck,
    FileUser,
    Star,
    Menu,
    UserPlus,
    Send,
    Wallet,
    FilePlus2,
    Users,
    CircleCheck,
    Sparkles,
} from "lucide-react";
import Brand from "../../components/Brand";
import HeroShowcase from "../../components/HeroShowcase";
import Reveal from "../../components/Reveal";

const categories = [
    { name: "กราฟิกดีไซน์", desc: "โลโก้ เมนู แบนเนอร์", icon: <Palette /> },
    { name: "เขียนโปรแกรม", desc: "เว็บไซต์ แอป ระบบหลังบ้าน", icon: <Code2 /> },
    { name: "เขียนบทความ", desc: "SEO คอนเทนต์ แคปชัน", icon: <PenLine /> },
    { name: "แปลภาษา", desc: "เอกสาร คู่มือ ซับไตเติล", icon: <Languages /> },
    { name: "ถ่ายภาพ", desc: "สินค้า อาหาร อีเวนต์", icon: <Camera /> },
    { name: "ตัดต่อวิดีโอ", desc: "TikTok รีวิว โฆษณา", icon: <Clapperboard /> },
    { name: "การตลาดออนไลน์", desc: "ยิงแอด ดูแลเพจ", icon: <Megaphone /> },
    { name: "งานอื่นๆ", desc: "ดูทุกหมวดหมู่", icon: <LayoutGrid /> },
];

const flows = {
    freelance: [
        { icon: <UserPlus />, title: "สมัครและสร้างเรซูเม่", desc: "กรอกทีละขั้น ดูตัวอย่างได้ทันที" },
        { icon: <Search />, title: "ค้นหาและจองงาน", desc: "กรองตามหมวดหมู่และค่าจ้าง" },
        { icon: <Send />, title: "ส่งงานผ่านลิงก์", desc: "เมื่อผู้จ้างยอมรับการจอง" },
        { icon: <Wallet />, title: "รับเงิน", desc: "ผ่าน PromptPay หรือบัตรเดบิต" },
    ],
    customer: [
        { icon: <FilePlus2 />, title: "โพสต์งานฟรี", desc: "บอกรายละเอียด ค่าจ้าง ช่องทางติดต่อ" },
        { icon: <Users />, title: "ดูผู้จองและเรซูเม่", desc: "เลือกฟรีแลนซ์ที่เหมาะที่สุด" },
        { icon: <CircleCheck />, title: "ตรวจงานที่ส่งมา", desc: "เปิดไฟล์งานได้จากหน้าเดียว" },
        { icon: <Star />, title: "ชำระเงินและให้คะแนน", desc: "ปิดงานได้ในไม่กี่คลิก" },
    ],
};

const popular = ["ออกแบบโลโก้", "เว็บไซต์ React", "แปลเอกสาร", "ตัดต่อ TikTok", "ยิงแอด Facebook"];

export default function Landing() {
    const navigate = useNavigate();
    const [audience, setAudience] = useState<"freelance" | "customer">("freelance");
    const [menuOpen, setMenuOpen] = useState(false);

    const goSignup = () => navigate("/signup");
    const goLogin = () => navigate("/login");

    const navLinks = (
        <>
            <a href="#categories" onClick={() => setMenuOpen(false)}>หมวดหมู่งาน</a>
            <a href="#how" onClick={() => setMenuOpen(false)}>วิธีใช้งาน</a>
            <a href="#why" onClick={() => setMenuOpen(false)}>ทำไมต้อง Capylance</a>
        </>
    );

    return (
        <div className="landing">
            <header className="landing-nav">
                <div className="landing__container landing-nav__inner">
                    <Brand />
                    <nav className="landing-nav__links" aria-label="เมนูหลัก">{navLinks}</nav>
                    <div className="landing-nav__actions">
                        <Button type="text" onClick={goLogin} className="landing-nav__login">เข้าสู่ระบบ</Button>
                        <Button type="primary" onClick={goSignup}>สมัครฟรี</Button>
                        <Button className="landing-nav__menu" type="text" icon={<Menu />} aria-label="เปิดเมนู" onClick={() => setMenuOpen(true)} />
                    </div>
                </div>
            </header>

            <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} width={280} title={<Brand />}>
                <nav className="landing-drawer">{navLinks}</nav>
                <Button block size="large" onClick={goLogin} style={{ marginTop: 16 }}>เข้าสู่ระบบ</Button>
            </Drawer>

            <section className="landing-hero">
                <div className="hero__blob hero__blob--a" aria-hidden="true" />
                <div className="hero__blob hero__blob--c" aria-hidden="true" />
                <div className="landing__container landing-hero__grid">
                    <div className="landing-hero__copy">
                        <span className="hero__eyebrow"><Sparkles /> ตลาดงานฟรีแลนซ์สำหรับคนไทย</span>
                        <h1 className="landing-hero__title">
                            หางานฟรีแลนซ์<em>ที่ใช่</em><br />หรือจ้างคนเก่งได้ในที่เดียว
                        </h1>
                        <p className="landing-hero__lead">
                            ตั้งแต่ออกแบบ เขียนโปรแกรม จนถึงตัดต่อวิดีโอ จองงาน ส่งงาน และรับเงินได้ครบในแพลตฟอร์มเดียว
                        </p>

                        <form
                            className="hero__search landing-hero__search"
                            onSubmit={(e) => {
                                e.preventDefault();
                                goLogin();
                            }}
                        >
                            <Input size="large" prefix={<Search className="muted" />} placeholder="ตำแหน่งงาน ทักษะ หรือคำค้น" style={{ flex: 2 }} />
                            <div className="hero__search-divider" />
                            <Select
                                size="large"
                                placeholder="ทุกหมวดหมู่"
                                style={{ flex: 1, minWidth: 160 }}
                                options={categories.slice(0, 7).map((c) => ({ value: c.name, label: c.name }))}
                            />
                            <Button type="primary" size="large" htmlType="submit" icon={<Search />}>
                                ค้นหางาน
                            </Button>
                        </form>

                        <div className="landing-hero__popular">
                            <span>ค้นหายอดนิยม:</span>
                            {popular.map((p) => (
                                <button type="button" key={p} onClick={goLogin}>{p}</button>
                            ))}
                        </div>

                        <div className="landing-hero__trust">
                            <span><ShieldCheck /> สมัครฟรี ไม่มีค่าธรรมเนียม</span>
                            <span><Wallet /> รับเงินผ่าน PromptPay</span>
                        </div>
                    </div>

                    <HeroShowcase />
                </div>
            </section>

            <section id="categories" className="landing-section">
                <div className="landing__container">
                    <Reveal className="landing-section__head">
                        <span className="section-title">หมวดหมู่ยอดนิยม</span>
                        <h2>มีงานแบบไหนรออยู่บ้าง</h2>
                        <p>เลือกหมวดที่ถนัด แล้วเริ่มจองงานแรกของคุณได้ทันที</p>
                    </Reveal>
                    <div className="category-grid">
                        {categories.map((c, i) => (
                            <Reveal key={c.name} delay={i * 50}>
                                <button type="button" className="category-card" onClick={goSignup}>
                                    <span className="category-card__icon">{c.icon}</span>
                                    <span className="category-card__name">{c.name}</span>
                                    <span className="category-card__desc">{c.desc}</span>
                                    <ArrowRight className="category-card__arrow" />
                                </button>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            <section id="how" className="landing-section landing-section--tint">
                <div className="landing__container">
                    <Reveal className="landing-section__head">
                        <span className="section-title">วิธีใช้งาน</span>
                        <h2>เริ่มต้นง่ายๆ ใน 4 ขั้นตอน</h2>
                        <Segmented
                            size="large"
                            value={audience}
                            onChange={(v) => setAudience(v as "freelance" | "customer")}
                            options={[
                                { value: "freelance", label: "สำหรับฟรีแลนซ์" },
                                { value: "customer", label: "สำหรับผู้จ้างงาน" },
                            ]}
                            style={{ marginTop: 8 }}
                        />
                    </Reveal>
                    <div className="steps-grid" key={audience}>
                        {flows[audience].map((s, i) => (
                            <div className="step-card" key={s.title} style={{ animationDelay: `${i * 70}ms` }}>
                                <span className="step-card__num">{String(i + 1).padStart(2, "0")}</span>
                                <span className="category-card__icon">{s.icon}</span>
                                <h3>{s.title}</h3>
                                <p>{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="why" className="landing-section">
                <div className="landing__container why-grid">
                    <Reveal className="why-grid__intro">
                        <span className="section-title">ทำไมต้อง Capylance</span>
                        <h2>ทุกขั้นตอนของงานฟรีแลนซ์ อยู่ในที่เดียว</h2>
                        <p>ไม่ต้องคุยหลายแอป ไม่ต้องจดเองว่าใครส่งงานแล้ว ระบบติดตามสถานะให้ตั้งแต่จองจนจ่ายเงิน</p>
                        <Button type="primary" size="large" onClick={goSignup}>
                            เริ่มใช้งานฟรี <ArrowRight />
                        </Button>
                    </Reveal>
                    <div className="why-grid__list">
                        {[
                            { icon: <FileUser />, title: "เรซูเม่ในตัว", desc: "ผู้จ้างเห็นประสบการณ์และทักษะของคุณทันทีที่จองงาน" },
                            { icon: <ShieldCheck />, title: "สถานะงานชัดเจน", desc: "รอดำเนินการ ยอมรับ ส่งงาน และชำระเงิน ดูได้ตลอด" },
                            { icon: <Wallet />, title: "ชำระเงินสะดวก", desc: "สร้าง QR PromptPay ตามยอดค่าจ้างให้อัตโนมัติ" },
                            { icon: <Star />, title: "ให้คะแนนหลังจบงาน", desc: "ช่วยให้ทั้งสองฝั่งเลือกคนทำงานด้วยได้มั่นใจขึ้น" },
                        ].map((f, i) => (
                            <Reveal key={f.title} delay={i * 80} className="why-item">
                                <span className="icon-tile">{f.icon}</span>
                                <div>
                                    <h3>{f.title}</h3>
                                    <p>{f.desc}</p>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            <section className="landing-section">
                <div className="landing__container">
                    <Reveal className="cta-band">
                        <div className="hero__blob hero__blob--a" aria-hidden="true" />
                        <div style={{ position: "relative", zIndex: 1 }}>
                            <h2>พร้อมเริ่มงานแรกของคุณหรือยัง?</h2>
                            <p>สมัครฟรีในไม่ถึงนาที เลือกได้ว่าจะรับงานหรือจ้างงาน</p>
                        </div>
                        <div className="cta-band__actions">
                            <Button size="large" onClick={goSignup} className="cta-band__light">สมัครเป็นฟรีแลนซ์</Button>
                            <Button size="large" ghost onClick={goSignup}>โพสต์งานจ้าง</Button>
                        </div>
                    </Reveal>
                </div>
            </section>

            <footer className="landing-footer">
                <div className="landing__container landing-footer__grid">
                    <div>
                        <Brand />
                        <p>ตลาดงานฟรีแลนซ์ที่เชื่อมผู้จ้างกับคนทำงาน ตั้งแต่โพสต์งานจนถึงชำระเงิน</p>
                    </div>
                    <div>
                        <h4>สำหรับฟรีแลนซ์</h4>
                        <a href="#categories">หมวดหมู่งาน</a>
                        <Link to="/signup">สร้างเรซูเม่</Link>
                        <Link to="/login">เข้าสู่ระบบ</Link>
                    </div>
                    <div>
                        <h4>สำหรับผู้จ้าง</h4>
                        <Link to="/signup">โพสต์งาน</Link>
                        <a href="#how">วิธีใช้งาน</a>
                    </div>
                    <div>
                        <h4>Capylance</h4>
                        <a href="#why">ทำไมต้อง Capylance</a>
                    </div>
                </div>
                <div className="landing__container landing-footer__bottom">
                    © {new Date().getFullYear()} Capylance · โปรเจกต์วิชา Software Analysis
                </div>
            </footer>
        </div>
    );
}

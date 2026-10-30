import React, { useState, useEffect } from "react";
import { Routes, Route, NavLink, useNavigate, useLocation } from "react-router-dom";
import { Avatar, Button, Drawer, Dropdown, FloatButton, Layout, message } from "antd";
import type { MenuProps } from "antd";
import { User, BriefcaseBusiness, FilePlus2, CalendarCheck, ClipboardList, ScrollText, LogOut, Menu, ChevronDown, ArrowUp } from "lucide-react";
import { GetUserProfile } from "../../services/https/index";
import Brand from "../../components/Brand";

// Pages and components
import Dashboard from "../../pages/Customer/BookAjob/Home";
import Post from "../../pages/Customer/BookAjob/Post";
import Postwork from "../../pages/Freelance/Post";
import Editwork from "../../pages/Freelance/Post/edit";
import Creatework from "../../pages/Freelance/Post/create";
import Inpost from "../../pages/Customer/BookAjob/Inpost";
import Managebooking from "../../pages/Customer/BookAjob/managebooking";
import Sent from "../../pages/Customer/BookAjob/Sent";
import Getwork from "../../pages/Customer/BookAjob/Getwork";
import Booking from "../../pages/Customer/BookAjob/Bookingwork";
import Customer from "../../pages/Customer/Profile/index";

// Profile
import CustomerEdit from "../../pages/Customer/Profile/edit/index";
import ProfileCustomer from "../../pages/Customer/Profile/profile/index";

// Resume
import Resume from "../../pages/Freelance/Resume";
import ResumeEdit from "../../pages/Freelance/Resume/edit";
import ResumeView from "../../pages/Freelance/Resume/view";


import PaymentOptions from "../../pages/Payment/options";
import QR from "../../pages/Payment/options/QRcode";
import DebitCard from "../../pages/Payment/options/DebitCard";
import Rating from "../../pages/Rating";

const { Header, Content, Footer } = Layout;

interface NavItem {
    to: string;
    label: string;
    icon: React.ReactNode;
    roles?: string[];
}

const navItems: NavItem[] = [
    { to: "/", label: "หางาน", icon: <BriefcaseBusiness /> },
    { to: "/work", label: "โพสต์ของฉัน", icon: <FilePlus2 />, roles: ["CUSTOMER"] },
    { to: "/works", label: "ติดตามงาน", icon: <ClipboardList />, roles: ["CUSTOMER"] },
    { to: "/bookingbyF", label: "การจองของฉัน", icon: <CalendarCheck />, roles: ["FREELANCE"] },
    { to: "/resume", label: "เรซูเม่", icon: <ScrollText />, roles: ["FREELANCE"] },
];

const roleLabel: Record<string, string> = {
    CUSTOMER: "ผู้จ้างงาน",
    FREELANCE: "ฟรีแลนซ์",
};

const FullLayout: React.FC = () => {
    const [messageApi, contextHolder] = message.useMessage();
    const [profile, setProfile] = useState<any>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const Logout = () => {
        localStorage.clear();
        messageApi.success("ออกจากระบบแล้ว");
        setTimeout(() => {
            window.location.href = "/";
        }, 800);
    };

    const getUserProfile = async () => {
        try {
            const res = await GetUserProfile();
            setProfile(res);
        } catch (error) {
            messageApi.open({
                type: "error",
                content: "ไม่สามารถโหลดข้อมูลผู้ใช้ได้",
            });
        }
    };

    useEffect(() => {
        getUserProfile();
    }, []);

    useEffect(() => {
        setDrawerOpen(false);
        window.scrollTo(0, 0);
    }, [location.pathname]);

    const visibleNav = navItems.filter((item) => !item.roles || item.roles.includes(profile?.Role));
    const fullName = [profile?.FirstName, profile?.LastName].filter(Boolean).join(" ");

    const userMenu: MenuProps["items"] = [
        {
            key: "info",
            disabled: true,
            label: (
                <div style={{ padding: "4px 0", cursor: "default" }}>
                    <div style={{ fontWeight: 600, color: "#0F3D5E" }}>{fullName || "ผู้ใช้"}</div>
                    <div style={{ fontSize: 13, color: "#7A8A99" }}>{roleLabel[profile?.Role] ?? ""}</div>
                </div>
            ),
        },
        { type: "divider" },
        { key: "profile", icon: <User />, label: "โปรไฟล์ของฉัน", onClick: () => navigate("/customer") },
        { key: "logout", icon: <LogOut />, label: "ออกจากระบบ", danger: true, onClick: Logout },
    ];

    const renderLinks = () =>
        visibleNav.map((item) => (
            <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) => `app-nav__link${isActive ? " is-active" : ""}`}
            >
                {item.icon}
                <span>{item.label}</span>
            </NavLink>
        ));

    return (
        <Layout style={{ minHeight: "100vh" }}>
            {contextHolder}

            <Header className="app-header">
                <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
                    <Brand variant="light" />
                    <nav className="app-nav" aria-label="เมนูหลัก">
                        {renderLinks()}
                    </nav>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Dropdown menu={{ items: userMenu }} trigger={["click"]} placement="bottomRight">
                        <button type="button" className="app-user" aria-label="เมนูผู้ใช้">
                            <Avatar
                                size={34}
                                src={profile?.Profile || undefined}
                                icon={<User />}
                                style={{ backgroundColor: "#7BAFD4", color: "#0F3D5E" }}
                            />
                            <span className="app-user__name">
                                {profile?.FirstName || "บัญชีของฉัน"}
                                <span className="app-user__role">{roleLabel[profile?.Role] ?? ""}</span>
                            </span>
                            <ChevronDown className="app-user__name" style={{ opacity: 0.7 }} />
                        </button>
                    </Dropdown>
                    <Button
                        className="app-mobile-toggle"
                        type="text"
                        icon={<Menu />}
                        aria-label="เปิดเมนู"
                        onClick={() => setDrawerOpen(true)}
                    />
                </div>
            </Header>

            <Drawer
                title={<Brand />}
                placement="right"
                width={280}
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
            >
                <nav className="drawer-nav" aria-label="เมนูหลัก">
                    {renderLinks()}
                    <NavLink to="/customer" className={({ isActive }) => `app-nav__link${isActive ? " is-active" : ""}`}>
                        <User />
                        <span>โปรไฟล์ของฉัน</span>
                    </NavLink>
                </nav>
                <Button block danger icon={<LogOut />} onClick={Logout} style={{ marginTop: 24 }}>
                    ออกจากระบบ
                </Button>
            </Drawer>

            <Content className="app-content">
                <div key={location.pathname} className="page-enter">
                <Routes>
                    <Route path="/customer" element={<Customer />} />
                    <Route path="/customer/edit/:id" element={<CustomerEdit />} />
                    <Route path="/customer/profile/:id" element={<ProfileCustomer />} />

                    <Route path="/" element={<Dashboard />} />
                    <Route path="/post/:postId" element={<Inpost />} />
                    <Route path="/bookingbyF" element={<Booking />} />

                    <Route path="/works" element={<Post />} />
                    <Route path="/works/:id/bookings" element={<Managebooking />} />
                    <Route path="/works/:id/track" element={<Getwork />} />

                    <Route path="/submissions" element={<Getwork />} />
                    <Route path="/post/:postId/sent" element={<Sent />} />

                    <Route path="/work" element={<Postwork />} />
                    <Route path="/work/create" element={<Creatework />} />
                    <Route path="/work/edit/:id" element={<Editwork />} />

                    <Route path="/resume" element={<Resume />} />
                    <Route path="/resume/edit/:id" element={<ResumeEdit />} />
                    <Route path="/resume/view/:id" element={<ResumeView />} />

                    <Route path="/payment" element={<PaymentOptions />} />
                    <Route path="/payment/QRcodePayment" element={<QR />} />
                    <Route path="/payment/DebitCardPayment" element={<DebitCard />} />
                    <Route path="/Rating" element={<Rating />} />
                </Routes>
                </div>
            </Content>

            <FloatButton.BackTop visibilityHeight={480} icon={<ArrowUp />} tooltip="กลับขึ้นด้านบน" />

            <Footer className="app-footer">
                <div className="app-footer__inner">
                    <Brand />
                    <span>© {new Date().getFullYear()} Capylance · ตลาดงานฟรีแลนซ์สำหรับคนไทย</span>
                </div>
            </Footer>
        </Layout>
    );
};

export default FullLayout;

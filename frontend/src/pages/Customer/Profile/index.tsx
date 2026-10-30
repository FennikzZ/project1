import { useState, useEffect } from "react";
import { Col, Row, message, Button, Avatar, Skeleton, Tag } from "antd";
import { Pencil, Eye, User, Mail, Phone } from "lucide-react";
import { GetUsers } from "../../../services/https/index";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import PageHeader from "../../../components/PageHeader";

const roleLabel: Record<string, string> = {
    CUSTOMER: "ผู้จ้างงาน",
    FREELANCE: "ฟรีแลนซ์",
};

const show = (value: unknown) => (value === undefined || value === null || value === "" ? "-" : String(value));

function UserProfile() {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [messageApi, contextHolder] = message.useMessage();
    const myId = localStorage.getItem("id");

    const getUser = async () => {
        let res = await GetUsers();

        if (res?.status === 200) {
            const currentUser = res.data.find(
                (user: any) => user.ID?.toString() === myId
            );
            setUser(currentUser || null);
        } else {
            setUser(null);
            messageApi.open({
                type: "error",
                content: res?.data?.error || "ไม่สามารถโหลดโปรไฟล์ได้",
            });
        }
        setLoading(false);
    };


    useEffect(() => {
        getUser();
    }, []);

    const address = [
        user?.address,
        user?.subdistrict && `ต.${user.subdistrict}`,
        user?.district && `อ.${user.district}`,
        user?.province && `จ.${user.province}`,
        user?.postalcode,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <div className="page">
            {contextHolder}
            <PageHeader
                title="โปรไฟล์ของฉัน"
                subtitle="ข้อมูลนี้จะแสดงให้ผู้ใช้คนอื่นเห็นเมื่อดูโปรไฟล์ของคุณ"
                extra={
                    <Button
                        type="primary"
                        size="large"
                        icon={<Pencil />}
                        disabled={!user}
                        onClick={() => navigate(`/customer/edit/${user?.ID}`)}
                    >
                        แก้ไขโปรไฟล์
                    </Button>
                }
            />

            {loading ? (
                <div className="surface" style={{ padding: 28 }}>
                    <Skeleton avatar active paragraph={{ rows: 6 }} />
                </div>
            ) : (
                <Row gutter={[24, 24]} align="top">
                    <Col xs={24} lg={8}>
                        <div className="surface" style={{ padding: 28, textAlign: "center" }}>
                            <Avatar
                                size={112}
                                src={user?.Profile || undefined}
                                icon={<User />}
                                style={{ backgroundColor: "#DCEAF5", color: "#3A75A0", marginBottom: 16 }}
                            />
                            <h2 style={{ fontSize: 22, margin: "0 0 4px" }}>
                                {user?.first_name} {user?.last_name}
                            </h2>
                            {(user?.Role || user?.role) && (
                                <Tag bordered={false} className="tag-soft" style={{ marginInlineEnd: 0 }}>
                                    {roleLabel[user.Role || user.role] ?? (user.Role || user.role)}
                                </Tag>
                            )}

                            <div style={{ display: "grid", gap: 10, marginTop: 20, textAlign: "left" }}>
                                <div style={{ display: "flex", gap: 10, alignItems: "center", wordBreak: "break-all" }}>
                                    <Mail className="muted" /> {show(user?.email)}
                                </div>
                                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                                    <Phone className="muted" /> {show(user?.Contact)}
                                </div>
                            </div>

                            <Button
                                block
                                icon={<Eye />}
                                onClick={() => navigate(`/customer/profile/${user?.ID}`)}
                                style={{ marginTop: 24 }}
                            >
                                ดูโปรไฟล์แบบที่คนอื่นเห็น
                            </Button>
                        </div>
                    </Col>

                    <Col xs={24} lg={16}>
                        <div className="surface" style={{ padding: 28, marginBottom: 24 }}>
                            <p className="section-title">ข้อมูลส่วนตัว</p>
                            <div className="info-list">
                                <div className="info-row">
                                    <span className="info-row__label">ชื่อ-นามสกุล</span>
                                    <span className="info-row__value">{show(user?.first_name)} {user?.last_name}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-row__label">วันเกิด</span>
                                    <span className="info-row__value">
                                        {user?.birthday ? dayjs(user.birthday).format("D MMMM YYYY") : "-"}
                                    </span>
                                </div>
                                <div className="info-row">
                                    <span className="info-row__label">อายุ</span>
                                    <span className="info-row__value">{user?.age ? `${user.age} ปี` : "-"}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-row__label">บริษัท</span>
                                    <span className="info-row__value">{show(user?.company)}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-row__label">ประสบการณ์จ้างงาน</span>
                                    <span className="info-row__value">
                                        {user?.experience !== undefined && user?.experience !== null ? `${user.experience} ปี` : "-"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="surface" style={{ padding: 28 }}>
                            <p className="section-title">ที่อยู่</p>
                            <p style={{ margin: 0, lineHeight: 1.7 }}>{address || <span className="muted">ยังไม่ได้กรอกที่อยู่</span>}</p>
                        </div>
                    </Col>
                </Row>
            )}
        </div>
    );
}

export default UserProfile;

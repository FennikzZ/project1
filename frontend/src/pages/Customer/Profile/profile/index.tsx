import { useEffect, useState } from "react";
import { message, Avatar, Skeleton, Row, Col } from "antd";
import { GetUserById } from "../../../../services/https";
import { useNavigate, useParams } from "react-router-dom";
import { User, Mail, Phone, Building2, Award } from "lucide-react";
import PageHeader from "../../../../components/PageHeader";

function CustomerView() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [messageApi, contextHolder] = message.useMessage();
    const [userData, setUserData] = useState<any>({});
    const [loading, setLoading] = useState(true);

    const getUserById = async (id: string) => {
        try {
            let res = await GetUserById(id);
            if (res?.status === 200) {
                setUserData(res.data);
            } else {
                messageApi.open({
                    type: "error",
                    content: "ไม่พบข้อมูลผู้ใช้",
                });
                setTimeout(() => {
                    navigate("/customer");
                }, 2000);
            }
        } catch (error) {
            messageApi.open({
                type: "error",
                content: "ไม่สามารถดึงข้อมูลผู้ใช้ได้",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            getUserById(id);
        }
    }, [id]);

    const fullName = `${userData.first_name ?? ""} ${userData.last_name ?? ""}`.trim();

    const stats = [
        { icon: <Mail />, label: "อีเมล", value: userData.email },
        { icon: <Phone />, label: "เบอร์ติดต่อ", value: userData.Contact },
        { icon: <Building2 />, label: "บริษัท", value: userData.company },
        {
            icon: <Award />,
            label: "ประสบการณ์จ้างงาน",
            value: userData.experience !== undefined && userData.experience !== null ? `${userData.experience} ปี` : undefined,
        },
    ];

    return (
        <div className="page page--narrow">
            {contextHolder}
            <PageHeader back title="โปรไฟล์ผู้ใช้" />

            <div className="surface" style={{ overflow: "hidden" }}>
                {loading ? (
                    <div style={{ padding: 28 }}>
                        <Skeleton avatar active paragraph={{ rows: 4 }} />
                    </div>
                ) : (
                    <>
                        <div className="profile-banner" />
                        <div style={{ padding: "0 28px 28px", marginTop: -48 }}>
                            <Avatar
                                size={96}
                                src={userData.Profile || undefined}
                                icon={<User />}
                                style={{ backgroundColor: "#EAF2F8", color: "#3A75A0", border: "4px solid #fff" }}
                            />
                            <h2 style={{ fontSize: 24, margin: "12px 0 0" }}>{fullName || "ไม่ระบุชื่อ"}</h2>

                            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                                {stats.map((item) => (
                                    <Col xs={24} sm={12} key={item.label}>
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: 12,
                                                alignItems: "flex-start",
                                                padding: 16,
                                                borderRadius: 14,
                                                background: "#EAF2F8",
                                                height: "100%",
                                            }}
                                        >
                                            <span className="icon-tile" style={{ background: "#fff" }}>{item.icon}</span>
                                            <div style={{ minWidth: 0 }}>
                                                <div className="muted" style={{ fontSize: 13 }}>{item.label}</div>
                                                <div style={{ fontWeight: 500, wordBreak: "break-word" }}>{item.value || "-"}</div>
                                            </div>
                                        </div>
                                    </Col>
                                ))}
                            </Row>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default CustomerView;

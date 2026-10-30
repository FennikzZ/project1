import { useState, useEffect } from "react";
import { Space, Table, message, Button, Tag } from "antd";
import { Users, Inbox } from "lucide-react";
import type { ColumnsType } from "antd/es/table";
import { Link } from "react-router-dom";
import { GetPostwork, GetUserProfile } from "../../../../services/https/index";
import { PostworkInterface } from "../../../../interfaces/Postwork";
import PageHeader from "../../../../components/PageHeader";
import { splitJobInfo, formatBaht } from "../../../../utils/format";

function Postwork() {
    const [postworks, setPostworks] = useState<PostworkInterface[]>([]);
    const [userId, setUserId] = useState<number | null>(null); // เก็บ userId ของผู้ใช้ที่ล็อกอิน
    const [loading, setLoading] = useState(true);
    const [messageApi, contextHolder] = message.useMessage();

    const columns: ColumnsType<PostworkInterface> = [
        {
            title: "งาน",
            key: "work_info",
            render: (record) => (
                <div className="clamp-2" style={{ fontWeight: 600, minWidth: 220 }}>
                    {splitJobInfo(record?.Work?.info).title || "-"}
                </div>
            ),
        },
        {
            title: "หมวดหมู่",
            key: "work_category",
            render: (record) =>
                record?.Work?.category ? <Tag bordered={false} className="tag-soft">{record.Work.category}</Tag> : "-",
        },
        {
            title: "ค่าจ้าง",
            key: "work_wages",
            align: "right",
            render: (record) => <span className="money">{formatBaht(record?.Work?.wages)}</span>,
        },
        {
            title: "",
            key: "actions",
            align: "right",
            render: (record) => (
                <Space wrap style={{ justifyContent: "flex-end" }}>
                    <Link to={`/works/${record.id_work}/bookings`}>
                        <Button type="primary" icon={<Users />}>ผู้จอง</Button>
                    </Link>
                    <Link to={`/works/${record.id_work}/track`}>
                        <Button icon={<Inbox />}>งานที่ส่ง</Button>
                    </Link>
                </Space>
            ),
        },
    ];

    const fetchUserProfile = async () => {
        try {
            const profileRes = await GetUserProfile();
            setUserId(profileRes.ID); // เก็บ userId ของผู้ใช้ที่ล็อกอิน
        } catch (error) {
            messageApi.open({
                type: "error",
                content: "เกิดข้อผิดพลาดในการดึงข้อมูลโปรไฟล์ผู้ใช้",
            });
        }
    };

    const getPostworks = async () => {
        let res = await GetPostwork();
        if (res?.status === 200) {
            const allPostworks = res.data;
            if (userId) {
                const userPostworks = allPostworks.filter(
                    (postwork: PostworkInterface) => postwork.id_user === userId
                );
                setPostworks(userPostworks);
                setLoading(false);
            } else {
                setPostworks([]);
            }
        } else {
            setPostworks([]);
            setLoading(false);
            messageApi.open({
                type: "error",
                content: res?.data?.error || "ไม่สามารถโหลดรายการงานได้",
            });
        }
    };

    useEffect(() => {
        fetchUserProfile().then(() => {
            getPostworks();
        });
    }, [userId]);

    return (
        <div className="page">
            {contextHolder}

            <PageHeader
                title="ติดตามงาน"
                subtitle="ดูว่าใครจองงานของคุณ ตอบรับผู้จอง และตรวจงานที่ส่งมา"
            />

            <div className="surface" style={{ overflow: "hidden" }}>
                <Table
                    rowKey="ID"
                    loading={loading}
                    columns={columns}
                    dataSource={postworks}
                    scroll={{ x: 680 }}
                    pagination={{ pageSize: 10, hideOnSinglePage: true }}
                    locale={{ emptyText: "ยังไม่มีงานที่โพสต์" }}
                />
            </div>
        </div>
    );
}

export default Postwork;

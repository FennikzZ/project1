import { useState, useEffect } from "react";
import { Space, Table, Button, message, Popconfirm, Tag, Tooltip } from "antd";
import { Plus, Trash2, Pencil } from "lucide-react";
import type { ColumnsType } from "antd/es/table";
import { GetUserProfile, DeleteWorkById, GetPostwork } from "../../../services/https/index";
import { PostworkInterface } from "../../../interfaces/Postwork";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../../../components/PageHeader";
import { splitJobInfo, formatBaht } from "../../../utils/format";

function Work() {
    const navigate = useNavigate();
    const [work, setWorks] = useState<PostworkInterface[]>([]);
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [messageApi, contextHolder] = message.useMessage();
    const myId = localStorage.getItem("id");

    const columns: ColumnsType<PostworkInterface> = [
        {
            title: "งาน",
            key: "work_info",
            render: (record) => {
                const { title } = splitJobInfo(record?.Work?.info);
                return (
                    <div style={{ minWidth: 220 }}>
                        <div className="clamp-2" style={{ fontWeight: 600 }}>{title || "-"}</div>
                        {record?.Work?.WorkID && (
                            <div className="muted" style={{ fontSize: 13 }}>รหัส {record.Work.WorkID}</div>
                        )}
                    </div>
                );
            },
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
                <Space>
                    <Button icon={<Pencil />} onClick={() => navigate(`/work/edit/${record.ID}`)}>
                        แก้ไข
                    </Button>
                    {myId === record?.ID ? null : (
                        <Popconfirm
                            title="ลบงานนี้?"
                            description="งานที่ลบแล้วจะกู้คืนไม่ได้"
                            okText="ลบ"
                            cancelText="ยกเลิก"
                            okButtonProps={{ danger: true }}
                            onConfirm={() => deleteWorkById(record.ID)}
                        >
                            <Tooltip title="ลบ">
                                <Button danger icon={<Trash2 />} aria-label="ลบ" />
                            </Tooltip>
                        </Popconfirm>
                    )}
                </Space>
            ),
        },
    ];

    const deleteWorkById = async (id: string) => {
        let res = await DeleteWorkById(id);

        if (res?.status === 200) {
            messageApi.open({
                type: "success",
                content: "ลบงานแล้ว",
            });
            await getPostworks();
        } else {
            messageApi.open({
                type: "error",
                content: res?.data?.error || "ลบงานไม่สำเร็จ",
            });
        }
    };

    const getPostworks = async () => {
        let res = await GetPostwork();
        if (res?.status === 200) {
            setWorks(res.data);
        } else {
            setWorks([]);
            messageApi.open({
                type: "error",
                content: res?.data?.error || "ไม่สามารถโหลดรายการงานได้",
            });
        }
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
        Promise.all([getPostworks(), getUserProfile()]).finally(() => setLoading(false));
    }, []);

    // กรองข้อมูล postworks ให้แสดงเฉพาะที่ id_user ตรงกับ profile.ID
    const filteredPostworks = work.filter((postwork) => postwork.id_user === profile?.ID);

    return (
        <div className="page">
            {contextHolder}

            <PageHeader
                title="โพสต์ของฉัน"
                subtitle="สร้าง แก้ไข หรือลบงานที่คุณประกาศจ้าง"
                extra={
                    <Link to="/work/create">
                        <Button type="primary" icon={<Plus />} size="large">
                            โพสต์งานใหม่
                        </Button>
                    </Link>
                }
            />

            <div className="surface" style={{ overflow: "hidden" }}>
                <Table
                    rowKey="ID"
                    loading={loading}
                    columns={columns}
                    dataSource={filteredPostworks}
                    scroll={{ x: 640 }}
                    pagination={{ pageSize: 10, hideOnSinglePage: true }}
                    locale={{ emptyText: "ยังไม่มีงานที่โพสต์ กด \"โพสต์งานใหม่\" เพื่อเริ่มต้น" }}
                />
            </div>
        </div>
    );
}

export default Work;

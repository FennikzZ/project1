import { useState, useEffect } from "react";
import { Table, message, Button, Space } from "antd";
import { Eye, Send } from "lucide-react";
import { Link } from "react-router-dom";
import type { ColumnsType } from "antd/es/table";
import { GetAllBookings, GetUserProfile, GetWorkById } from "../../../../services/https/index"; // Import ฟังก์ชันที่สร้าง
import { BookingInterface } from "../../../../interfaces/Booking";
import { WorkInterface } from "../../../../interfaces/work"; // Interface ของงาน
import PageHeader from "../../../../components/PageHeader";
import StatusTag from "../../../../components/StatusTag";
import { splitJobInfo, formatBaht, isValidURL } from "../../../../utils/format";

function Bookingwork() {
    const [bookings, setBookings] = useState<BookingInterface[]>([]);
    const [works, setWorks] = useState<Record<number, WorkInterface>>({}); // เก็บข้อมูลงานที่เกี่ยวข้อง
    const [loading, setLoading] = useState<boolean>(true);
    const [messageApi, contextHolder] = message.useMessage();
    const [userId, setUserId] = useState<number | null>(null); // เก็บ userId ของผู้ใช้ที่ล็อกอิน

    const columns: ColumnsType<BookingInterface> = [
        {
            title: "งาน",
            key: "info",
            render: (record) => (
                <div style={{ minWidth: 200 }}>
                    <div className="clamp-2" style={{ fontWeight: 600 }}>
                        {splitJobInfo(works[record.work_id]?.info).title || "ไม่มีรายละเอียด"}
                    </div>
                    <div className="muted" style={{ fontSize: 13 }}>รหัสงาน {record.work_id}</div>
                </div>
            ),
        },
        {
            title: "ค่าจ้าง",
            key: "wages",
            align: "right",
            render: (record) => <span className="money">{formatBaht(works[record.work_id]?.wages)}</span>,
        },
        {
            title: "ติดต่อผู้จ้าง",
            key: "contact",
            render: (record) => {
                const contact = works[record.work_id]?.contact;
                if (!contact) return <span className="muted">-</span>;
                return isValidURL(contact) ? (
                    <a href={contact} target="_blank" rel="noopener noreferrer">เปิดลิงก์</a>
                ) : (
                    <span style={{ wordBreak: "break-all" }}>{contact}</span>
                );
            },
        },
        {
            title: "สถานะ",
            dataIndex: "status",
            key: "status",
            render: (status) => <StatusTag status={status} />,
        },
        {
            title: "",
            key: "post_page",
            align: "right",
            render: (record) => (
                <Space wrap style={{ justifyContent: "flex-end" }}>
                    <Link to={`/post/${record.work_id}`}>
                        <Button icon={<Eye />}>ดูงาน</Button>
                    </Link>
                    {record.status === "accepted" && (
                        <Link to={`/post/${record.work_id}/sent`}>
                            <Button type="primary" icon={<Send />}>ส่งงาน</Button>
                        </Link>
                    )}
                </Space>
            ),
        },
    ];

    // ดึงโปรไฟล์ผู้ใช้ที่ล็อกอิน
    const fetchUserProfile = async () => {
        try {
            const profileRes = await GetUserProfile();
            setUserId(profileRes.ID); // เก็บ userId ของผู้ใช้ที่ล็อกอิน
        } catch (error) {
            setLoading(false);
            messageApi.open({
                type: "error",
                content: "เกิดข้อผิดพลาดในการดึงข้อมูลโปรไฟล์ผู้ใช้",
            });
        }
    };

    // ดึงข้อมูลงานที่เกี่ยวข้อง
    const getWorkById = async (workId: number) => {
        try {
            let res = await GetWorkById(workId as any);
            if (res?.status === 200) {
                setWorks((prevWorks) => ({
                    ...prevWorks,
                    [workId]: res.data,
                }));
            }
        } catch (error) {
            console.error(`Error fetching work ${workId}:`, error);
        }
    };

    // ดึงข้อมูลการจองทั้งหมด
    const getAllBookings = async () => {
        if (!userId) return;
        setLoading(true);
        try {
            let res = await GetAllBookings();
            if (res?.status === 200) {
                const allBookings: BookingInterface[] = res.data;
                // กรองเฉพาะการจองที่ผู้ใช้เป็นคนจอง
                const userBookings = allBookings.filter((booking) => booking.booker_user_id === userId);
                setBookings(userBookings);

                // ดึงข้อมูลงานที่เกี่ยวข้อง
                const workIds = Array.from(new Set(userBookings.map((booking) => booking.work_id)));
                for (const workId of workIds) {
                    await getWorkById(workId);
                }
            } else {
                setBookings([]);
                messageApi.open({
                    type: "error",
                    content: "เกิดข้อผิดพลาดในการดึงข้อมูลการจอง",
                });
            }
        } catch (error) {
            messageApi.open({
                type: "error",
                content: "เกิดข้อผิดพลาดในการดึงข้อมูล",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // เรียก fetchUserProfile เพื่อดึงข้อมูล userId ก่อน แล้วจึงเรียก getAllBookings
        fetchUserProfile().then(() => {
            getAllBookings();
        });
    }, [userId]); // ดัก userId เพื่อดึงข้อมูลเมื่อ userId เปลี่ยน

    return (
        <div className="page">
            {contextHolder}
            <PageHeader
                title="การจองของฉัน"
                subtitle="ติดตามสถานะงานที่คุณจอง เมื่อผู้จ้างยอมรับแล้วจะส่งงานได้ทันที"
            />
            <div className="surface" style={{ overflow: "hidden" }}>
                <Table
                    rowKey="ID"
                    loading={loading}
                    columns={columns}
                    dataSource={bookings}
                    scroll={{ x: 760 }}
                    pagination={{ pageSize: 10, hideOnSinglePage: true }}
                    locale={{ emptyText: "ยังไม่ได้จองงานใด ไปที่หน้า “หางาน” เพื่อเริ่มต้น" }}
                />
            </div>
        </div>
    );
}

export default Bookingwork;

import { useState, useEffect } from "react";
import { Table, message, Button, Space, Avatar, Popconfirm } from "antd";
import { Check, X, User, RotateCcw } from "lucide-react";
import type { ColumnsType } from "antd/es/table";
import { useParams, useNavigate } from "react-router-dom";
import { GetBookingsByWorkID, GetUserById, UpdateBookingStatus } from "../../../../services/https/index";
import { BookingInterface } from "../../../../interfaces/Booking";
import { UsersInterface } from "../../../../interfaces/IUser"; // Interface ของผู้ใช้
import PageHeader from "../../../../components/PageHeader";
import StatusTag from "../../../../components/StatusTag";

function ManageBooking() {
    const { workID } = useParams<{ workID: string }>();
    const [bookings, setBookings] = useState<BookingInterface[]>([]);
    const [users, setUsers] = useState<Record<number, UsersInterface>>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [messageApi, contextHolder] = message.useMessage();
    const navigate = useNavigate(); // ใช้สำหรับ navigate ไปหน้าอื่น

    const columns: ColumnsType<BookingInterface> = [
        {
            title: "ผู้จอง",
            key: "user_name",
            render: (record) => {
                const user = users[record.booker_user_id];
                return (
                    <Space>
                        <Avatar
                            src={user?.Profile || undefined}
                            icon={<User />}
                            style={{ backgroundColor: "#DCEAF5", color: "#3A75A0" }}
                        />
                        <span style={{ fontWeight: 600 }}>
                            {user ? `${user.first_name} ${user.last_name}` : "ไม่ระบุ"}
                        </span>
                    </Space>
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
            key: "update_status",
            align: "right",
            render: (record) => (
                <Space wrap style={{ justifyContent: "flex-end" }}>
                    <Button type="link" onClick={() => handleViewProfile(record.booker_user_id)}>
                        ดูเรซูเม่
                    </Button>
                    {record.status !== "accepted" && (
                        <Button
                            type="primary"
                            icon={<Check />}
                            loading={updatingId === record.ID}
                            onClick={() => handleSubmitStatusUpdate(record.ID, "accepted")}
                        >
                            ยอมรับ
                        </Button>
                    )}
                    {record.status !== "rejected" && (
                        <Popconfirm
                            title="ปฏิเสธผู้จองคนนี้?"
                            okText="ปฏิเสธ"
                            cancelText="ยกเลิก"
                            okButtonProps={{ danger: true }}
                            onConfirm={() => handleSubmitStatusUpdate(record.ID, "rejected")}
                        >
                            <Button danger icon={<X />}>ปฏิเสธ</Button>
                        </Popconfirm>
                    )}
                    {record.status !== "pending" && (
                        <Button
                            icon={<RotateCcw />}
                            onClick={() => handleSubmitStatusUpdate(record.ID, "pending")}
                        >
                            กลับเป็นรอดำเนินการ
                        </Button>
                    )}
                </Space>
            ),
        },
    ];


    const getUserById = async (userId: number) => {
        try {
            let res = await GetUserById(userId as any);
            if (res?.status === 200) {
                setUsers((prevUsers) => ({
                    ...prevUsers,
                    [userId]: res.data,
                }));
            }
        } catch (error) {
            console.error(`Error fetching user ${userId}:`, error);
        }
    };

    const getBookings = async () => {
        if (workID) {
            setLoading(true);
            try {
                let res = await GetBookingsByWorkID(workID);
                if (res?.status === 200) {
                    const bookingsData: BookingInterface[] = res.data;
                    setBookings(bookingsData);

                    const userIds = Array.from(new Set(bookingsData.map((booking) => booking.booker_user_id)));
                    for (const userId of userIds) {
                        await getUserById(userId);
                    }
                } else {
                    setBookings([]);
                    messageApi.open({
                        type: "error",
                        content: res?.data?.error || "เกิดข้อผิดพลาดในการดึงข้อมูล",
                    });
                }
            } catch (error) {
                console.error("Error fetching bookings:", error);
                messageApi.open({
                    type: "error",
                    content: "เกิดข้อผิดพลาดในการดึงข้อมูล",
                });
            } finally {
                setLoading(false);
            }
        }
    };

    const handleSubmitStatusUpdate = async (bookingId: number, status: string) => {
        if (!bookingId || !status) {
            messageApi.open({
                type: "error",
                content: "Booking ID หรือสถานะไม่ถูกต้อง",
            });
            return;
        }

        setUpdatingId(bookingId);
        try {
            const res = await UpdateBookingStatus(bookingId, status);
            if (res?.status === 200) {
                messageApi.open({
                    type: "success",
                    content: "อัปเดตสถานะแล้ว",
                });
                getBookings(); // Refresh the bookings after update
            } else {
                messageApi.open({
                    type: "error",
                    content: res?.data?.error || "เกิดข้อผิดพลาดในการอัปเดตสถานะ",
                });
            }
        } catch (error) {
            console.error("Error updating status:", error);
            messageApi.open({
                type: "error",
                content: "เกิดข้อผิดพลาดในการอัปเดตสถานะ",
            });
        } finally {
            setUpdatingId(null);
        }
    };

    const handleViewProfile = (userId: number) => {
        navigate(`/resume/view/${userId}`); // นำทางไปที่หน้าโปรไฟล์ของผู้ใช้
    };

    useEffect(() => {
        getBookings();
    }, [workID]);

    return (
        <div className="page">
            {contextHolder}
            <PageHeader
                back
                title="ผู้จองงาน"
                subtitle={`งานรหัส ${workID} · เลือกยอมรับฟรีแลนซ์ที่เหมาะกับงาน`}
            />
            <div className="surface" style={{ overflow: "hidden" }}>
                <Table
                    rowKey="ID"
                    loading={loading}
                    columns={columns}
                    dataSource={bookings}
                    scroll={{ x: 640 }}
                    pagination={{ pageSize: 10, hideOnSinglePage: true }}
                    locale={{ emptyText: "ยังไม่มีผู้จองงานนี้" }}
                />
            </div>
        </div>
    );
}

export default ManageBooking;

import { useState, useEffect } from "react";
import { Table, message, Button, Space, Avatar, Tooltip } from "antd";
import { Link as LinkIcon, User, Wallet } from "lucide-react";
import type { ColumnsType } from "antd/es/table";
import { useParams, useNavigate } from "react-router-dom";
import { GetSubmissionsByWorkID, GetUserById, GetWorkById, GetWagesByWorkID } from "../../../../services/https/index";
import { SubmissionInterface } from "../../../../interfaces/submission";
import { UsersInterface } from "../../../../interfaces/IUser";
import { WorkInterface } from "../../../../interfaces/work";
import PageHeader from "../../../../components/PageHeader";
import { splitJobInfo } from "../../../../utils/format";

function ManageSubmissions() {
    const { workID } = useParams<{ workID: string }>();
    const [submissions, setSubmissions] = useState<SubmissionInterface[]>([]);
    const [users, setUsers] = useState<Record<number, UsersInterface>>({});
    const [works, setWorks] = useState<Record<number, WorkInterface>>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [messageApi, contextHolder] = message.useMessage();
    const navigate = useNavigate();

    const columns: ColumnsType<SubmissionInterface> = [
        {
            title: "ผู้ส่งงาน",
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
            title: "งาน",
            key: "work_info",
            render: (record) => (
                <span className="clamp-2" style={{ minWidth: 180 }}>
                    {works[record.work_id] ? splitJobInfo(works[record.work_id].info).title : "ไม่ระบุ"}
                </span>
            ),
        },
        {
            title: "ไฟล์งาน",
            key: "file_link_action",
            render: (record) =>
                record.file_link ? (
                    <Tooltip title={record.file_link}>
                        <Button
                            icon={<LinkIcon />}
                            href={record.file_link}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            เปิดไฟล์งาน
                        </Button>
                    </Tooltip>
                ) : (
                    <span className="muted">ไม่มีไฟล์</span>
                ),
        },
        {
            title: "",
            key: "payment_action",
            align: "right",
            render: (record) => (
                <Button
                    type="primary"
                    icon={<Wallet />}
                    onClick={() => handlePayment(record)}
                    disabled={!record.file_link} // Disable if there's no file link
                >
                    ชำระเงิน
                </Button>
            ),
        },
    ];
    const handlePayment = async (record: SubmissionInterface) => {
        const { work_id, booker_user_id, poster_user_id } = record;

        try {
            // เรียกใช้ GetWagesByWorkID เพื่อดึงค่าจ้าง
            const wages = await GetWagesByWorkID(work_id);

            if (wages !== null) {
                navigate('/payment', {
                    state: {
                        workId: work_id,
                        bookerUserId: booker_user_id,
                        posterUserId: poster_user_id,
                        wages: wages, // ส่ง wages ไปด้วย
                    },
                });
            } else {
                throw new Error("ไม่สามารถดึงค่าจ้างได้");
            }
        } catch (error) {
            console.error("Error fetching wages:", error);
            messageApi.open({
                type: "error",
                content: "เกิดข้อผิดพลาดในการดึงค่าจ้าง",
            });
        }
    };

    const getUserById = async (userId: number) => {
        try {
            let res = await GetUserById(userId as any);
            if (res?.status === 200) {
                setUsers(prevUsers => ({
                    ...prevUsers,
                    [userId]: res.data
                }));
            }
        } catch (error) {
            console.error(`Error fetching user ${userId}:`, error);
        }
    };

    const getWorkById = async (workId: number) => {
        try {
            let res = await GetWorkById(workId as any);
            if (res?.status === 200) {
                setWorks(prevWorks => ({
                    ...prevWorks,
                    [workId]: res.data
                }));
            }
        } catch (error) {
            console.error(`Error fetching work ${workId}:`, error);
        }
    };

    const getSubmissions = async () => {
        if (workID) {
            setLoading(true);
            try {
                let res = await GetSubmissionsByWorkID(workID);
                if (res?.status === 200) {
                    const submissionsData: SubmissionInterface[] = res.data;
                    setSubmissions(submissionsData);

                    // ดึงข้อมูลผู้ใช้ทั้งหมดที่เกี่ยวข้อง
                    const userIds = Array.from(new Set(submissionsData.map((submission) => submission.booker_user_id)));
                    for (const userId of userIds) {
                        await getUserById(userId);
                    }

                    // ดึงข้อมูลงานทั้งหมดที่เกี่ยวข้อง
                    const workIds = Array.from(new Set(submissionsData.map((submission) => submission.work_id)));
                    for (const workId of workIds) {
                        await getWorkById(workId);
                    }
                } else {
                    setSubmissions([]);
                    messageApi.open({
                        type: "error",
                        content: res?.data?.error || "เกิดข้อผิดพลาดในการดึงข้อมูล",
                    });
                }
            } catch (error) {
                console.error("Error fetching submissions:", error);
                messageApi.open({
                    type: "error",
                    content: "เกิดข้อผิดพลาดในการดึงข้อมูล",
                });
            } finally {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        getSubmissions();
    }, [workID]);

    return (
        <div className="page">
            {contextHolder}
            <PageHeader
                back
                title="งานที่ส่งมา"
                subtitle={`งานรหัส ${workID} · ตรวจงานแล้วชำระเงินให้ฟรีแลนซ์`}
            />
            <div className="surface" style={{ overflow: "hidden" }}>
                <Table
                    rowKey="id"
                    loading={loading}
                    columns={columns}
                    dataSource={submissions}
                    scroll={{ x: 720 }}
                    pagination={{ pageSize: 10, hideOnSinglePage: true }}
                    locale={{ emptyText: "ยังไม่มีการส่งงาน" }}
                />
            </div>
        </div>
    );
}

export default ManageSubmissions;

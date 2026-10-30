import { useState, useEffect } from "react";
import { Button, message, Progress, Skeleton, Empty } from "antd";
import { Pencil, Printer, Link as LinkIcon, Lightbulb } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { GetResume, GetUsers } from "../../../services/https/index";
import PageHeader from "../../../components/PageHeader";
import ResumeDocument, { ResumeData, resumeCompleteness } from "../../../components/ResumeDocument";

const ResumeMain = () => {
    const [resume, setResume] = useState<ResumeData | null>(null);
    const [loading, setLoading] = useState(true);
    const [messageApi, contextHolder] = message.useMessage();
    const navigate = useNavigate();
    const myId = localStorage.getItem("id") || "";

    const getResumeData = async () => {
        try {
            const usersRes = await GetUsers();
            if (usersRes?.status === 200) {
                const user = usersRes.data.find((u: { ID: string; resume_id: string }) => u.ID!.toString() === myId);
                if (user && user.resume_id) {
                    const resumeRes = await GetResume();
                    if (resumeRes?.status === 200) {
                        const userResume = resumeRes.data.find((r: ResumeData) => r.ID === user.resume_id);
                        if (userResume) {
                            setResume(userResume);
                        }
                    }
                }
            }
        } catch (error) {
            messageApi.open({
                type: "error",
                content: "เกิดข้อผิดพลาดที่ไม่คาดคิด",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getResumeData();
    }, []);

    const copyLink = () => {
        if (!resume) return;
        const url = `${window.location.origin}/resume/view/${resume.ID}`;
        navigator.clipboard?.writeText(url).then(
            () => messageApi.success("คัดลอกลิงก์เรซูเม่แล้ว"),
            () => messageApi.info(url)
        );
    };

    const completeness = resume ? resumeCompleteness(resume) : 0;

    return (
        <div className="page">
            {contextHolder}
            <PageHeader title="เรซูเม่ของฉัน" subtitle="ผู้จ้างจะเห็นหน้านี้เมื่อคุณจองงาน ทำให้ครบเพื่อเพิ่มโอกาสได้งาน" />

            {loading ? (
                <div className="surface" style={{ padding: 28 }}>
                    <Skeleton avatar active paragraph={{ rows: 8 }} />
                </div>
            ) : !resume ? (
                <div className="surface empty-state">
                    <Empty description="ยังไม่มีเรซูเม่ในบัญชีนี้" />
                </div>
            ) : (
                <>
                    <div className="surface cv-meter no-print">
                        <Progress
                            type="circle"
                            percent={completeness}
                            size={64}
                            strokeColor={{ "0%": "#7BAFD4", "100%": "#0F3D5E" }}
                            format={(p) => <span style={{ fontWeight: 700, color: "#0F3D5E", fontSize: 16 }}>{p}%</span>}
                        />
                        <div className="cv-meter__text">
                            <div className="cv-meter__title">
                                {completeness >= 100 ? "เรซูเม่ของคุณครบถ้วนแล้ว" : "เรซูเม่ยังไม่ครบ"}
                            </div>
                            <div className="muted" style={{ fontSize: 14 }}>
                                <Lightbulb />{" "}
                                {completeness >= 100
                                    ? "พร้อมให้ผู้จ้างดูแล้ว ลองแชร์ลิงก์ไปยังช่องทางอื่นด้วย"
                                    : "ใส่รูปโปรไฟล์ ประสบการณ์ และทักษะให้ครบ ผู้จ้างจะตัดสินใจง่ายขึ้น"}
                            </div>
                        </div>
                        <Button type="primary" size="large" icon={<Pencil />} onClick={() => navigate(`/resume/edit/${resume.ID}`)}>
                            {completeness >= 100 ? "แก้ไข" : "ทำให้ครบ"}
                        </Button>
                    </div>

                    <ResumeDocument
                        resume={resume}
                        actions={
                            <>
                                <Button icon={<LinkIcon />} onClick={copyLink}>แชร์ลิงก์</Button>
                                <Button icon={<Printer />} onClick={() => window.print()}>พิมพ์ / PDF</Button>
                            </>
                        }
                    />
                </>
            )}
        </div>
    );
};

export default ResumeMain;

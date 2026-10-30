import { useEffect, useState } from "react";
import { Button, Skeleton, Result } from "antd";
import { Printer } from "lucide-react";
import { useParams } from "react-router-dom";
import { GetResumeById } from "../../../../services/https/index";
import PageHeader from "../../../../components/PageHeader";
import ResumeDocument, { ResumeData } from "../../../../components/ResumeDocument";

const ViewResume = () => {
    const { id } = useParams<{ id: string }>();
    const [resume, setResume] = useState<ResumeData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) {
            setError("ไม่พบ ID ของเรซูเม่");
            setLoading(false);
            return;
        }

        const fetchResume = async () => {
            try {
                const res = await GetResumeById(id);
                if (res?.status === 200) {
                    setResume(res.data);
                } else {
                    setError(res?.data?.error || "ไม่สามารถโหลดเรซูเม่ได้");
                }
            } catch (error) {
                setError("เกิดข้อผิดพลาดในการดึงข้อมูล");
            } finally {
                setLoading(false);
            }
        };

        fetchResume();
    }, [id]);

    return (
        <div className="page">
            <PageHeader back title="เรซูเม่ฟรีแลนซ์" />

            {loading ? (
                <div className="surface" style={{ padding: 28 }}>
                    <Skeleton avatar active paragraph={{ rows: 8 }} />
                </div>
            ) : error || !resume ? (
                <div className="surface">
                    <Result status="warning" title="ไม่พบเรซูเม่" subTitle={error || "ผู้ใช้นี้ยังไม่มีเรซูเม่"} />
                </div>
            ) : (
                <ResumeDocument
                    resume={resume}
                    actions={<Button icon={<Printer />} onClick={() => window.print()}>พิมพ์ / PDF</Button>}
                />
            )}
        </div>
    );
};

export default ViewResume;

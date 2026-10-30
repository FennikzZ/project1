import React, { useEffect, useState } from "react";
import { Avatar, Button, Divider, Result, Skeleton, Steps, Tag, Tooltip, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import {
    Building2,
    CircleCheck,
    Clock3,
    Link as LinkIcon,
    Phone,
    Share2,
    Wallet,
    LayoutGrid,
    ExternalLink,
    User,
} from "lucide-react";
import axios from "axios";
import dayjs from "dayjs";
import { GetPostworkById, GetUserProfile } from "../services/https/index";
import { splitJobInfo, formatBaht, isValidURL, initials } from "../utils/format";

interface JobDetailProps {
    postId: string;
    // Embedded = shown in the job board's right-hand panel rather than as its own page.
    embedded?: boolean;
}

const JobDetail: React.FC<JobDetailProps> = ({ postId, embedded }) => {
    const navigate = useNavigate();
    const [postwork, setPostwork] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [profile, setProfile] = useState<any>(null);
    const [messageApi, contextHolder] = message.useMessage();

    useEffect(() => {
        GetUserProfile().then(setProfile).catch(() => undefined);
    }, []);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        GetPostworkById(postId)
            .then((res) => {
                if (cancelled) return;
                setPostwork(res?.status === 200 ? res.data : null);
            })
            .catch(() => !cancelled && setPostwork(null))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
    }, [postId]);

    const handleBookJob = async () => {
        const bookingPayload = {
            work_id: postwork?.Work?.ID,
            poster_user_id: postwork?.User?.ID,
            booker_user_id: profile?.ID,
            status: "pending",
        };

        setBooking(true);
        try {
            const res = await axios.post(`http://localhost:8000/postwork/${postId}/bookings`, bookingPayload);
            if (res.status === 200) {
                if (res.data.redirect) {
                    messageApi.success("ผู้จ้างยอมรับการจองแล้ว ไปที่หน้าส่งงาน");
                    navigate(`/post/${postId}/sent`);
                } else {
                    messageApi.success("จองงานแล้ว รอผู้จ้างตอบรับ");
                }
            }
        } catch (error) {
            if (
                axios.isAxiosError(error) &&
                error.response?.status === 400 &&
                error.response.data.error === "This user has already booked this job"
            ) {
                messageApi.warning("คุณจองงานนี้ไปแล้ว");
            } else if (axios.isAxiosError(error)) {
                messageApi.error("ไม่สามารถจองงานของตัวเองได้");
            } else {
                messageApi.error("เกิดข้อผิดพลาดระหว่างจองงาน");
            }
        } finally {
            setBooking(false);
        }
    };

    const copyLink = () => {
        const url = `${window.location.origin}/post/${postId}`;
        navigator.clipboard?.writeText(url).then(
            () => messageApi.success("คัดลอกลิงก์งานแล้ว"),
            () => messageApi.info(url)
        );
    };

    if (loading) {
        return (
            <div className="job-detail">
                <Skeleton avatar active paragraph={{ rows: 10 }} />
            </div>
        );
    }

    if (!postwork) {
        return (
            <div className="job-detail">
                <Result
                    status="404"
                    title="ไม่พบงานนี้"
                    subTitle="งานอาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง"
                    extra={!embedded && <Button type="primary" onClick={() => navigate("/")}>กลับไปหน้ารวมงาน</Button>}
                />
            </div>
        );
    }

    const { title, body } = splitJobInfo(postwork?.Work?.info);
    const contact: string | undefined = postwork?.Work?.contact;
    const poster = postwork?.User ?? {};
    const posterName = `${poster.first_name ?? ""} ${poster.last_name ?? ""}`.trim() || "ไม่ระบุชื่อ";
    const isFreelancer = profile?.Role === "FREELANCE";

    return (
        <div className="job-detail" key={postId}>
            {contextHolder}

            <div className="job-detail__head">
                <div className="company-mark company-mark--lg">
                    {poster.Profile ? <img src={poster.Profile} alt="" /> : initials(poster.first_name, poster.last_name)}
                </div>
                <div style={{ minWidth: 0 }}>
                    <div className="job-detail__company">
                        {poster.company || posterName}
                    </div>
                    <h2 className="job-detail__title">{title || "รายละเอียดงาน"}</h2>
                    <div className="job-detail__sub">
                        <span>{posterName}</span>
                        {postwork.CreatedAt && (
                            <>
                                <span aria-hidden="true">·</span>
                                <span><Clock3 /> โพสต์เมื่อ {dayjs(postwork.CreatedAt).fromNow()}</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="job-detail__facts">
                <div className="fact">
                    <span className="icon-tile"><Wallet /></span>
                    <div>
                        <div className="fact__label">ค่าจ้าง</div>
                        <div className="fact__value money">{formatBaht(postwork?.Work?.wages)}</div>
                    </div>
                </div>
                <div className="fact">
                    <span className="icon-tile"><LayoutGrid /></span>
                    <div>
                        <div className="fact__label">หมวดหมู่</div>
                        <div className="fact__value">{postwork?.Work?.category || "-"}</div>
                    </div>
                </div>
                <div className="fact">
                    <span className="icon-tile icon-tile--cream">{isValidURL(contact) ? <LinkIcon /> : <Phone />}</span>
                    <div style={{ minWidth: 0 }}>
                        <div className="fact__label">ติดต่อ</div>
                        <div className="fact__value" style={{ wordBreak: "break-all" }}>
                            {isValidURL(contact) ? (
                                <a href={contact} target="_blank" rel="noopener noreferrer">
                                    เปิดลิงก์ <ExternalLink />
                                </a>
                            ) : (
                                contact || "-"
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="job-detail__actions">
                {isFreelancer && (
                    <Button type="primary" size="large" icon={<CircleCheck />} loading={booking} onClick={handleBookJob}>
                        จองงานนี้
                    </Button>
                )}
                <Tooltip title="คัดลอกลิงก์">
                    <Button size="large" icon={<Share2 />} onClick={copyLink}>
                        แชร์
                    </Button>
                </Tooltip>
                {embedded && (
                    <Button size="large" type="text" onClick={() => navigate(`/post/${postId}`)}>
                        เปิดเต็มหน้า <ExternalLink />
                    </Button>
                )}
            </div>

            <Divider />

            <p className="section-title">รายละเอียดงาน</p>
            <div className="prewrap job-detail__body">{body || title || "ไม่มีรายละเอียดเพิ่มเติม"}</div>

            <Divider />

            <p className="section-title">ขั้นตอนการรับงาน</p>
            <Steps
                direction="vertical"
                size="small"
                current={-1}
                items={[
                    { title: "จองงาน", description: "กดจองแล้วรอผู้จ้างดูเรซูเม่ของคุณ" },
                    { title: "ผู้จ้างยอมรับ", description: "สถานะจะขึ้นในหน้า “การจองของฉัน”" },
                    { title: "ส่งงาน", description: "แนบลิงก์ไฟล์งานให้ผู้จ้างตรวจ" },
                    { title: "รับเงิน", description: "ผู้จ้างชำระผ่าน PromptPay หรือบัตร" },
                ]}
            />

            <Divider />

            <p className="section-title">เกี่ยวกับผู้จ้าง</p>
            <div className="about-employer">
                <Avatar
                    size={52}
                    src={poster.Profile || undefined}
                    icon={<User />}
                    style={{ backgroundColor: "#DCEAF5", color: "#3A75A0", flexShrink: 0 }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 600, color: "#0F3D5E" }}>{posterName}</div>
                    <div className="muted" style={{ fontSize: 14 }}>
                        {poster.company ? <><Building2 /> {poster.company}</> : "ผู้จ้างงาน"}
                        {poster.experience ? ` · จ้างงานมา ${poster.experience} ปี` : ""}
                    </div>
                </div>
                <Link to={`/customer/profile/${poster.ID}`} state={{ info: postwork.Work?.info || "" }}>
                    <Button>ดูโปรไฟล์</Button>
                </Link>
            </div>

            {!isFreelancer && profile && (
                <Tag bordered={false} className="tag-soft" style={{ marginTop: 20 }}>
                    บัญชีผู้จ้างดูรายละเอียดได้ แต่จองงานได้เฉพาะบัญชีฟรีแลนซ์
                </Tag>
            )}
        </div>
    );
};

export default JobDetail;

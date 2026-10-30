import React, { useState, useEffect } from 'react';
import { Button, message, Input, Row, Col, Skeleton, Form, Alert } from 'antd';
import { Link as LinkIcon, Send } from "lucide-react";
import { useNavigate, useParams } from 'react-router-dom';
import { GetPostworkById, GetUserProfile } from '../../../../services/https/index';
import axios from 'axios';
import PageHeader from "../../../../components/PageHeader";
import { splitJobInfo, formatBaht, isValidURL } from "../../../../utils/format";

const Sent: React.FC = () => {
    const navigate = useNavigate();
    const { postId } = useParams<{ postId: string }>();
    const [postwork, setPostwork] = useState<any>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [fileLink, setFileLink] = useState<string>('');
    const [bookerUserId, setBookerUserId] = useState<string | null>(null);

    const fetchUserProfile = async () => {
        try {
            const profileRes = await GetUserProfile();
            setBookerUserId(profileRes.ID || "No ID");
        } catch (error) {
            messageApi.open({
                type: "error",
                content: "ไม่สามารถโหลดข้อมูลผู้ใช้ได้",
            });
        }
    };

    useEffect(() => {
        fetchUserProfile();

        const fetchPostwork = async () => {
            try {
                const res = await GetPostworkById(postId!); // ใช้ ! เพื่อลบความไม่แน่นอน
                if (res?.status === 200) {
                    setPostwork(res.data);
                } else {
                    messageApi.open({
                        type: "error",
                        content: "ไม่สามารถโหลดรายละเอียดงานได้",
                    });
                }
            } catch (error) {
                messageApi.open({
                    type: "error",
                    content: "ไม่สามารถโหลดรายละเอียดงานได้",
                });
            } finally {
                setLoading(false);
            }
        };

        fetchPostwork();
    }, [postId, messageApi]);


    const handleAccept = async () => {
        if (bookerUserId && fileLink) {
            setSubmitting(true);
            try {
                const submissionPayload = {
                    work_id: postwork?.Work?.ID,
                    poster_user_id: postwork?.User?.ID,
                    booker_user_id: bookerUserId,
                    file_link: fileLink,
                };

                const res = await axios.post(`http://localhost:8000/postwork/${postId}/sent`, submissionPayload);

                if (res.status === 200) {
                    messageApi.success("ส่งงานสำเร็จ");
                    navigate(`/post/${postId}`);
                } else {
                    messageApi.error("ส่งงานไม่สำเร็จ");
                }
            } catch (error) {
                messageApi.error("เกิดข้อผิดพลาดระหว่างส่งงาน");
            } finally {
                setSubmitting(false);
            }
        } else {
            messageApi.error("กรุณาใส่ลิงก์ไฟล์งาน");
        }
    };

    if (loading) {
        return (
            <div className="page">
                <div className="surface" style={{ padding: 28 }}>
                    <Skeleton active paragraph={{ rows: 6 }} />
                </div>
            </div>
        );
    }

    const { title, body } = splitJobInfo(postwork?.Work?.info);
    const contact: string | undefined = postwork?.Work?.contact;

    return (
        <div className="page">
            {contextHolder}
            <PageHeader back title="ส่งงาน" subtitle={title || undefined} />

            <Row gutter={[24, 24]} align="top">
                <Col xs={24} lg={14}>
                    <div className="surface" style={{ padding: 28 }}>
                        <p className="section-title">รายละเอียดงาน</p>
                        <div className="prewrap" style={{ lineHeight: 1.8 }}>
                            {body || title || "ไม่มีรายละเอียดงาน"}
                        </div>

                        <div style={{ display: "flex", gap: 32, flexWrap: "wrap", marginTop: 24 }}>
                            <div>
                                <p className="section-title" style={{ marginBottom: 4 }}>ค่าจ้าง</p>
                                <div className="money" style={{ fontSize: 20 }}>{formatBaht(postwork?.Work?.wages)}</div>
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <p className="section-title" style={{ marginBottom: 4 }}>ติดต่อผู้จ้าง</p>
                                {isValidURL(contact) ? (
                                    <a href={contact} target="_blank" rel="noopener noreferrer">เปิดลิงก์ติดต่อ</a>
                                ) : (
                                    <span style={{ wordBreak: "break-all" }}>{contact || "ไม่มีข้อมูลติดต่อ"}</span>
                                )}
                            </div>
                        </div>
                    </div>
                </Col>

                <Col xs={24} lg={10}>
                    <div className="surface" style={{ padding: 28 }}>
                        <h2 style={{ fontSize: 18, margin: "0 0 4px" }}>ลิงก์ไฟล์งาน</h2>
                        <p className="muted" style={{ marginTop: 0 }}>
                            อัปโหลดไฟล์ไว้ที่ Google Drive, Dropbox หรือที่อื่น แล้ววางลิงก์ที่เปิดให้ผู้จ้างเข้าดูได้
                        </p>
                        <Form layout="vertical" onFinish={handleAccept}>
                            <Form.Item style={{ marginBottom: 16 }}>
                                <Input
                                    size="large"
                                    prefix={<LinkIcon className="muted" />}
                                    placeholder="https://drive.google.com/..."
                                    value={fileLink}
                                    onChange={(e) => setFileLink(e.target.value)}
                                />
                            </Form.Item>
                            {fileLink && !isValidURL(fileLink) && (
                                <Alert type="warning" showIcon message="ลิงก์ควรขึ้นต้นด้วย https://" style={{ marginBottom: 16 }} />
                            )}
                            <Button
                                type="primary"
                                size="large"
                                htmlType="submit"
                                block
                                icon={<Send />}
                                loading={submitting}
                                disabled={!fileLink}
                            >
                                ส่งงาน
                            </Button>
                        </Form>
                    </div>
                </Col>
            </Row>
        </div>
    );
};

export default Sent;

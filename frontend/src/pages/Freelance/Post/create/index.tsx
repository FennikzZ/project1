import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Row, Col, Input, Button, Form, message, InputNumber, Space } from "antd";
import { GetWorkById, UpdateWorkById, CreateWork } from "../../../../services/https/index";
import PageHeader from "../../../../components/PageHeader";

export default function PostEdit() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [form] = Form.useForm();
    const [messageApi, contextHolder] = message.useMessage();
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (id) {
            getWorkById(id);
        }
    }, [id]);

    const getWorkById = async (id: string) => {
        try {
            let res = await GetWorkById(id);
            if (res?.status === 200) {
                form.setFieldsValue({
                    Info: res.data.Info,
                    Wages: res.data.Wages,
                    Category: res.data.Category,
                    Contact: res.data.Contact,
                });
            } else {
                messageApi.open({
                    type: "error",
                    content: "ไม่พบข้อมูลงาน",
                });
                setTimeout(() => {
                    navigate("/work");
                }, 2000);
            }
        } catch (error) {
            messageApi.open({
                type: "error",
                content: "ไม่สามารถโหลดข้อมูลงานได้",
            });
        }
    };

    const generateRandomWorkID = () => {
        const letters = Math.random().toString(36).substring(2, 4).toUpperCase();
        const digits = Math.floor(100 + Math.random() * 900);
        return `${letters}${digits}`;
    };

    const validateContact = (_rule: any, value: string) => {
        const urlPattern = /^https?:\/\//;
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phonePattern = /^0\d{9}$/;

        if (!value) {
            return Promise.reject(new Error("กรุณากรอกข้อมูลติดต่อ"));
        }

        if (urlPattern.test(value)) return Promise.resolve();
        if (emailPattern.test(value) && value.includes("@gmail.com")) return Promise.resolve();
        if (phonePattern.test(value)) return Promise.resolve();

        return Promise.reject(new Error("กรุณากรอก URL, อีเมล (@gmail.com) หรือเบอร์โทร 10 หลัก"));
    };

    const onFinish = async (values: any) => {
        let payload = { ...values, WorkID: id ? undefined : generateRandomWorkID() };

        setSubmitting(true);
        let res;
        try {
            res = id ? await UpdateWorkById(id, payload) : await CreateWork(payload);

            if (res?.status === 200 || res?.status === 201) {
                messageApi.open({
                    type: "success",
                    content: id ? "บันทึกการแก้ไขแล้ว" : "โพสต์งานสำเร็จ",
                });
                setTimeout(() => {
                    navigate("/work");
                }, 1200);
            } else {
                setSubmitting(false);
                messageApi.open({
                    type: "error",
                    content: res?.data?.error || "เกิดข้อผิดพลาด",
                });
            }
        } catch (error) {
            setSubmitting(false);
            messageApi.open({
                type: "error",
                content: "ไม่สามารถบันทึกข้อมูลได้",
            });
        }
    };

    return (
        <div className="page page--narrow">
            {contextHolder}
            <PageHeader
                back
                title={id ? "แก้ไขงาน" : "โพสต์งานใหม่"}
                subtitle="รายละเอียดที่ชัดเจนช่วยให้ได้ฟรีแลนซ์ที่ตรงกับงานเร็วขึ้น"
            />

            <div className="surface" style={{ padding: 28 }}>
                <Form form={form} layout="vertical" onFinish={onFinish} requiredMark="optional">
                    <Form.Item
                        label="รายละเอียดงาน"
                        name="Info"
                        extra="บรรทัดแรกจะแสดงเป็นหัวข้องาน เช่น “ออกแบบโลโก้ร้านกาแฟ”"
                        rules={[{ required: true, message: "กรุณากรอกรายละเอียดงาน" }]}
                    >
                        <Input.TextArea
                            placeholder={"ออกแบบโลโก้ร้านกาแฟ\nต้องการโลโก้แบบมินิมอล 3 แบบให้เลือก ส่งไฟล์ AI และ PNG"}
                            autoSize={{ minRows: 6, maxRows: 14 }}
                            showCount
                            maxLength={2000}
                        />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item label="ค่าจ้าง" name="Wages" rules={[{ required: true, message: "กรุณากรอกค่าจ้าง" }]}>
                                <InputNumber
                                    min={0}
                                    max={10000000}
                                    placeholder="0"
                                    addonAfter="บาท"
                                    style={{ width: "100%" }}
                                    formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                    parser={(v) => Number((v ?? "").replace(/,/g, "")) as any}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item label="หมวดหมู่" name="Category" rules={[{ required: true, message: "กรุณากรอกหมวดหมู่" }]}>
                                <Input placeholder="เช่น กราฟิก, เขียนโปรแกรม, แปลภาษา" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        label="ช่องทางติดต่อ"
                        name="Contact"
                        required
                        extra="ลิงก์ (https://...), อีเมล @gmail.com หรือเบอร์โทร 10 หลัก"
                        rules={[{ validator: validateContact }]}
                    >
                        <Input placeholder="0812345678" />
                    </Form.Item>

                    <Space style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                        <Button size="large" onClick={() => navigate("/work")}>
                            ยกเลิก
                        </Button>
                        <Button type="primary" htmlType="submit" size="large" loading={submitting}>
                            {id ? "บันทึกการแก้ไข" : "โพสต์งาน"}
                        </Button>
                    </Space>
                </Form>
            </div>
        </div>
    );
}

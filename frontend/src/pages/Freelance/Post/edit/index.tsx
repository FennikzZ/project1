import { useEffect, useState } from "react";
import { Space, Button, Col, Row, Form, Input, message, InputNumber, Skeleton } from "antd";
import { WorkInterface } from "../../../../interfaces/work";
import { GetWorkById, UpdateWorkById } from "../../../../services/https/index";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../../../components/PageHeader";

function WorkEdit() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [messageApi, contextHolder] = message.useMessage();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const getWorkById = async (id: string) => {
        let res = await GetWorkById(id);

        if (res?.status === 200) {
            form.setFieldsValue({
                work_id: res.data.work_id,
                info: res.data.info,
                wages: res.data.wages,
                contact: res.data.contact,
                category: res.data.category,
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
        setLoading(false);
    };

    const onFinish = async (values: WorkInterface) => {
        setSubmitting(true);
        const res = await UpdateWorkById(id!, values);

        if (res?.status === 200) {
            messageApi.open({
                type: "success",
                content: "บันทึกการแก้ไขแล้ว",
            });
            setTimeout(() => {
                navigate("/work");
            }, 1200);
        } else {
            setSubmitting(false);
            messageApi.open({
                type: "error",
                content: res?.data?.error || "บันทึกไม่สำเร็จ",
            });
        }
    };

    useEffect(() => {
        if (id) {
            getWorkById(id);
        }
    }, [id]);

    return (
        <div className="page page--narrow">
            {contextHolder}
            <PageHeader back title="แก้ไขงาน" subtitle="อัปเดตรายละเอียด ค่าจ้าง หรือช่องทางติดต่อ" />

            <div className="surface" style={{ padding: 28 }}>
                {loading && <Skeleton active paragraph={{ rows: 6 }} />}
                <Form
                    name="work-edit"
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                    autoComplete="off"
                    requiredMark="optional"
                    style={{ display: loading ? "none" : undefined }}
                >
                    <Form.Item
                        label="รายละเอียดงาน"
                        name="info"
                        extra="บรรทัดแรกจะแสดงเป็นหัวข้องาน"
                        rules={[{ required: true, message: "กรุณากรอกรายละเอียดงาน" }]}
                    >
                        <Input.TextArea
                            autoSize={{ minRows: 6, maxRows: 14 }}
                            placeholder="กรุณากรอกรายละเอียดงาน"
                            showCount
                            maxLength={2000}
                        />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="ค่าจ้าง"
                                name="wages"
                                rules={[{ required: true, message: "กรุณากรอกค่าจ้าง" }]}
                            >
                                <InputNumber
                                    min={0}
                                    max={10000000}
                                    addonAfter="บาท"
                                    style={{ width: "100%" }}
                                    placeholder="0"
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="หมวดหมู่"
                                name="category"
                                rules={[{ required: true, message: "กรุณากรอกหมวดหมู่" }]}
                            >
                                <Input placeholder="เช่น กราฟิก, เขียนโปรแกรม" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        label="ช่องทางติดต่อ"
                        name="contact"
                        rules={[{ required: true, message: "กรุณากรอกข้อมูลการติดต่อ" }]}
                    >
                        <Input placeholder="ลิงก์ อีเมล หรือเบอร์โทร" />
                    </Form.Item>

                    <Space style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                        <Button size="large" onClick={() => navigate("/work")}>
                            ยกเลิก
                        </Button>
                        <Button type="primary" htmlType="submit" size="large" loading={submitting}>
                            บันทึกการแก้ไข
                        </Button>
                    </Space>
                </Form>
            </div>
        </div>
    );
}

export default WorkEdit;

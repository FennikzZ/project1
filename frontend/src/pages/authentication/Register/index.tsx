import { useState } from "react";
import { Button, Form, Input, message, Row, Col, InputNumber, DatePicker, Select } from "antd";
import { Laptop, Building2, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { CreateUser } from "../../../services/https";
import { UsersInterface } from "../../../interfaces/IUser";
import Logo from "../../../components/Logo";
import AuthBrandPanel from "../../../components/AuthBrandPanel";

const roleOptions = [
    { value: "FREELANCE", title: "ฟรีแลนซ์", desc: "หางาน รับงาน และสร้างเรซูเม่", icon: <Laptop /> },
    { value: "CUSTOMER", title: "ผู้จ้างงาน", desc: "โพสต์งานและเลือกฟรีแลนซ์", icon: <Building2 /> },
];

// Card-style role selector; Form.Item injects value/onChange.
function RolePicker({ value, onChange }: { value?: string; onChange?: (v: string) => void }) {
    return (
        <div className="role-picker" role="radiogroup">
            {roleOptions.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={value === o.value}
                    className={`role-option${value === o.value ? " is-active" : ""}`}
                    onClick={() => onChange?.(o.value)}
                >
                    <span className="icon-tile">{o.icon}</span>
                    <span className="role-option__title">{o.title}</span>
                    <span className="role-option__desc">{o.desc}</span>
                </button>
            ))}
        </div>
    );
}

function SignUpPages() {
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [submitting, setSubmitting] = useState(false);

    const onFinish = async (values: UsersInterface) => {
        setSubmitting(true);
        let res = await CreateUser(values);

        if (res?.status === 201) {
            messageApi.open({
                type: "success",
                content: res.data.message || "สมัครสมาชิกสำเร็จ",
            });
            setTimeout(function () {
                navigate("/login");
            }, 1200);
        } else {
            setSubmitting(false);
            messageApi.open({
                type: "error",
                content: res?.data?.error || "ไม่สามารถสมัครสมาชิกได้",
            });
        }
    };

    return (
        <>
            {contextHolder}
            <div className="auth">
                <AuthBrandPanel />

                <main className="auth__form-side">
                    <div className="auth__form" style={{ maxWidth: 480 }}>
                        <Link to="/" className="auth__back"><ArrowLeft /> กลับหน้าแรก</Link>
                        <div className="auth__mobile-logo brand">                            <Logo size={44} />
                            <span className="brand__name">Capylance</span>
                        </div>

                        <h1 className="auth__title">สร้างบัญชีใหม่</h1>
                        <p className="auth__subtitle">ใช้เวลาไม่ถึงนาที แล้วเริ่มหางานหรือโพสต์งานได้เลย</p>

                        <Form name="signup" layout="vertical" onFinish={onFinish} autoComplete="off" requiredMark={false}>
                            <Form.Item
                                label="คุณต้องการใช้ Capylance เพื่อ"
                                name="role"
                                rules={[{ required: true, message: "กรุณาเลือกประเภทบัญชี" }]}
                            >
                                <RolePicker />
                            </Form.Item>

                            <Row gutter={16}>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="ชื่อ"
                                        name="first_name"
                                        rules={[{ required: true, message: "กรุณากรอกชื่อ" }]}
                                    >
                                        <Input placeholder="ชื่อ" autoComplete="given-name" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="นามสกุล"
                                        name="last_name"
                                        rules={[{ required: true, message: "กรุณากรอกนามสกุล" }]}
                                    >
                                        <Input placeholder="นามสกุล" autoComplete="family-name" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24}>
                                    <Form.Item
                                        label="อีเมล"
                                        name="email"
                                        rules={[
                                            { type: "email", message: "รูปแบบอีเมลไม่ถูกต้อง" },
                                            { required: true, message: "กรุณากรอกอีเมล" },
                                        ]}
                                    >
                                        <Input placeholder="you@example.com" autoComplete="email" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24}>
                                    <Form.Item
                                        label="รหัสผ่าน"
                                        name="password"
                                        rules={[{ required: true, message: "กรุณากรอกรหัสผ่าน" }]}
                                    >
                                        <Input.Password placeholder="ตั้งรหัสผ่าน" autoComplete="new-password" />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="วันเกิด"
                                        name="birthday"
                                        rules={[{ required: true, message: "กรุณาเลือกวันเกิด" }]}
                                    >
                                        <DatePicker style={{ width: "100%" }} placeholder="เลือกวันที่" format="DD/MM/YYYY" />
                                    </Form.Item>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <Form.Item
                                        label="อายุ"
                                        name="age"
                                        rules={[{ required: true, message: "กรอกอายุ" }]}
                                    >
                                        <InputNumber min={0} max={100} style={{ width: "100%" }} placeholder="ปี" />
                                    </Form.Item>
                                </Col>
                                <Col xs={12} sm={6}>
                                    <Form.Item
                                        label="เพศ"
                                        name="gender_id"
                                        rules={[{ required: true, message: "เลือกเพศ" }]}
                                    >
                                        <Select
                                            placeholder="เลือก"
                                            options={[
                                                { value: 1, label: "ชาย" },
                                                { value: 2, label: "หญิง" },
                                            ]}
                                        />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item style={{ marginTop: 8 }}>
                                <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
                                    สมัครสมาชิก
                                </Button>
                            </Form.Item>
                        </Form>

                        <p className="muted" style={{ textAlign: "center", margin: 0 }}>
                            มีบัญชีอยู่แล้ว? <Link to="/login" style={{ fontWeight: 600 }}>เข้าสู่ระบบ</Link>
                        </p>
                    </div>
                </main>
            </div>
        </>
    );
}

export default SignUpPages;

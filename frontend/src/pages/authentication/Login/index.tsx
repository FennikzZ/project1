import { useState } from "react";
import { Button, Form, Input, message } from "antd";
import { Mail, Lock, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { SignIn } from "../../../services/https";
import { SignInInterface } from "../../../interfaces/SignIn";
import Logo from "../../../components/Logo";
import AuthBrandPanel from "../../../components/AuthBrandPanel";

function SignInPages() {
    const [messageApi, contextHolder] = message.useMessage();
    const [submitting, setSubmitting] = useState(false);

    const onFinish = async (values: SignInInterface) => {
        setSubmitting(true);
        let res = await SignIn(values);

        if (res?.status === 200) {
            messageApi.success("เข้าสู่ระบบสำเร็จ");
            localStorage.setItem("isLogin", "true");
            localStorage.setItem("page", "dashboard");
            localStorage.setItem("token_type", res.data.token_type);
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("id", res.data.id);
            setTimeout(() => {
                location.href = "/";
            }, 800);
        } else {
            setSubmitting(false);
            messageApi.error(res?.data?.error || "ไม่สามารถเข้าสู่ระบบได้");
        }
    };

    return (
        <>
            {contextHolder}
            <div className="auth">
                <AuthBrandPanel />

                <main className="auth__form-side">
                    <div className="auth__form">
                        <Link to="/" className="auth__back"><ArrowLeft /> กลับหน้าแรก</Link>
                        <div className="auth__mobile-logo brand">                            <Logo size={44} />
                            <span className="brand__name">Capylance</span>
                        </div>

                        <h1 className="auth__title">ยินดีต้อนรับกลับมา</h1>
                        <p className="auth__subtitle">เข้าสู่ระบบเพื่อดูงานและจัดการการจองของคุณ</p>

                        <Form name="signin" onFinish={onFinish} autoComplete="on" layout="vertical" requiredMark={false} size="large">
                            <Form.Item
                                label="อีเมล"
                                name="email"
                                rules={[{ required: true, message: "กรุณากรอกอีเมล" }]}
                            >
                                <Input prefix={<Mail className="muted" />} placeholder="you@example.com" autoComplete="email" />
                            </Form.Item>
                            <Form.Item
                                label="รหัสผ่าน"
                                name="password"
                                rules={[{ required: true, message: "กรุณากรอกรหัสผ่าน" }]}
                            >
                                <Input.Password prefix={<Lock className="muted" />} placeholder="รหัสผ่าน" autoComplete="current-password" />
                            </Form.Item>
                            <Form.Item style={{ marginTop: 8 }}>
                                <Button type="primary" htmlType="submit" block loading={submitting}>
                                    เข้าสู่ระบบ
                                </Button>
                            </Form.Item>
                        </Form>

                        <p className="muted" style={{ textAlign: "center", margin: 0 }}>
                            ยังไม่มีบัญชี? <Link to="/signup" style={{ fontWeight: 600 }}>สมัครสมาชิก</Link>
                        </p>
                    </div>
                </main>
            </div>
        </>
    );
}

export default SignInPages;

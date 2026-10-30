import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Col, Row } from "antd";
import { ChevronRight } from "lucide-react";
import PageHeader from "../../../components/PageHeader";
import PaymentSummary from "../../../components/PaymentSummary";

import PromptPayLogo from '../../../assets/PromptP.png';
import debit from '../../../assets/DebitCard.png';

const PaymentOptions: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const { workId, bookerUserId, posterUserId, wages } = location.state || { workId: null, bookerUserId: null, posterUserId: null, wages: null };

    const handleRedirect = (paymentMethod: string) => {
        if (paymentMethod === 'PromptPay') {
            navigate('/payment/QRcodePayment', { state: { workId, bookerUserId, posterUserId, wages } });
        } else if (paymentMethod === 'DebitCard') {
            navigate('/payment/DebitCardPayment', { state: { workId, bookerUserId, posterUserId, wages } });
        }
    };

    const methods = [
        { key: 'PromptPay', img: PromptPayLogo, title: 'PromptPay', desc: 'สแกน QR ผ่านแอปธนาคาร' },
        { key: 'DebitCard', img: debit, title: 'บัตรเดบิต', desc: 'กรอกข้อมูลบัตรเพื่อชำระ' },
    ];

    return (
        <div className="page page--narrow">
            <PageHeader back title="ชำระเงิน" subtitle="เลือกช่องทางที่สะดวกเพื่อจ่ายค่าจ้างให้ฟรีแลนซ์" />

            <PaymentSummary wages={wages} workId={workId} />

            <Row gutter={[16, 16]}>
                {methods.map((m) => (
                    <Col xs={24} sm={12} key={m.key}>
                        <button type="button" className="surface choice-card" onClick={() => handleRedirect(m.key)}>
                            <img src={m.img} alt="" />
                            <div style={{ textAlign: "center" }}>
                                <div style={{ fontWeight: 600, fontSize: 17 }}>{m.title}</div>
                                <div className="muted" style={{ fontSize: 14 }}>{m.desc}</div>
                            </div>
                            <span style={{ color: "#3A75A0", fontWeight: 600, fontSize: 14 }}>
                                เลือก <ChevronRight />
                            </span>
                        </button>
                    </Col>
                ))}
            </Row>
        </div>
    );
};

export default PaymentOptions;

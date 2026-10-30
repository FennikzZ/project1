import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button, Checkbox, Col, Form, Input, Row, message } from 'antd';
import { CreditCard, Lock } from "lucide-react";
import { CreatePayment } from '../../../../services/https';
import PageHeader from '../../../../components/PageHeader';
import PaymentSummary from '../../../../components/PaymentSummary';

const DebitCard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [messageApi, contextHolder] = message.useMessage();
  const [submitting, setSubmitting] = useState(false);

  // รับข้อมูล workId, bookerUserId, posterUserId, wages จาก state
  const { workId, bookerUserId, posterUserId, wages } = location.state || { workId: null, bookerUserId: null, posterUserId: null, wages: null };

  const handleSubmit = async () => {
    // Card details are only collected in the UI; the API records the payment metadata.
    const paymentData = {
      work_id: workId,
      booker_user_id: bookerUserId,
      poster_user_id: posterUserId,
      wages: wages,
    };

    setSubmitting(true);
    try {
      const response = await CreatePayment(paymentData);
      if (response && response.status === 200) {
        messageApi.success("ชำระเงินสำเร็จ");
        navigate('/rating', { state: { workId, bookerUserId, posterUserId } });
      } else {
        console.error("Payment failed", response);
        messageApi.error("ชำระเงินไม่สำเร็จ ลองใหม่อีกครั้ง");
      }
    } catch (error) {
      console.error("Error during payment", error);
      messageApi.error("เกิดข้อผิดพลาดระหว่างชำระเงิน");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page page--narrow">
      {contextHolder}
      <PageHeader back title="ชำระด้วยบัตรเดบิต" />

      <PaymentSummary wages={wages} workId={workId} />

      <div className="surface" style={{ padding: 28 }}>
        <Form layout="vertical" onFinish={handleSubmit} requiredMark={false}>
          <Form.Item label="ชื่อบนบัตร" name="name" rules={[{ required: true, message: 'กรุณากรอกชื่อบนบัตร' }]}>
            <Input placeholder="SOMCHAI JAIDEE" autoComplete="cc-name" />
          </Form.Item>

          <Form.Item
            label="หมายเลขบัตร"
            name="number"
            rules={[
              { required: true, message: 'กรุณากรอกหมายเลขบัตร' },
              { pattern: /^[\d ]{12,23}$/, message: 'หมายเลขบัตรไม่ถูกต้อง' },
            ]}
          >
            <Input
              prefix={<CreditCard className="muted" />}
              placeholder="0000 0000 0000 0000"
              inputMode="numeric"
              autoComplete="cc-number"
              maxLength={23}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={12}>
              <Form.Item
                label="วันหมดอายุ"
                name="exp"
                rules={[
                  { required: true, message: 'กรอกวันหมดอายุ' },
                  { pattern: /^(0[1-9]|1[0-2])\/\d{2}$/, message: 'รูปแบบ MM/YY' },
                ]}
              >
                <Input placeholder="MM/YY" autoComplete="cc-exp" maxLength={5} />
              </Form.Item>
            </Col>
            <Col xs={12}>
              <Form.Item
                label="CVV"
                name="cvv"
                rules={[
                  { required: true, message: 'กรอก CVV' },
                  { pattern: /^\d{3,4}$/, message: '3–4 หลัก' },
                ]}
              >
                <Input.Password placeholder="123" inputMode="numeric" autoComplete="cc-csc" maxLength={4} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="agree"
            valuePropName="checked"
            rules={[{ validator: (_, v) => (v ? Promise.resolve() : Promise.reject(new Error('กรุณายอมรับเงื่อนไขก่อนชำระเงิน'))) }]}
          >
            <Checkbox>ยอมรับเงื่อนไขการใช้บริการ</Checkbox>
          </Form.Item>

          <Button type="primary" htmlType="submit" size="large" block icon={<Lock />} loading={submitting}>
            ชำระเงิน
          </Button>
        </Form>
      </div>
    </div>
  );
};

export default DebitCard;

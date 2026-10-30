import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Spin, Result, message } from 'antd';
import { Check } from "lucide-react";
import axios from 'axios';
import { CreatePayment } from '../../../../services/https'; // นำเข้า CreatePayment
import PageHeader from '../../../../components/PageHeader';
import PaymentSummary from '../../../../components/PaymentSummary';

function QR() {
  const location = useLocation();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();

  const { workId, bookerUserId, posterUserId, wages } = location.state || { workId: null, bookerUserId: null, posterUserId: null, wages: null };
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [qrError, setQrError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const generateQR = async () => {
      try {
        const response = await axios.post('http://localhost:3000/generateQR', { amount: parseFloat(wages) });
        if (response.data && response.data.Result) {
          setQrCodeUrl(response.data.Result);
        } else {
          setQrError(true);
        }
      } catch (error) {
        console.error('Error generating QR code:', error);
        setQrError(true);
      }
    };

    if (wages) {
      generateQR();
    } else {
      setQrError(true);
    }
  }, [wages]);

  const handleNext = async () => {
    const paymentData = {
      work_id: workId,
      booker_user_id: bookerUserId,
      poster_user_id: posterUserId,
      wages: wages
    };

    setSubmitting(true);
    try {
      await CreatePayment(paymentData); // บันทึกการชำระเงิน
      navigate('/rating', { state: { workId, bookerUserId, posterUserId } }); // นำทางไปยังหน้า Rating
    } catch (error) {
      console.error('Error creating payment:', error);
      messageApi.error('บันทึกการชำระเงินไม่สำเร็จ');
      setSubmitting(false);
    }
  };

  return (
    <div className="page page--narrow">
      {contextHolder}
      <PageHeader back title="ชำระด้วย PromptPay" />

      <PaymentSummary wages={wages} workId={workId} />

      <div className="surface" style={{ padding: 32, textAlign: 'center' }}>
        {qrError ? (
          <Result
            status="warning"
            title="สร้าง QR ไม่สำเร็จ"
            subTitle="ตรวจสอบว่าเปิดบริการ QR (พอร์ต 3000) อยู่ หรือเลือกชำระด้วยบัตรเดบิตแทน"
          />
        ) : qrCodeUrl ? (
          <>
            <img
              src={qrCodeUrl}
              alt="PromptPay QR code"
              style={{ width: '100%', maxWidth: 300, height: 'auto', borderRadius: 12, border: '1px solid #D9E4EE' }}
            />
            <ol className="muted" style={{ textAlign: 'left', maxWidth: 340, margin: '24px auto', paddingLeft: 20, lineHeight: 1.9 }}>
              <li>เปิดแอปธนาคารแล้วเลือก “สแกนจ่าย”</li>
              <li>สแกน QR ด้านบน ยอดเงินจะถูกกรอกให้อัตโนมัติ</li>
              <li>โอนเสร็จแล้วกด “ชำระเงินแล้ว”</li>
            </ol>
            <Button type="primary" size="large" icon={<Check />} onClick={handleNext} loading={submitting} style={{ minWidth: 220 }}>
              ชำระเงินแล้ว
            </Button>
          </>
        ) : (
          <div style={{ padding: 48 }}>
            <Spin size="large" />
            <p className="muted" style={{ marginTop: 16 }}>กำลังสร้าง QR...</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default QR;

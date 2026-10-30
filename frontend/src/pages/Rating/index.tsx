import React, { useState } from 'react';
import { Rate, message, Button, Input, Form } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import { CreateRating } from '../../services/https';
import PageHeader from '../../components/PageHeader';

const desc = ['แย่มาก', 'ไม่ค่อยดี', 'พอใช้', 'ดี', 'ยอดเยี่ยม'];

const Rating: React.FC = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const location = useLocation();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  // รับค่า booker_user_id และ poster_user_id ที่ส่งมาจากหน้า ManageSubmissions
  const { bookerUserId, posterUserId } = location.state || {};

  const [rating, setRating] = useState<number>(3); // Default rating is 3 stars
  const [comment, setComment] = useState<string>('');

  const handleSubmit = async () => {
    const ratingData = {
      score: rating,
      comment: comment,
      booker_user_id: bookerUserId,
      poster_user_id: posterUserId,
    };

    setSubmitting(true);
    try {
      const res = await CreateRating(ratingData);
      if (res?.status === 200 || res?.status === 201) {
        messageApi.open({
          type: "success",
          content: 'ขอบคุณสำหรับคะแนน',
        });
        setTimeout(() => navigate('/'), 800);
      } else {
        setSubmitting(false);
        messageApi.open({
          type: "error",
          content: res?.data?.error || "เกิดข้อผิดพลาดในการให้คะแนน",
        });
      }
    } catch (error) {
      console.error('Error creating rating:', error);
      setSubmitting(false);
      messageApi.open({
        type: "error",
        content: 'เกิดข้อผิดพลาดในการให้คะแนน',
      });
    }
  };

  return (
    <div className="page page--narrow">
      {contextHolder}
      <PageHeader title="ให้คะแนนฟรีแลนซ์" subtitle="ชำระเงินเรียบร้อยแล้ว ช่วยบอกเราหน่อยว่างานนี้เป็นอย่างไร" />

      <div className="surface" style={{ padding: 32 }}>
        <Form layout="vertical" onFinish={handleSubmit}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <Rate value={rating} onChange={(v) => setRating(v || 1)} tooltips={desc} style={{ fontSize: 40, color: '#E0B85A' }} />
            <div style={{ marginTop: 8, fontWeight: 600, fontSize: 17 }}>{desc[rating - 1]}</div>
          </div>

          <Form.Item label="ความคิดเห็นเพิ่มเติม (ไม่บังคับ)">
            <Input.TextArea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              autoSize={{ minRows: 4, maxRows: 8 }}
              placeholder="ส่งงานตรงเวลา สื่อสารดี..."
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
            ส่งคะแนน
          </Button>
        </Form>
      </div>
    </div>
  );
};

export default Rating;

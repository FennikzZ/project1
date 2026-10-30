import { useEffect, useState } from "react";
import {
  Space,
  Button,
  Col,
  Row,
  Form,
  Input,
  message,
  DatePicker,
  InputNumber,
  Select,
  Upload,
  Tabs,
  Slider,
} from "antd";
import { Plus } from "lucide-react";
import type { UploadFile } from "antd/es/upload";
import { GetUserById, UpdateUsersById } from "../../../../services/https/index";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import ImgCrop from "antd-img-crop";
import PageHeader from "../../../../components/PageHeader";

function CustomerEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: any }>();
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const getUserById = async (id: string) => {
    let res = await GetUserById(id);
    if (res?.status === 200) {
      form.setFieldsValue({
        first_name: res.data.first_name,
        last_name: res.data.last_name,
        email: res.data.email,
        birthday: res.data.birthday ? dayjs(res.data.birthday) : undefined,
        age: res.data.age,
        gender_id: res.data.gender?.ID,
        company: res.data.company,
        address: res.data.address,
        province: res.data.province,
        subdistrict: res.data.subdistrict,
        district: res.data.district,
        postalcode: res.data.postalcode,
        Contact: res.data.Contact,
        experience: res.data.experience,
      });
      if (res.data.Profile) {
        setFileList([
          {
            uid: "-1",
            name: "image.png",
            status: "done",
            url: res.data.Profile,
            thumbUrl: res.data.Profile,
          },
        ]);
      }
    } else {
      messageApi.open({
        type: "error",
        content: "ไม่พบข้อมูลผู้ใช้",
      });
      setTimeout(() => {
        navigate("/customer");
      }, 2000);
    }
  };

  const onChange = ({ fileList: newFileList }: { fileList: UploadFile[] }) => setFileList(newFileList);

  const onFinish = async (values: any) => {
    if (fileList.length > 0) {
      values.Profile = fileList[0].thumbUrl;
    }

    setSubmitting(true);
    const res = await UpdateUsersById(id, values);
    if (res?.status === 200) {
      messageApi.open({
        type: "success",
        content: res.data.message || "บันทึกแล้ว",
      });
      setTimeout(() => {
        navigate("/customer");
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
    getUserById(id);
  }, [id]);

  const tabs = [
    {
      key: "1",
      label: "ข้อมูลส่วนตัว",
      forceRender: true,
      children: (
        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item label="รูปโปรไฟล์" name="Profile">
              <ImgCrop rotationSlider>
                <Upload
                  listType="picture-circle"
                  fileList={fileList}
                  onChange={onChange}
                  beforeUpload={() => false}
                  maxCount={1}
                >
                  {fileList.length < 1 && (
                    <div>
                      <Plus />
                      <div style={{ marginTop: 8 }}>อัปโหลด</div>
                    </div>
                  )}
                </Upload>
              </ImgCrop>
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="ชื่อ" name="first_name" rules={[{ required: true, message: "กรุณากรอกชื่อ" }]}>
              <Input placeholder="ชื่อ" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="นามสกุล" name="last_name" rules={[{ required: true, message: "กรุณากรอกนามสกุล" }]}>
              <Input placeholder="นามสกุล" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="วันเกิด" name="birthday" rules={[{ required: true, message: "กรุณาเลือกวันเกิด" }]}>
              <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item label="อายุ" name="age" rules={[{ required: true, message: "กรอกอายุ" }]}>
              <InputNumber min={0} max={99} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item label="เพศ" name="gender_id" rules={[{ required: true, message: "เลือกเพศ" }]}>
              <Select
                placeholder="เลือก"
                options={[
                  { value: 1, label: "ชาย" },
                  { value: 2, label: "หญิง" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="อีเมล" name="email" rules={[{ required: true, message: "กรุณากรอกอีเมล" }]}>
              <Input placeholder="you@example.com" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="เบอร์โทร" name="Contact" rules={[{ required: true, message: "กรุณากรอกเบอร์โทร" }]}>
              <Input placeholder="0812345678" />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item label="บริษัท" name="company">
              <Input placeholder="ชื่อบริษัท (ถ้ามี)" />
            </Form.Item>
          </Col>
        </Row>
      ),
    },
    {
      key: "2",
      label: "ที่อยู่",
      forceRender: true,
      children: (
        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item label="ที่อยู่" name="address" rules={[{ required: true, message: "กรุณากรอกที่อยู่" }]}>
              <Input placeholder="บ้านเลขที่ ถนน ซอย" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="ตำบล / แขวง" name="subdistrict" rules={[{ required: true, message: "กรุณากรอกตำบล" }]}>
              <Input placeholder="ตำบล" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="อำเภอ / เขต" name="district" rules={[{ required: true, message: "กรุณากรอกอำเภอ" }]}>
              <Input placeholder="อำเภอ" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="จังหวัด" name="province" rules={[{ required: true, message: "กรุณากรอกจังหวัด" }]}>
              <Input placeholder="จังหวัด" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item label="รหัสไปรษณีย์" name="postalcode" rules={[{ required: true, message: "กรุณากรอกรหัสไปรษณีย์" }]}>
              <Input placeholder="10200" maxLength={5} />
            </Form.Item>
          </Col>
        </Row>
      ),
    },
    {
      key: "3",
      label: "ประสบการณ์",
      forceRender: true,
      children: (
        <Form.Item
          label="ประสบการณ์จ้างงาน (ปี)"
          name="experience"
          rules={[{ required: true, message: "กรุณาเลือกประสบการณ์" }]}
        >
          <Slider
            min={0}
            max={30}
            step={1}
            marks={{
              0: "0 ปี",
              10: "10 ปี",
              20: "20 ปี",
              30: "30 ปี",
            }}
          />
        </Form.Item>
      ),
    },
  ];

  return (
    <div className="page page--narrow">
      {contextHolder}
      <PageHeader back title="แก้ไขโปรไฟล์" subtitle="อัปเดตข้อมูลส่วนตัว ที่อยู่ และประสบการณ์" />

      <div className="surface" style={{ padding: "8px 28px 28px" }}>
        {/* Single Form across Tabs */}
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark="optional"
          onFinishFailed={() => messageApi.warning("กรอกข้อมูลไม่ครบ ตรวจสอบทุกแท็บอีกครั้ง")}
        >
          <Tabs defaultActiveKey="1" items={tabs} />

          <Space style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
            <Button size="large" onClick={() => navigate(-1)}>
              ยกเลิก
            </Button>
            <Button type="primary" size="large" htmlType="submit" loading={submitting}>
              บันทึก
            </Button>
          </Space>
        </Form>
      </div>
    </div>
  );
}

export default CustomerEdit;

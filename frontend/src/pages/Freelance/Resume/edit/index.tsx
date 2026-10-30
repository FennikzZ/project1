import { useState, useEffect } from 'react';
import { Button, Col, Row, Form, Input, message, Slider, DatePicker, Upload, Steps, Skeleton, Tag } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { GetResumeById, UpdateResumeById } from "../../../../services/https/index";
import ImgCrop from 'antd-img-crop';
import { UserRound, GraduationCap, BriefcaseBusiness, Sparkles, ArrowLeft, ArrowRight, Save, Camera, Eye } from "lucide-react";
import { UploadFile } from 'antd/es/upload';
import dayjs from 'dayjs'; // ใช้ dayjs แทน moment
import PageHeader from "../../../../components/PageHeader";
import ResumeDocument, { ResumeData, skillLevelLabel, resumeCompleteness } from "../../../../components/ResumeDocument";

const steps = [
    { key: 'personal', title: 'ข้อมูลส่วนตัว', desc: 'ชื่อ ช่องทางติดต่อ และรูปโปรไฟล์', icon: <UserRound /> },
    { key: 'study', title: 'การศึกษา', desc: 'วุฒิการศึกษาล่าสุดของคุณ', icon: <GraduationCap /> },
    { key: 'experience', title: 'ประสบการณ์', desc: 'งานล่าสุดหรืองานที่โดดเด่นที่สุด', icon: <BriefcaseBusiness /> },
    { key: 'skill', title: 'ทักษะ', desc: 'ทักษะหลัก 3 อย่างและระดับความชำนาญ', icon: <Sparkles /> },
];

function EditResume() {
    const navigate = useNavigate();
    const { id } = useParams<{ id?: string }>();
    const [messageApi, contextHolder] = message.useMessage();
    const [form] = Form.useForm();
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [current, setCurrent] = useState(0);
    const watched = Form.useWatch([], form);

    const fetchResumeById = async (id: string) => {
        try {
            const res = await GetResumeById(id);
            if (res?.status === 200) {
                const { personal, study, experience, skill } = res.data;

                form.setFieldsValue({
                    personal: {
                        first_name: personal?.first_name || '',
                        last_name: personal?.last_name || '',
                        address: personal?.address || '',
                        province: personal?.province || '',
                        phone_number: personal?.phone_number || '',
                        email: personal?.email || '',
                    },
                    study: {
                        education: study?.education || '',
                        institution: study?.institution || '',
                        year: study?.year || '',
                    },
                    experience: {
                        JobTitle: experience?.JobTitle || '',
                        company: experience?.company || '',
                        startDate: experience?.startDate && dayjs(experience.startDate).year() > 1900 ? dayjs(experience.startDate) : null,
                        endDate: experience?.endDate && dayjs(experience.endDate).year() > 1900 ? dayjs(experience.endDate) : null,
                    },
                    skill: {
                        skill1: skill?.skill1 || '',
                        level1: skill?.level1 || 0,
                        skill2: skill?.skill2 || '',
                        level2: skill?.level2 || 0,
                        skill3: skill?.skill3 || '',
                        level3: skill?.level3 || 0,
                    },
                });

                if (personal?.Profile) {
                    setFileList([{ url: personal.Profile, uid: '1', name: 'profile.jpg' }]);
                }
            } else {
                messageApi.open({ type: 'error', content: 'ไม่พบข้อมูลเรซูเม่' });
                setTimeout(() => navigate("/resume"), 2000);
            }
        } catch (error) {
            messageApi.open({ type: 'error', content: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
        } finally {
            setLoading(false);
        }
    };

    const onFinish = async () => {
        if (typeof id !== 'string') {
            messageApi.open({ type: 'error', content: 'ID ไม่ถูกต้อง' });
            return;
        }

        // All steps stay mounted, so this holds every field.
        const values = form.getFieldsValue(true);
        setSubmitting(true);
        try {
            // ใช้ URL ของไฟล์ใน fileList โดยตรง
            const profileUrl = fileList.length > 0 ? fileList[0].url : '';

            const payload = {
                ...values,
                personal: {
                    ...values.personal,
                    Profile: profileUrl, // ใช้ URL ของไฟล์
                },
                experience: values.experience ? {
                    ...values.experience,
                    startDate: values.experience.startDate?.toISOString(),
                    endDate: values.experience.endDate?.toISOString(),
                } : {},
            };

            const res = await UpdateResumeById(id, payload);
            if (res?.status === 200) {
                messageApi.open({ type: 'success', content: 'บันทึกเรซูเม่แล้ว' });
                setTimeout(() => navigate("/resume"), 1000);
            } else {
                setSubmitting(false);
                messageApi.open({ type: 'error', content: res?.data?.error || 'บันทึกไม่สำเร็จ' });
            }
        } catch (error) {
            setSubmitting(false);
            messageApi.open({ type: 'error', content: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล' });
        }
    };

    const onFinishFailed = ({ errorFields }: { errorFields: { name: (string | number)[] }[] }) => {
        const group = errorFields[0]?.name?.[0];
        const idx = steps.findIndex((s) => s.key === group);
        if (idx >= 0) setCurrent(idx);
        messageApi.warning('ยังกรอกข้อมูลไม่ครบ ดูช่องที่เป็นสีแดง');
    };

    // ฟังก์ชันเปลี่ยนไฟล์เป็น Base64 string
    const handleFileChange = ({ fileList }: { fileList: UploadFile[] }) => {
        const newFileList = fileList.map(file => {
            if (file.originFileObj) {
                const reader = new FileReader();
                reader.readAsDataURL(file.originFileObj);
                reader.onload = () => {
                    setFileList(prev => prev.map(f => (f.uid === file.uid ? { ...f, url: reader.result as string } : f)));
                };
            }
            return file;
        });
        setFileList(newFileList);
    };

    const goNext = async () => {
        const group = steps[current].key;
        const names = Object.keys(form.getFieldValue(group) ?? {}).map((k) => [group, k]);
        try {
            await form.validateFields(names);
            setCurrent((c) => Math.min(c + 1, steps.length - 1));
        } catch {
            messageApi.warning('กรอกข้อมูลในขั้นนี้ให้ครบก่อน');
        }
    };

    useEffect(() => {
        if (typeof id === 'string') fetchResumeById(id);
    }, [id]);

    const preview: ResumeData = {
        ...(watched ?? {}),
        personal: { ...(watched?.personal ?? {}), Profile: fileList[0]?.url },
    };
    const completeness = resumeCompleteness(preview);

    const skillRow = (n: 1 | 2 | 3) => {
        const level = watched?.skill?.[`level${n}`] ?? 0;
        return (
            <div className="skill-editor" key={n}>
                <Row gutter={16} align="middle">
                    <Col xs={24} md={11}>
                        <Form.Item
                            label={`ทักษะที่ ${n}`}
                            name={['skill', `skill${n}`]}
                            rules={[{ required: true, message: `กรุณากรอกทักษะที่ ${n}` }]}
                        >
                            <Input placeholder={['Photoshop', 'React / TypeScript', 'แปลภาษาอังกฤษ'][n - 1]} />
                        </Form.Item>
                    </Col>
                    <Col xs={24} md={13}>
                        <Form.Item
                            label={
                                <span>
                                    ระดับความชำนาญ{' '}
                                    <Tag bordered={false} className="tag-soft" style={{ marginLeft: 6 }}>
                                        {skillLevelLabel(level)} · {level}%
                                    </Tag>
                                </span>
                            }
                            name={['skill', `level${n}`]}
                        >
                            <Slider min={0} max={100} step={5} tooltip={{ formatter: (v) => `${v}%` }} />
                        </Form.Item>
                    </Col>
                </Row>
            </div>
        );
    };

    const panels = [
        <>
            <Form.Item label="รูปโปรไฟล์" extra="รูปหน้าตรง พื้นหลังเรียบ ช่วยให้ดูน่าเชื่อถือ">
                <ImgCrop rotationSlider>
                    <Upload
                        fileList={fileList}
                        onChange={handleFileChange}
                        beforeUpload={() => false}
                        listType="picture-circle"
                        maxCount={1} // จำกัดการอัพโหลดเพียงไฟล์เดียว
                    >
                        {fileList.length === 0 && (
                            <div style={{ display: 'grid', justifyItems: 'center', gap: 4, color: '#3A75A0' }}>
                                <Camera />
                                <span style={{ fontSize: 13 }}>อัปโหลด</span>
                            </div>
                        )}
                    </Upload>
                </ImgCrop>
            </Form.Item>
            <Row gutter={16}>
                <Col xs={24} md={12}>
                    <Form.Item label="ชื่อ" name={['personal', 'first_name']} rules={[{ required: true, message: 'กรุณากรอกชื่อ' }]}>
                        <Input placeholder="สมชาย" />
                    </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                    <Form.Item label="นามสกุล" name={['personal', 'last_name']} rules={[{ required: true, message: 'กรุณากรอกนามสกุล' }]}>
                        <Input placeholder="ใจดี" />
                    </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                    <Form.Item
                        label="อีเมล"
                        name={['personal', 'email']}
                        rules={[
                            { required: true, message: 'กรุณากรอกอีเมล' },
                            { type: 'email', message: 'รูปแบบอีเมลไม่ถูกต้อง' },
                        ]}
                    >
                        <Input placeholder="you@example.com" />
                    </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                    <Form.Item
                        label="เบอร์โทรศัพท์"
                        name={['personal', 'phone_number']}
                        rules={[
                            { required: true, message: 'กรุณากรอกเบอร์โทรศัพท์' },
                            { pattern: /^[0-9]{10}$/, message: 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก' },
                        ]}
                    >
                        <Input placeholder="0812345678" maxLength={10} inputMode="numeric" />
                    </Form.Item>
                </Col>
                <Col xs={24} md={14}>
                    <Form.Item label="ที่อยู่" name={['personal', 'address']} rules={[{ required: true, message: 'กรุณากรอกที่อยู่' }]}>
                        <Input placeholder="บ้านเลขที่ ถนน" />
                    </Form.Item>
                </Col>
                <Col xs={24} md={10}>
                    <Form.Item label="จังหวัด" name={['personal', 'province']} rules={[{ required: true, message: 'กรุณากรอกจังหวัด' }]}>
                        <Input placeholder="กรุงเทพมหานคร" />
                    </Form.Item>
                </Col>
            </Row>
        </>,
        <Row gutter={16}>
            <Col xs={24}>
                <Form.Item label="วุฒิการศึกษา" name={['study', 'education']} rules={[{ required: true, message: 'กรุณากรอกวุฒิการศึกษา' }]}>
                    <Input placeholder="ปริญญาตรี วิศวกรรมคอมพิวเตอร์" />
                </Form.Item>
            </Col>
            <Col xs={24} md={16}>
                <Form.Item label="สถาบัน" name={['study', 'institution']} rules={[{ required: true, message: 'กรุณากรอกสถาบัน' }]}>
                    <Input placeholder="มหาวิทยาลัยเทคโนโลยีสุรนารี" />
                </Form.Item>
            </Col>
            <Col xs={24} md={8}>
                <Form.Item
                    label="ปีที่จบ (พ.ศ.)"
                    name={['study', 'year']}
                    rules={[
                        { required: true, message: 'กรุณากรอกปีที่จบ' },
                        { pattern: /^\d{4}$/, message: 'ต้องเป็นตัวเลข 4 หลัก' },
                    ]}
                >
                    <Input placeholder="2567" maxLength={4} inputMode="numeric" />
                </Form.Item>
            </Col>
        </Row>,
        <Row gutter={16}>
            <Col xs={24} md={12}>
                <Form.Item label="ตำแหน่งงาน" name={['experience', 'JobTitle']} rules={[{ required: true, message: 'กรุณากรอกตำแหน่งงาน' }]}>
                    <Input placeholder="Graphic Designer" />
                </Form.Item>
            </Col>
            <Col xs={24} md={12}>
                <Form.Item label="บริษัท / ลูกค้า" name={['experience', 'company']} rules={[{ required: true, message: 'กรุณากรอกบริษัท' }]}>
                    <Input placeholder="ชื่อบริษัท หรือ ฟรีแลนซ์" />
                </Form.Item>
            </Col>
            <Col xs={24} md={12}>
                <Form.Item label="เริ่มงาน" name={['experience', 'startDate']} rules={[{ required: true, message: 'กรุณาเลือกเดือนที่เริ่มงาน' }]}>
                    <DatePicker picker="month" style={{ width: '100%' }} format="MMM YYYY" placeholder="เลือกเดือน" />
                </Form.Item>
            </Col>
            <Col xs={24} md={12}>
                <Form.Item
                    label="สิ้นสุด"
                    name={['experience', 'endDate']}
                    dependencies={[['experience', 'startDate']]}
                    rules={[
                        { required: true, message: 'กรุณาเลือกเดือนที่สิ้นสุด' },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                const start = getFieldValue(['experience', 'startDate']);
                                if (!value || !start || !value.isBefore(start, 'month')) return Promise.resolve();
                                return Promise.reject(new Error('ต้องไม่ก่อนวันที่เริ่มงาน'));
                            },
                        }),
                    ]}
                >
                    <DatePicker picker="month" style={{ width: '100%' }} format="MMM YYYY" placeholder="เลือกเดือน" />
                </Form.Item>
            </Col>
        </Row>,
        <>{([1, 2, 3] as const).map(skillRow)}</>,
    ];

    const step = steps[current];

    return (
        <div className="page page--wide">
            {contextHolder}
            <PageHeader back title="แก้ไขเรซูเม่" subtitle="กรอกทีละขั้น ดูตัวอย่างเรซูเม่ได้ทันทีทางขวา" />

            <div className="wizard">
                <div className="surface wizard__form">
                    {loading ? (
                        <Skeleton active paragraph={{ rows: 10 }} />
                    ) : (
                        <Form
                            form={form}
                            layout="vertical"
                            onFinish={onFinish}
                            onFinishFailed={onFinishFailed}
                            autoComplete="off"
                            requiredMark="optional"
                        >
                            <Steps
                                current={current}
                                onChange={setCurrent}
                                size="small"
                                items={steps.map((s) => ({ title: s.title }))}
                            />

                            <div className="wizard__step-head">
                                <span className="icon-tile">{step.icon}</span>
                                <div>
                                    <h2>{step.title}</h2>
                                    <p>{step.desc}</p>
                                </div>
                            </div>

                            {panels.map((panel, i) => (
                                <div
                                    key={steps[i].key}
                                    className={i === current ? 'wizard__panel' : undefined}
                                    style={{ display: i === current ? undefined : 'none' }}
                                >
                                    {panel}
                                </div>
                            ))}

                            <div className="wizard__nav">
                                {current > 0 ? (
                                    <Button size="large" icon={<ArrowLeft />} onClick={() => setCurrent(current - 1)}>
                                        ย้อนกลับ
                                    </Button>
                                ) : (
                                    <Button size="large" onClick={() => navigate('/resume')}>
                                        ยกเลิก
                                    </Button>
                                )}
                                {/* Distinct keys stop React reusing the "next" <button> as the submit
                                    button mid-click, which would submit the form on the last step. */}
                                {current < steps.length - 1 ? (
                                    <Button
                                        key="next"
                                        type="primary"
                                        size="large"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            goNext();
                                        }}
                                    >
                                        ถัดไป <ArrowRight />
                                    </Button>
                                ) : (
                                    <Button key="submit" type="primary" size="large" htmlType="submit" icon={<Save />} loading={submitting}>
                                        บันทึกเรซูเม่
                                    </Button>
                                )}
                            </div>
                        </Form>
                    )}
                </div>

                <div className="wizard__preview">
                    <div className="wizard__preview-label">
                        <span><Eye /> ตัวอย่างที่ผู้จ้างจะเห็น</span>
                        <span>ความสมบูรณ์ {completeness}%</span>
                    </div>
                    <ResumeDocument resume={preview} compact />
                </div>
            </div>
        </div>
    );
}

export default EditResume;

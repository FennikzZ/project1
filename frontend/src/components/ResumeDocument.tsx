import React from "react";
import { Avatar, Progress, Timeline } from "antd";
import { Mail, Phone, MapPin, BriefcaseBusiness, GraduationCap, Sparkles, User, CalendarRange } from "lucide-react";
import dayjs from "dayjs";

export interface ResumeData {
    ID?: string | number;
    personal?: {
        first_name?: string;
        last_name?: string;
        address?: string;
        province?: string;
        phone_number?: string;
        email?: string;
        Profile?: string;
    };
    study?: { education?: string; institution?: string; year?: string };
    experience?: { JobTitle?: string; company?: string; startDate?: any; endDate?: any };
    skill?: {
        skill1?: string; level1?: number;
        skill2?: string; level2?: number;
        skill3?: string; level3?: number;
    };
}

interface ResumeDocumentProps {
    resume: ResumeData;
    actions?: React.ReactNode;
    // Compact = the live preview beside the editor.
    compact?: boolean;
}

export const skillLevelLabel = (level = 0) =>
    level >= 80 ? "เชี่ยวชาญ" : level >= 60 ? "ชำนาญ" : level >= 40 ? "ปานกลาง" : "เริ่มต้น";

const fmtMonth = (d: any) => {
    const v = d ? dayjs(d) : null;
    return v && v.isValid() && v.year() > 1900 ? v.format("MMM YYYY") : "";
};

const duration = (start: any, end: any) => {
    const s = start ? dayjs(start) : null;
    const e = end ? dayjs(end) : null;
    if (!s?.isValid() || !e?.isValid() || s.year() < 1900 || e.isBefore(s)) return "";
    const months = e.diff(s, "month");
    const y = Math.floor(months / 12);
    const m = months % 12;
    return [y ? `${y} ปี` : "", m ? `${m} เดือน` : ""].filter(Boolean).join(" ") || "น้อยกว่า 1 เดือน";
};

export function resumeSkills(resume: ResumeData) {
    const s = resume.skill ?? {};
    return [
        { name: s.skill1, level: s.level1 ?? 0 },
        { name: s.skill2, level: s.level2 ?? 0 },
        { name: s.skill3, level: s.level3 ?? 0 },
    ].filter((x) => x.name && String(x.name).trim());
}

// Share of the resume fields that are filled in, 0–100.
export function resumeCompleteness(resume: ResumeData) {
    const p = resume.personal ?? {};
    const st = resume.study ?? {};
    const ex = resume.experience ?? {};
    const sk = resume.skill ?? {};
    const fields = [
        p.first_name, p.last_name, p.email, p.phone_number, p.address, p.province, p.Profile,
        st.education, st.institution, st.year,
        ex.JobTitle, ex.company, fmtMonth(ex.startDate), fmtMonth(ex.endDate),
        sk.skill1, sk.skill2, sk.skill3,
    ];
    return Math.round((fields.filter((f) => f && String(f).trim()).length / fields.length) * 100);
}

const ResumeDocument: React.FC<ResumeDocumentProps> = ({ resume, actions, compact }) => {
    const p = resume.personal ?? {};
    const st = resume.study ?? {};
    const ex = resume.experience ?? {};
    const name = `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim();
    const location = [p.address, p.province].filter(Boolean).join(", ");
    const skills = resumeSkills(resume);
    const expRange = [fmtMonth(ex.startDate), fmtMonth(ex.endDate)].filter(Boolean).join(" – ");
    const expDuration = duration(ex.startDate, ex.endDate);
    const hasExperience = ex.JobTitle || ex.company;
    const hasStudy = st.education || st.institution;

    return (
        <article className={`cv${compact ? " cv--compact" : ""}`}>
            <header className="cv__hero">
                <div className="cv__banner" aria-hidden="true" />
                <div className="cv__identity">
                    <Avatar
                        size={compact ? 76 : 116}
                        src={p.Profile || undefined}
                        icon={<User />}
                        className="cv__avatar"
                    />
                    <div className="cv__who">
                        <h1 className="cv__name">{name || "ชื่อ นามสกุล"}</h1>
                        <div className="cv__headline">{ex.JobTitle || "ตำแหน่งงานของคุณ"}</div>
                        <div className="cv__contacts">
                            {location && <span><MapPin /> {location}</span>}
                            {p.email && <span><Mail /> {p.email}</span>}
                            {p.phone_number && <span><Phone /> {p.phone_number}</span>}
                        </div>
                    </div>
                    {actions && <div className="cv__actions no-print">{actions}</div>}
                </div>
            </header>

            <div className="cv__grid">
                <div className="cv__main">
                    <section className="cv__section">
                        <h2 className="cv__section-title"><BriefcaseBusiness /> ประสบการณ์ทำงาน</h2>
                        {hasExperience ? (
                            <Timeline
                                items={[
                                    {
                                        dot: <span className="cv__dot" />,
                                        children: (
                                            <div className="cv__entry">
                                                <div className="cv__entry-title">{ex.JobTitle || "-"}</div>
                                                <div className="cv__entry-org">{ex.company || "-"}</div>
                                                {(expRange || expDuration) && (
                                                    <div className="cv__entry-meta">
                                                        <CalendarRange /> {expRange}
                                                        {expDuration && <span className="cv__chip">{expDuration}</span>}
                                                    </div>
                                                )}
                                            </div>
                                        ),
                                    },
                                ]}
                            />
                        ) : (
                            <p className="cv__empty">ยังไม่ได้เพิ่มประสบการณ์ทำงาน</p>
                        )}
                    </section>

                    <section className="cv__section">
                        <h2 className="cv__section-title"><GraduationCap /> การศึกษา</h2>
                        {hasStudy ? (
                            <Timeline
                                items={[
                                    {
                                        dot: <span className="cv__dot cv__dot--cream" />,
                                        children: (
                                            <div className="cv__entry">
                                                <div className="cv__entry-title">{st.education || "-"}</div>
                                                <div className="cv__entry-org">{st.institution || "-"}</div>
                                                {st.year && (
                                                    <div className="cv__entry-meta">
                                                        <CalendarRange /> สำเร็จการศึกษาปี {st.year}
                                                    </div>
                                                )}
                                            </div>
                                        ),
                                    },
                                ]}
                            />
                        ) : (
                            <p className="cv__empty">ยังไม่ได้เพิ่มข้อมูลการศึกษา</p>
                        )}
                    </section>
                </div>

                <aside className="cv__side">
                    <section className="cv__section cv__section--panel">
                        <h2 className="cv__section-title"><Sparkles /> ทักษะ</h2>
                        {skills.length === 0 ? (
                            <p className="cv__empty">ยังไม่ได้เพิ่มทักษะ</p>
                        ) : (
                            <div className="cv__skills">
                                {skills.map((s) => (
                                    <div key={s.name} className="cv__skill">
                                        <div className="cv__skill-head">
                                            <span className="cv__skill-name">{s.name}</span>
                                            <span className="cv__skill-level">{skillLevelLabel(s.level)}</span>
                                        </div>
                                        <Progress
                                            percent={s.level}
                                            showInfo={false}
                                            size="small"
                                            strokeColor={{ from: "#7BAFD4", to: "#0F3D5E" }}
                                            trailColor="#E3EEF7"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {!compact && (
                        <section className="cv__section cv__section--panel">
                            <h2 className="cv__section-title"><Mail /> ติดต่อ</h2>
                            <ul className="cv__contact-list">
                                <li><Mail /> <span>{p.email || "-"}</span></li>
                                <li><Phone /> <span>{p.phone_number || "-"}</span></li>
                                <li><MapPin /> <span>{location || "-"}</span></li>
                            </ul>
                        </section>
                    )}
                </aside>
            </div>
        </article>
    );
};

export default ResumeDocument;

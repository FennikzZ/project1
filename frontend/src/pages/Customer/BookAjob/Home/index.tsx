import { useState, useEffect, useMemo } from "react";
import { message, Input, Select, Pagination, Empty, Skeleton, Button, Segmented, Badge, Grid } from "antd";
import {
    Search,
    Sparkles,
    LayoutGrid,
    Plus,
    Clock3,
    Wallet,
    BriefcaseBusiness,
    Laptop,
    Building2,
    ArrowRight,
    MousePointerClick,
} from "lucide-react";
import dayjs from "dayjs";
import { GetPostwork, GetUserProfile } from "../../../../services/https/index";
import { PostworkInterface } from "../../../../interfaces/Postwork";
import { useNavigate, useSearchParams } from "react-router-dom";
import { splitJobInfo, formatBaht, initials } from "../../../../utils/format";
import useCountUp from "../../../../utils/useCountUp";
import JobDetail from "../../../../components/JobDetail";
import Reveal from "../../../../components/Reveal";

type SortKey = "latest" | "wage-desc" | "wage-asc";

const HIGH_WAGE = 8000;
const markTones = ["#0F3D5E", "#3A75A0", "#1F4E73", "#5B8DB8", "#2E5E80"];

const toneFor = (seed: number) => markTones[Math.abs(seed) % markTones.length];

function PostworkList() {
    const [postworks, setPostworks] = useState<PostworkInterface[]>([]);
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [messageApi, contextHolder] = message.useMessage();
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [sort, setSort] = useState<SortKey>("latest");
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const screens = Grid.useBreakpoint();
    const splitView = !!screens.lg;

    // Pagination state
    const [currentPage, setCurrentPage] = useState<number>(1);
    const pageSize = 8;

    const getPostworks = async () => {
        try {
            let res = await GetPostwork();
            if (res?.status === 200) {
                setPostworks(res.data);
            } else {
                setPostworks([]);
                messageApi.open({
                    type: "error",
                    content: res?.data?.error || "ไม่สามารถโหลดรายการงานได้",
                });
            }
        } catch (error) {
            messageApi.open({
                type: "error",
                content: "ไม่สามารถโหลดรายการงานได้",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getPostworks();
        GetUserProfile().then(setProfile).catch(() => undefined);
    }, []);

    const categories = useMemo(() => {
        const counts = new Map<string, number>();
        postworks.forEach((p) => {
            const c = p.Work?.category;
            if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
        });
        return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    }, [postworks]);

    const totalWages = useMemo(
        () => postworks.reduce((sum, p) => sum + (Number(p.Work?.wages) || 0), 0),
        [postworks]
    );

    const filteredPostworks = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        const list = postworks.filter((postwork) => {
            if (selectedCategory && postwork.Work?.category !== selectedCategory) return false;
            if (!term) return true;
            return (
                postwork.User?.first_name?.toLowerCase().includes(term) ||
                postwork.User?.last_name?.toLowerCase().includes(term) ||
                postwork.Work?.info?.toLowerCase().includes(term) ||
                postwork.Work?.category?.toLowerCase().includes(term)
            );
        });
        const wage = (p: PostworkInterface) => Number(p.Work?.wages) || 0;
        if (sort === "wage-desc") return [...list].sort((a, b) => wage(b) - wage(a));
        if (sort === "wage-asc") return [...list].sort((a, b) => wage(a) - wage(b));
        return [...list].sort((a, b) => b.ID - a.ID);
    }, [postworks, searchTerm, selectedCategory, sort]);

    // Calculate the items for the current page
    const startIndex = (currentPage - 1) * pageSize;
    const currentPostworks = filteredPostworks.slice(startIndex, startIndex + pageSize);

    // The job shown in the right-hand panel; kept in the URL so it survives refresh.
    const selectedId = searchParams.get("job") ?? (currentPostworks[0] ? String(currentPostworks[0].ID) : null);

    const openJob = (id: number) => {
        if (splitView) {
            setSearchParams({ job: String(id) }, { replace: true });
        } else {
            navigate(`/post/${id}`);
        }
    };

    const resetPage = () => {
        setCurrentPage(1);
        if (searchParams.get("job")) setSearchParams({}, { replace: true });
    };

    const jobsCount = useCountUp(loading ? 0 : postworks.length);
    const categoriesCount = useCountUp(loading ? 0 : categories.length);
    const wagesCount = useCountUp(loading ? 0 : totalWages, 1200);
    const isCustomer = profile?.Role === "CUSTOMER";

    return (
        <div className="page page--wide">
            {contextHolder}

            <section className="hero hero--board">
                <div className="hero__blob hero__blob--a" aria-hidden="true" />
                <div className="hero__blob hero__blob--b" aria-hidden="true" />
                <div className="hero__blob hero__blob--c" aria-hidden="true" />

                <div className="hero__inner">
                    <div className="hero__copy">
                        <span className="hero__eyebrow">
                            <Sparkles /> {profile?.FirstName ? `สวัสดี ${profile.FirstName}` : "ตลาดงานฟรีแลนซ์"}
                        </span>
                        <h1 className="hero__title">
                            {isCustomer ? (
                                <>หา<em>ฟรีแลนซ์มืออาชีพ</em><br />ให้งานของคุณ</>
                            ) : (
                                <>งานฟรีแลนซ์<em>ที่ใช่</em><br />รอคุณอยู่ตรงนี้</>
                            )}
                        </h1>
                        <p className="hero__lead">
                            ออกแบบ เขียนโปรแกรม เขียนบทความ ถ่ายภาพ และอีกมากมาย คัดมาจากผู้จ้างทั่วประเทศ
                        </p>
                    </div>

                    <div className="hero__stats">
                        <div className="hero__stat">
                            <span className="hero__stat-icon"><BriefcaseBusiness /></span>
                            <div>
                                <div className="hero__stat-value">{jobsCount}</div>
                                <div className="hero__stat-label">งานที่เปิดรับ</div>
                            </div>
                        </div>
                        <div className="hero__stat">
                            <span className="hero__stat-icon"><LayoutGrid /></span>
                            <div>
                                <div className="hero__stat-value">{categoriesCount}</div>
                                <div className="hero__stat-label">หมวดหมู่</div>
                            </div>
                        </div>
                        <div className="hero__stat">
                            <span className="hero__stat-icon"><Wallet /></span>
                            <div>
                                <div className="hero__stat-value">{formatBaht(wagesCount)}</div>
                                <div className="hero__stat-label">มูลค่างานรวม</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="hero__search">
                    <Input
                        allowClear
                        size="large"
                        prefix={<Search className="muted" />}
                        placeholder="ค้นหางาน ทักษะ หรือชื่อผู้จ้าง"
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            resetPage();
                        }}
                        value={searchTerm}
                        style={{ flex: 2 }}
                    />
                    <div className="hero__search-divider" />
                    <Select
                        size="large"
                        placeholder="ทุกหมวดหมู่"
                        style={{ flex: 1, minWidth: 180 }}
                        suffixIcon={<LayoutGrid className="muted" />}
                        onChange={(value) => {
                            setSelectedCategory(value ?? null);
                            resetPage();
                        }}
                        allowClear
                        value={selectedCategory || undefined}
                        options={categories.map(([category, count]) => ({ value: category, label: `${category} (${count})` }))}
                    />
                    {isCustomer ? (
                        <Button type="primary" size="large" icon={<Plus />} onClick={() => navigate("/work/create")}>
                            โพสต์งาน
                        </Button>
                    ) : (
                        <Button type="primary" size="large" icon={<Search />}>
                            ค้นหา
                        </Button>
                    )}
                </div>
            </section>

            <div className="board-toolbar">
                <div className="chips chips--scroll" role="group" aria-label="กรองตามหมวดหมู่">
                    <button
                        type="button"
                        className={`chip${!selectedCategory ? " is-active" : ""}`}
                        onClick={() => {
                            setSelectedCategory(null);
                            resetPage();
                        }}
                    >
                        ทั้งหมด <span className="chip__count">{postworks.length}</span>
                    </button>
                    {categories.map(([category, count]) => (
                        <button
                            type="button"
                            key={category}
                            className={`chip${selectedCategory === category ? " is-active" : ""}`}
                            onClick={() => {
                                setSelectedCategory(selectedCategory === category ? null : category);
                                resetPage();
                            }}
                        >
                            {category} <span className="chip__count">{count}</span>
                        </button>
                    ))}
                </div>
                <Segmented<SortKey>
                    value={sort}
                    onChange={(v) => {
                        setSort(v);
                        resetPage();
                    }}
                    options={[
                        { value: "latest", label: "ล่าสุด" },
                        { value: "wage-desc", label: "ค่าจ้างสูง" },
                        { value: "wage-asc", label: "ค่าจ้างต่ำ" },
                    ]}
                />
            </div>

            <div className={`board${splitView ? " board--split" : ""}`}>
                <div className="board__list">
                    <div className="board__list-head">
                        <span>
                            <strong>{filteredPostworks.length}</strong> งาน
                            {selectedCategory ? ` ในหมวด ${selectedCategory}` : ""}
                        </span>
                        {splitView && (
                            <span className="muted" style={{ fontSize: 13 }}>
                                <MousePointerClick /> คลิกเพื่อดูรายละเอียด
                            </span>
                        )}
                    </div>

                    {loading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                            <div className="job-row" key={i}>
                                <Skeleton avatar active paragraph={{ rows: 2 }} />
                            </div>
                        ))
                    ) : filteredPostworks.length === 0 ? (
                        <div className="empty-state">
                            <Empty
                                description={
                                    postworks.length === 0
                                        ? "ยังไม่มีงานที่เปิดรับในตอนนี้"
                                        : "ไม่พบงานที่ตรงกับการค้นหา ลองเปลี่ยนคำค้นหรือหมวดหมู่"
                                }
                            />
                        </div>
                    ) : (
                        currentPostworks.map((postwork, i) => {
                            const { title } = splitJobInfo(postwork.Work?.info);
                            const active = splitView && String(postwork.ID) === selectedId;
                            const wage = Number(postwork.Work?.wages) || 0;
                            const isNew = postwork.CreatedAt && dayjs().diff(dayjs(postwork.CreatedAt), "hour") < 48;
                            const row = (
                                <button
                                    type="button"
                                    className={`job-row${active ? " is-active" : ""}`}
                                    onClick={() => openJob(postwork.ID)}
                                    aria-current={active ? "true" : undefined}
                                    style={{ animationDelay: `${i * 40}ms` }}
                                >
                                    <div className="company-mark" style={{ background: toneFor(postwork.id_user) }}>
                                        {postwork.User?.Profile ? (
                                            <img src={postwork.User.Profile} alt="" />
                                        ) : (
                                            initials(postwork.User?.first_name, postwork.User?.last_name)
                                        )}
                                    </div>
                                    <div className="job-row__main">
                                        <div className="job-row__title clamp-2">{title || "ไม่มีรายละเอียดงาน"}</div>
                                        <div className="job-row__company">
                                            {postwork.User?.company || `${postwork.User?.first_name ?? ""} ${postwork.User?.last_name ?? ""}`}
                                        </div>
                                        <div className="job-row__meta">
                                            {postwork.Work?.category && <span className="pill">{postwork.Work.category}</span>}
                                            <span className="pill pill--money">{formatBaht(postwork.Work?.wages)}</span>
                                            {isNew && <span className="pill pill--new">ใหม่</span>}
                                        </div>
                                        {postwork.CreatedAt && (
                                            <div className="job-row__time">
                                                <Clock3 /> {dayjs(postwork.CreatedAt).fromNow()}
                                            </div>
                                        )}
                                    </div>
                                </button>
                            );
                            return wage >= HIGH_WAGE ? (
                                <Badge.Ribbon key={postwork.ID} text="ค่าจ้างสูง" color="#3A75A0">
                                    {row}
                                </Badge.Ribbon>
                            ) : (
                                <div key={postwork.ID}>{row}</div>
                            );
                        })
                    )}

                    {filteredPostworks.length > pageSize && (
                        <div style={{ display: "flex", justifyContent: "center", padding: "16px 0 4px" }}>
                            <Pagination
                                simple
                                current={currentPage}
                                pageSize={pageSize}
                                total={filteredPostworks.length}
                                onChange={(page) => {
                                    setCurrentPage(page);
                                    setSearchParams({}, { replace: true });
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                            />
                        </div>
                    )}
                </div>

                {splitView && (
                    <aside className="board__detail surface">
                        {selectedId ? (
                            <JobDetail postId={selectedId} embedded />
                        ) : (
                            <div className="empty-state">
                                <Empty description="เลือกงานจากรายการด้านซ้ายเพื่อดูรายละเอียด" />
                            </div>
                        )}
                    </aside>
                )}
            </div>

            <section className="audience">
                <Reveal className="audience__card audience__card--navy">
                    <span className="icon-tile icon-tile--glass"><Laptop /></span>
                    <h3>สำหรับฟรีแลนซ์</h3>
                    <p>สร้างเรซูเม่ครั้งเดียว จองงานที่ชอบ ส่งงานผ่านลิงก์ แล้วรับเงินผ่าน PromptPay</p>
                    {profile?.Role === "FREELANCE" ? (
                        <Button size="large" onClick={() => navigate("/resume")}>
                            ดูเรซูเม่ของฉัน <ArrowRight />
                        </Button>
                    ) : (
                        <span className="audience__note">เข้าสู่ระบบด้วยบัญชีฟรีแลนซ์เพื่อเริ่มรับงาน</span>
                    )}
                </Reveal>
                <Reveal className="audience__card audience__card--cream" delay={120}>
                    <span className="icon-tile"><Building2 /></span>
                    <h3>สำหรับผู้จ้างงาน</h3>
                    <p>โพสต์งานฟรี ดูเรซูเม่ผู้จอง เลือกคนที่ใช่ ตรวจงาน แล้วชำระเงินได้ในที่เดียว</p>
                    {isCustomer ? (
                        <Button type="primary" size="large" onClick={() => navigate("/work/create")}>
                            โพสต์งานใหม่ <ArrowRight />
                        </Button>
                    ) : (
                        <span className="audience__note">เข้าสู่ระบบด้วยบัญชีผู้จ้างเพื่อโพสต์งาน</span>
                    )}
                </Reveal>
            </section>
        </div>
    );
}

export default PostworkList;

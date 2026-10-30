import React from "react";
import { Tag } from "antd";
import { Clock3, CircleCheck, CircleX } from "lucide-react";

const statusMap: Record<string, { bg: string; fg: string; label: string; icon: React.ReactNode }> = {
    pending: { bg: "#F7EEDC", fg: "#8A6A2B", label: "รอดำเนินการ", icon: <Clock3 /> },
    accepted: { bg: "#E2F1EA", fg: "#2E7356", label: "ยอมรับแล้ว", icon: <CircleCheck /> },
    rejected: { bg: "#F7E4E2", fg: "#A23B33", label: "ปฏิเสธ", icon: <CircleX /> },
};

const StatusTag: React.FC<{ status?: string }> = ({ status }) => {
    const entry = status ? statusMap[status] : undefined;
    return (
        <Tag
            bordered={false}
            className="tag-soft"
            style={entry ? { background: entry.bg, color: entry.fg } : undefined}
        >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                {entry?.icon}
                {entry?.label ?? status ?? "-"}
            </span>
        </Tag>
    );
};

export default StatusTag;

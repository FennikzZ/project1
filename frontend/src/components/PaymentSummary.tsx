import React from "react";
import { formatBaht } from "../utils/format";

// Amount-due banner shown on every payment step.
const PaymentSummary: React.FC<{ wages?: number | string | null; workId?: number | string | null }> = ({ wages, workId }) => (
    <div
        className="surface"
        style={{ padding: "18px 22px", marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}
    >
        <div>
            <div className="muted" style={{ fontSize: 14 }}>ยอดที่ต้องชำระ</div>
            {workId != null && <div className="muted" style={{ fontSize: 13 }}>งานรหัส {workId}</div>}
        </div>
        <div className="money" style={{ fontSize: 28, color: "#3A75A0" }}>{formatBaht(wages)}</div>
    </div>
);

export default PaymentSummary;

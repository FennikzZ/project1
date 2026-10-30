// The job "info" field is free text. Use its first line as a headline and the
// rest as the description so cards and detail pages have a clear title.
export function splitJobInfo(info?: string | null): { title: string; body: string } {
    const text = (info ?? "").trim();
    if (!text) return { title: "", body: "" };
    const [first, ...rest] = text.split(/\r?\n/);
    return { title: first.trim(), body: rest.join("\n").trim() };
}

export function formatBaht(value?: number | string | null): string {
    if (value === undefined || value === null || value === "") return "-";
    const n = typeof value === "number" ? value : Number(value);
    if (Number.isNaN(n)) return `${value} บาท`;
    return `฿${n.toLocaleString("th-TH")}`;
}

export function isValidURL(urlString?: string | null): boolean {
    if (!urlString) return false;
    try {
        new URL(urlString);
        return true;
    } catch {
        return false;
    }
}

// One or two letters used for the company mark when there is no profile picture.
export function initials(first?: string, last?: string): string {
    return `${(first ?? "").trim().charAt(0)}${(last ?? "").trim().charAt(0)}`.toUpperCase() || "C";
}

export function formatThaiDate(dateString?: string | null): string {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
}

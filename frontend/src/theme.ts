import type { ThemeConfig } from "antd";

// Deep Navy palette: #0F3D5E carries primary actions, #243746 is body text,
// #7BAFD4 is the accent, #EAF2F8 and white are the surfaces.
export const colors = {
    navy: "#0F3D5E",
    navyDeep: "#0A2B43",
    steel: "#3A75A0",
    sky: "#7BAFD4",
    skySoft: "#DCEAF5",
    cream: "#EAF2F8",
    creamSoft: "#EAF2F8",
    ink: "#243746",
    inkSoft: "#4A5D6E",
    muted: "#7A8A99",
    line: "#D9E4EE",
    surface: "#FFFFFF",
    canvas: "#EAF2F8",
    success: "#3A8F6B",
    warning: "#C98A1B",
    danger: "#C8463D",
};

export const fontFamily =
    "'IBM Plex Sans Thai', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

const theme: ThemeConfig = {
    token: {
        colorPrimary: colors.navy,
        colorLink: colors.steel,
        colorLinkHover: colors.navy,
        colorInfo: colors.steel,
        colorSuccess: colors.success,
        colorWarning: colors.warning,
        colorError: colors.danger,
        colorText: colors.ink,
        colorTextSecondary: colors.inkSoft,
        colorTextTertiary: colors.muted,
        colorBorder: colors.line,
        colorBorderSecondary: "#E4EDF5",
        colorBgLayout: colors.canvas,
        controlOutline: "rgba(58, 117, 160, 0.18)",
        fontFamily,
        fontSize: 15,
        borderRadius: 10,
        borderRadiusLG: 16,
        controlHeight: 42,
        controlHeightLG: 48,
        boxShadowTertiary: "0 1px 2px rgba(15, 45, 70, 0.05)",
    },
    components: {
        Layout: {
            headerBg: colors.navy,
            headerHeight: 68,
            headerPadding: "0 28px",
            bodyBg: colors.canvas,
            footerBg: colors.canvas,
        },
        Button: {
            fontWeight: 600,
            primaryShadow: "0 6px 16px -6px rgba(15, 45, 70, 0.45)",
            defaultShadow: "none",
            defaultBorderColor: colors.line,
        },
        Card: {
            headerFontSize: 16,
        },
        Table: {
            headerBg: "#F5F9FC",
            headerColor: colors.inkSoft,
            rowHoverBg: "#F3F8FC",
            headerSplitColor: "transparent",
        },
        Tabs: {
            titleFontSize: 15,
            itemSelectedColor: colors.navy,
            inkBarColor: colors.navy,
        },
        Menu: {
            itemBorderRadius: 8,
        },
        Slider: {
            trackBg: colors.steel,
            trackHoverBg: colors.navy,
            handleColor: colors.steel,
        },
        Progress: {
            defaultColor: colors.steel,
        },
        Segmented: {
            itemSelectedBg: colors.navy,
            itemSelectedColor: "#fff",
        },
    },
};

export default theme;

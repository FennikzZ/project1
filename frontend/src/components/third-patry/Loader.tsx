import { Spin } from "antd";

const Loader: React.FC = () => (
    <div
        style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
        }}
    >
        <Spin size="large" />
    </div>
);

export default Loader;

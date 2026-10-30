import React from "react";
import { Button } from "antd";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PageHeaderProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    extra?: React.ReactNode;
    back?: boolean;
}

// Shared page title block: optional back link, title, subtitle and actions on the right.
const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, extra, back }) => {
    const navigate = useNavigate();

    return (
        <div className="page-header">
            <div>
                {back && (
                    <Button
                        type="link"
                        icon={<ArrowLeft />}
                        className="page-header__back"
                        onClick={() => navigate(-1)}
                    >
                        ย้อนกลับ
                    </Button>
                )}
                <h1 className="page-header__title">{title}</h1>
                {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
            </div>
            {extra && <div>{extra}</div>}
        </div>
    );
};

export default PageHeader;

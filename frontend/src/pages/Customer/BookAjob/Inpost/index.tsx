import React from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from "../../../../components/PageHeader";
import JobDetail from "../../../../components/JobDetail";

const PostPage: React.FC = () => {
    const { postId } = useParams<{ postId: string }>();

    return (
        <div className="page page--narrow">
            <PageHeader back title="รายละเอียดงาน" />
            <div className="surface reveal">
                {postId && <JobDetail postId={postId} />}
            </div>
        </div>
    );
};

export default PostPage;

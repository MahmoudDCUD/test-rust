import PostEditor from '../../components/PostEditor';
import BlogLayout from '../../layouts/BlogLayout';

export default function PostsCreate() {
    return (
        <BlogLayout title="New post">
            <PostEditor />
        </BlogLayout>
    );
}

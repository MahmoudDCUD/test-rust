import PostEditor from '../../components/PostEditor';
import BlogLayout from '../../layouts/BlogLayout';
import type { Post } from '../../types/post';

export default function PostsEdit({ post }: { post: Post }) {
    return (
        <BlogLayout title="Edit post">
            <PostEditor key={post.id} post={post} />
        </BlogLayout>
    );
}

import { Link } from '@inertiajs/react';

import PostDate from '../../components/PostDate';
import BlogLayout from '../../layouts/BlogLayout';
import type { Post } from '../../types/post';

interface Props {
    posts: {
        data: Post[];
        prev_page_url: string | null;
        next_page_url: string | null;
    };
}

export default function PostsIndex({ posts }: Props) {
    return (
        <BlogLayout title="Blog" back={{ href: '/', label: 'Welcome' }}>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
                <h1 className="font-serif text-6xl leading-none tracking-tight sm:text-8xl">Blog</h1>
                <Link href="/posts/create" className="blog-primary-action">
                    New post
                </Link>
            </div>

            {posts.data.length === 0 ? (
                <p className="border-y border-stone-300 py-12 text-center text-stone-700">
                    {posts.prev_page_url ? 'No posts on this page.' : 'No posts yet.'}
                </p>
            ) : (
                <ul className="divide-y divide-stone-300 border-y border-stone-300">
                    {posts.data.map((post) => (
                        <li key={post.id}>
                            <article className="grid gap-2 py-6 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6 sm:py-8">
                                <p className="text-sm text-stone-600 sm:pt-2">
                                    <PostDate value={post.created_at} />
                                </p>
                                <div className="min-w-0">
                                    <h2 className="font-serif text-3xl leading-tight wrap-anywhere sm:text-4xl">
                                        <Link
                                            href={`/posts/${post.id}`}
                                            className="rounded-sm underline-offset-4 hover:text-blog-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blog-accent"
                                        >
                                            {post.title}
                                        </Link>
                                    </h2>
                                    <p className="mt-2 line-clamp-2 max-w-[65ch] leading-relaxed wrap-anywhere text-stone-700">
                                        {post.body}
                                    </p>
                                </div>
                            </article>
                        </li>
                    ))}
                </ul>
            )}

            {(posts.prev_page_url || posts.next_page_url) && (
                <nav aria-label="Post pages" className="mt-6 flex justify-between gap-4">
                    {posts.prev_page_url && (
                        <Link href={posts.prev_page_url} className="blog-text-action">
                            Newer posts
                        </Link>
                    )}
                    {posts.next_page_url && (
                        <Link href={posts.next_page_url} className="blog-text-action ml-auto">
                            Older posts
                        </Link>
                    )}
                </nav>
            )}
        </BlogLayout>
    );
}

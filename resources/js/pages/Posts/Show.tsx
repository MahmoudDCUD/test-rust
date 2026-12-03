import { Form, Link } from '@inertiajs/react';
import { useRef } from 'react';

import PostDate from '../../components/PostDate';
import BlogLayout from '../../layouts/BlogLayout';
import type { Post } from '../../types/post';

export default function PostsShow({ post }: { post: Post }) {
    return (
        <BlogLayout title={post.title}>
            <article className="mx-auto max-w-2xl">
                <header className="mb-8 border-b border-stone-300 pb-6">
                    <h1 className="font-serif text-5xl leading-none tracking-tight wrap-anywhere sm:text-7xl">
                        {post.title}
                    </h1>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-600">
                            <p>
                                Created <PostDate value={post.created_at} />
                            </p>
                            {post.updated_at !== post.created_at && (
                                <p>
                                    Updated <PostDate value={post.updated_at} />
                                </p>
                            )}
                        </div>
                        <div className="flex items-center gap-4">
                            <Link href={`/posts/${post.id}/edit`} className="blog-text-action">
                                Edit post
                            </Link>
                            <DeletePost post={post} />
                        </div>
                    </div>
                </header>
                <div className="max-w-[65ch] text-lg leading-8 wrap-anywhere whitespace-pre-wrap">{post.body}</div>
            </article>
        </BlogLayout>
    );
}

function DeletePost({ post }: { post: Post }) {
    const dialog = useRef<HTMLDialogElement>(null);

    return (
        <>
            <button type="button" className="blog-text-action" onClick={() => dialog.current?.showModal()}>
                Delete post
            </button>
            <dialog
                ref={dialog}
                aria-labelledby="delete-post-heading"
                aria-describedby="delete-post-description"
                className="m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-lg border border-stone-300 bg-blog-paper p-6 text-stone-900 backdrop:bg-stone-950/40"
            >
                <h2 id="delete-post-heading" className="font-serif text-3xl leading-tight">
                    Delete this post?
                </h2>
                <p id="delete-post-description" className="mt-2 wrap-anywhere text-stone-700">
                    “{post.title}” will be permanently deleted.
                </p>
                <Form action={`/posts/${post.id}`} method="delete">
                    {({ processing }) => (
                        <fieldset disabled={processing} className="mt-6 flex items-center justify-end gap-4">
                            <button type="button" className="blog-text-action" onClick={() => dialog.current?.close()}>
                                Cancel
                            </button>
                            <button type="submit" className="blog-primary-action">
                                {processing ? 'Deleting…' : 'Delete post'}
                            </button>
                        </fieldset>
                    )}
                </Form>
            </dialog>
        </>
    );
}

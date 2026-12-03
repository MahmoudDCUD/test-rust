import { Form, Link } from '@inertiajs/react';

import type { Post } from '../types/post';

export default function PostEditor({ post }: { post?: Post }) {
    const destination = post ? `/posts/${post.id}` : '/posts';

    return (
        <section className="mx-auto max-w-2xl" aria-labelledby="editor-heading">
            <h1
                id="editor-heading"
                className="mb-8 border-b border-stone-300 pb-5 font-serif text-5xl leading-none sm:text-6xl"
            >
                {post ? 'Edit post' : 'New post'}
            </h1>
            <Form action={destination} method={post ? 'put' : 'post'}>
                {({ errors, processing }) => (
                    <fieldset disabled={processing} className="flex min-w-0 flex-col gap-6">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="post-title" className="text-sm font-semibold">
                                Title
                            </label>
                            <input
                                id="post-title"
                                name="title"
                                defaultValue={post?.title}
                                maxLength={120}
                                required
                                className="blog-field"
                                aria-invalid={Boolean(errors.title)}
                                aria-describedby={errors.title ? 'post-title-error' : undefined}
                            />
                            {errors.title && (
                                <p id="post-title-error" role="alert" className="text-sm text-red-800">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="post-body" className="text-sm font-semibold">
                                Body
                            </label>
                            <textarea
                                id="post-body"
                                name="body"
                                defaultValue={post?.body}
                                maxLength={4000}
                                required
                                rows={12}
                                className="blog-field resize-y leading-relaxed"
                                aria-invalid={Boolean(errors.body)}
                                aria-describedby={errors.body ? 'post-body-error' : undefined}
                            />
                            {errors.body && (
                                <p id="post-body-error" role="alert" className="text-sm text-red-800">
                                    {errors.body}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-5">
                            <button type="submit" className="blog-primary-action">
                                {processing ? 'Saving…' : post ? 'Save changes' : 'Create post'}
                            </button>
                            {!processing && (
                                <Link href={destination} className="blog-text-action">
                                    Cancel
                                </Link>
                            )}
                        </div>
                    </fieldset>
                )}
            </Form>
        </section>
    );
}

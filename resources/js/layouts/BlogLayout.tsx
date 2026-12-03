import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface Props {
    title: string;
    back?: { href: string; label: string };
    children: ReactNode;
}

export default function BlogLayout({ title, back = { href: '/posts', label: 'All posts' }, children }: Props) {
    const { notice } = usePage().flash;

    return (
        <div className="min-h-screen bg-blog-paper text-stone-900">
            <Head title={title} />
            <header className="border-b border-stone-300">
                <nav aria-label="Blog" className="mx-auto max-w-5xl px-5 py-5 sm:px-10">
                    <Link href={back.href} className="blog-text-action">
                        <span aria-hidden="true" className="mr-2">
                            ←
                        </span>
                        {back.label}
                    </Link>
                </nav>
            </header>

            <main className="mx-auto max-w-5xl px-5 py-10 sm:px-10 sm:py-14">
                <div role="status">
                    {typeof notice === 'string' && (
                        <p className="mb-6 rounded-md border border-stone-300 bg-white px-4 py-3 text-sm text-stone-800">
                            {notice}
                        </p>
                    )}
                </div>
                {children}
            </main>
        </div>
    );
}

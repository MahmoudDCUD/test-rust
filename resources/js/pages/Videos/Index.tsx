import { Head, Link } from '@inertiajs/react';

import { formatPosition, latestCheckpoint } from '../../videos/progress';
import type { Checkpoint, Video } from '../../videos/progress';

interface Props {
    videos: Video[];
    progress: Record<string, Checkpoint>;
}

export default function VideosIndex({ videos, progress }: Props) {
    return (
        <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-5 py-8 text-slate-900 sm:px-10 sm:py-12">
            <Head title="Videos" />
            <Link href="/" className="self-start text-sm font-medium text-indigo-800 hover:underline">
                <span aria-hidden="true">← </span>Welcome
            </Link>

            <header>
                <h1 className="font-serif text-6xl tracking-tight sm:text-7xl">Videos</h1>
                <p className="mt-2 text-sm text-slate-600">Watch progress is saved in this browser.</p>
            </header>

            <ul className="grid gap-4 sm:grid-cols-2">
                {videos.map((video) => {
                    const position = latestCheckpoint(video.slug, progress[video.slug])?.position_seconds ?? 0;
                    const status =
                        position >= video.duration_seconds
                            ? 'Completed'
                            : position > 0
                              ? `Resume at ${formatPosition(position)}`
                              : formatPosition(video.duration_seconds);

                    return (
                        <li key={video.slug}>
                            <Link
                                href={`/videos/${video.slug}`}
                                className="flex h-full flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-5 hover:border-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800"
                            >
                                <h2 className="font-serif text-3xl">{video.title}</h2>
                                <p className="text-sm font-medium text-indigo-800">{status}</p>
                                <progress
                                    aria-label={`${video.title} watch progress`}
                                    value={position}
                                    max={video.duration_seconds}
                                    className="h-1.5 w-full accent-indigo-700"
                                />
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </main>
    );
}

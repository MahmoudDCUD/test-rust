import { Head, Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import { formatPosition, latestCheckpoint, saveCheckpoint } from '../../videos/progress';
import type { Checkpoint, Video } from '../../videos/progress';

interface Props {
    video: Video;
    progress: Checkpoint | null;
}

const saveInterval = 5000;

export default function VideosShow({ video, progress }: Props) {
    return (
        <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-5 py-8 text-slate-900 sm:px-10 sm:py-12">
            <Head title={video.title} />
            <Link href="/videos" className="self-start text-sm font-medium text-indigo-800 hover:underline">
                <span aria-hidden="true">← </span>All videos
            </Link>
            <h1 className="font-serif text-5xl tracking-tight sm:text-7xl">{video.title}</h1>
            <VideoPlayer key={video.slug} video={video} progress={progress} />
        </main>
    );
}

function VideoPlayer({ video, progress }: Props) {
    const playerRef = useRef<HTMLVideoElement>(null);
    const [initialCheckpoint] = useState(() => latestCheckpoint(video.slug, progress));
    const [position, setPosition] = useState(initialCheckpoint?.position_seconds ?? 0);
    const [saveFailed, setSaveFailed] = useState(false);

    useEffect(() => {
        const player = playerRef.current;
        if (!player) return;

        const duration = video.duration_seconds;
        let lastPosition: number | null = initialCheckpoint?.position_seconds ?? 0;
        let latestObservation = initialCheckpoint?.observed_at_ms ?? 0;
        let lastSaveTime = performance.now();
        let restoring = false;
        let interacted = false;
        let disposed = false;

        function save() {
            if (!player || !interacted || player.seeking || !Number.isFinite(player.duration)) return;
            const current = player.ended ? duration : Math.min(Math.floor(player.currentTime), duration - 1);
            if (current === lastPosition) return;

            lastPosition = current;
            lastSaveTime = performance.now();
            latestObservation = Math.max(Date.now(), latestObservation + 1);
            if (!disposed) setPosition(current);

            const checkpoint = { position_seconds: current, observed_at_ms: latestObservation };
            void saveCheckpoint(video.slug, checkpoint).then(
                () => {
                    if (!disposed && latestObservation === checkpoint.observed_at_ms) setSaveFailed(false);
                },
                () => {
                    if (latestObservation !== checkpoint.observed_at_ms) return;
                    lastPosition = null;
                    if (!disposed) setSaveFailed(true);
                },
            );
        }

        function restore() {
            const resumePosition = initialCheckpoint?.position_seconds ?? 0;
            if (!player || resumePosition <= 0 || resumePosition >= duration || resumePosition >= player.duration)
                return;

            restoring = true;
            player.currentTime = resumePosition;
        }

        function play() {
            interacted = true;
            if (lastPosition === duration) save();
        }

        function seeked() {
            if (restoring) {
                restoring = false;
                return;
            }
            interacted = true;
            save();
        }

        function timeupdate() {
            if (!player?.paused && performance.now() - lastSaveTime >= saveInterval) save();
        }

        function visibilitychange() {
            if (document.visibilityState === 'hidden') save();
        }

        player.addEventListener('play', play);
        player.addEventListener('seeked', seeked);
        player.addEventListener('timeupdate', timeupdate);
        player.addEventListener('pause', save);
        player.addEventListener('ended', save);
        if (player.readyState >= HTMLMediaElement.HAVE_METADATA) restore();
        else player.addEventListener('loadedmetadata', restore, { once: true });
        document.addEventListener('visibilitychange', visibilitychange);
        window.addEventListener('pagehide', save);
        window.addEventListener('online', save);

        return () => {
            disposed = true;
            save();
            player.removeEventListener('loadedmetadata', restore);
            player.removeEventListener('play', play);
            player.removeEventListener('seeked', seeked);
            player.removeEventListener('timeupdate', timeupdate);
            player.removeEventListener('pause', save);
            player.removeEventListener('ended', save);
            document.removeEventListener('visibilitychange', visibilitychange);
            window.removeEventListener('pagehide', save);
            window.removeEventListener('online', save);
        };
    }, [initialCheckpoint, video.duration_seconds, video.slug]);

    return (
        <div className="flex flex-col gap-3">
            <video
                ref={playerRef}
                src={video.src}
                aria-label={video.title}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full rounded-xl bg-slate-950"
            />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                <p>
                    {position >= video.duration_seconds
                        ? 'Completed'
                        : `${formatPosition(position)} of ${formatPosition(video.duration_seconds)}`}
                </p>
                <progress
                    aria-label="Watch progress"
                    value={position}
                    max={video.duration_seconds}
                    className="h-1.5 flex-1 accent-indigo-700"
                />
            </div>
            {saveFailed && (
                <p role="status" className="text-sm text-red-800">
                    Watch progress could not be saved.
                </p>
            )}
        </div>
    );
}

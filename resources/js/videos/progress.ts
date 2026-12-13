export interface Video {
    slug: string;
    title: string;
    src: string;
    duration_seconds: number;
}

export interface Checkpoint {
    position_seconds: number;
    observed_at_ms: number;
}

const recentCheckpoints = new Map<string, Checkpoint>();

export function latestCheckpoint(slug: string, saved?: Checkpoint | null) {
    const recent = recentCheckpoints.get(slug);
    return recent && recent.observed_at_ms > (saved?.observed_at_ms ?? 0) ? recent : saved;
}

export async function saveCheckpoint(slug: string, checkpoint: Checkpoint) {
    recentCheckpoints.set(slug, checkpoint);

    const cookieName = 'XSRF-TOKEN=';
    const token = document.cookie
        .split('; ')
        .find((cookie) => cookie.startsWith(cookieName))
        ?.slice(cookieName.length);

    const response = await fetch(`/videos/${slug}/progress`, {
        method: 'PUT',
        keepalive: true,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...(token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}),
        },
        body: JSON.stringify(checkpoint),
    });

    if (!response.ok) {
        throw new Error('Watch progress could not be saved.');
    }
}

export function formatPosition(seconds: number) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

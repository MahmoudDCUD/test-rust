use laravel::cookie::Cookie;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::VideoProgress;

pub(super) const VIEWER_COOKIE: &str = "video_viewer";

#[derive(Serialize)]
pub(super) struct Video {
    pub slug: &'static str,
    title: &'static str,
    src: &'static str,
    pub duration_seconds: i32,
}

const VIDEOS: &[Video] = &[
    Video {
        slug: "blue-hour",
        title: "Blue hour",
        src: "/media/blue-hour.mp4",
        duration_seconds: 45,
    },
    Video {
        slug: "amber-drift",
        title: "Amber drift",
        src: "/media/amber-drift.mp4",
        duration_seconds: 36,
    },
];

#[derive(Serialize)]
struct Checkpoint {
    position_seconds: i32,
    observed_at_ms: i64,
}

impl From<VideoProgress> for Checkpoint {
    fn from(progress: VideoProgress) -> Self {
        Self {
            position_seconds: progress.position_seconds,
            observed_at_ms: progress.observed_at_ms,
        }
    }
}

pub async fn index(request: Request) -> laravel::Result<Page> {
    let progress: std::collections::BTreeMap<_, _> = if let Some(viewer_id) = request.cookie(VIEWER_COOKIE) {
        VideoProgress::query()
            .filter(VideoProgress::viewer_id.eq(viewer_id))
            .get()
            .await?
            .into_iter()
            .map(|row| (row.video_slug.clone(), Checkpoint::from(row)))
            .collect()
    } else {
        Default::default()
    };

    Ok(inertia::render("Videos/Index", props! { videos => VIDEOS, progress }))
}

pub async fn show(Params(slug): Params<String>, request: Request) -> laravel::Result<Response> {
    let video = find(&slug)?;
    let viewer_id = request.cookie(VIEWER_COOKIE);
    let progress = if let Some(viewer_id) = &viewer_id {
        VideoProgress::query()
            .filter(VideoProgress::viewer_id.eq(viewer_id.as_str()))
            .filter(VideoProgress::video_slug.eq(video.slug))
            .first()
            .await?
            .map(Checkpoint::from)
    } else {
        None
    };

    let page = inertia::render("Videos/Show", props! { video, progress });
    let viewer_id = viewer_id.unwrap_or_else(|| laravel::str::random(40));
    Ok(page
        .into_response()
        .with_cookie(Cookie::new(VIEWER_COOKIE, viewer_id).forever()))
}

pub(super) fn find(slug: &str) -> laravel::Result<&'static Video> {
    VIDEOS.iter().find(|video| video.slug == slug).or_abort(404)
}

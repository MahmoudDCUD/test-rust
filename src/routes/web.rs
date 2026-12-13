use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::{notes, posts, video_progress, videos, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    resource!(notes::{index, store, update, destroy});
    resource!(posts);
    route.get("/videos", videos::index);
    route.get("/videos/{slug}", videos::show);
    route.put("/videos/{slug}/progress", video_progress::update);

    route.fallback(async || laravel::abort(404));
}

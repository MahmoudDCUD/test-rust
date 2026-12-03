use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::{notes, posts, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    resource!(notes::{index, store, update, destroy});
    resource!(posts);

    route.fallback(async || laravel::abort(404));
}

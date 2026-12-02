use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::{notes, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    resource!(notes::{index, store, update, destroy});

    route.fallback(async || laravel::abort(404));
}

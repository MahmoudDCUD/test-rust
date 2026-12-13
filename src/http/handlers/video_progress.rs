use laravel::prelude::*;
use laravel::validation::{ValidRequest, invalid};

use super::videos::{self, VIEWER_COOKIE};
use crate::models::VideoProgress;

#[laravel::input]
#[validate(anyone)]
pub struct ProgressInput {
    #[validate(min_value(0))]
    position_seconds: i32,
    #[validate(min_value(1), max_value(9_007_199_254_740_991))]
    observed_at_ms: i64,
}

pub async fn update(Params(slug): Params<String>, input: ValidRequest<ProgressInput>) -> laravel::Result<StatusCode> {
    let video = videos::find(&slug)?;
    let viewer_id = input.request().cookie(VIEWER_COOKIE).or_abort(403)?;
    if input.position_seconds > video.duration_seconds {
        invalid!(position_seconds => "The position exceeds the length of the video.");
    }

    VideoProgress::record(&viewer_id, video.slug, input.position_seconds, input.observed_at_ms).await?;

    Ok(StatusCode::NO_CONTENT)
}

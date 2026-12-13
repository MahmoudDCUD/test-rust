use laravel::db;
use laravel::model::model;

#[model(table = "video_progress")]
pub struct VideoProgress {
    pub id: i64,
    pub viewer_id: String,
    pub video_slug: String,
    pub position_seconds: i32,
    pub observed_at_ms: i64,
}

impl VideoProgress {
    pub async fn record(
        viewer_id: &str,
        video_slug: &str,
        position_seconds: i32,
        observed_at_ms: i64,
    ) -> laravel::Result<()> {
        db::query!(
            "INSERT INTO video_progress (viewer_id, video_slug, position_seconds, observed_at_ms)
             VALUES ({viewer_id}, {video_slug}, {position_seconds}, {observed_at_ms})
             ON CONFLICT (viewer_id, video_slug) DO UPDATE
                 SET position_seconds = excluded.position_seconds,
                     observed_at_ms = excluded.observed_at_ms
                 WHERE video_progress.observed_at_ms < excluded.observed_at_ms"
        )
        .statement()
        .await?;

        Ok(())
    }
}

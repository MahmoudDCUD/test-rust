use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("video_progress", |table| {
            table.id();
            table.string("viewer_id").length(40);
            table.string("video_slug").length(64);
            table.integer("position_seconds");
            table.big_integer("observed_at_ms");
            table.unique(["viewer_id", "video_slug"]);
        })
        .await
}

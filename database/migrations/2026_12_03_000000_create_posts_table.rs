use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("posts", |table| {
            table.id();
            table.string("title").length(120);
            table.text("body");
            table.timestamps();

            table.index(["created_at", "id"]);
        })
        .await
}

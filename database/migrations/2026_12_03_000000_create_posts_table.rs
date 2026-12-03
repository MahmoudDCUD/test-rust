use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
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

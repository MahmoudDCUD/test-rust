use app::models::Note;
use laravel::testing::prelude::*;

#[laravel::test]
async fn a_note_can_be_created_read_updated_and_deleted(app: Application) -> laravel::Result<()> {
    app.post("/notes")
        .form([("title", "Shopping list"), ("body", "Tea and bread")])
        .follow_redirects()
        .await
        .assert_inertia()
        .component("Notes/Index")
        .equals("notes.data.0.title", "Shopping list")
        .equals("notes.data.0.body", "Tea and bread")
        .flash("notice", "Note added.");

    let note = Note::query()
        .filter(Note::title.eq("Shopping list"))
        .first_or_fail()
        .await?;
    let url = format!("/notes/{}", note.id);

    app.put(&url)
        .form([("title", "Updated list"), ("body", "Tea, bread, and milk")])
        .follow_redirects()
        .await
        .assert_inertia()
        .equals("notes.data.0.title", "Updated list")
        .equals("notes.data.0.body", "Tea, bread, and milk")
        .flash("notice", "Note saved.");

    app.assert_database_has(
        "notes",
        json!({ "id": note.id, "title": "Updated list", "body": "Tea, bread, and milk" }),
    )
    .await;

    app.delete(&url)
        .follow_redirects()
        .await
        .assert_inertia()
        .has_count("notes.data", 0)
        .flash("notice", "Note deleted.");

    app.assert_model_missing(&note).await;

    Ok(())
}

#[laravel::test]
async fn an_invalid_note_is_not_saved(app: Application) {
    let title = "a".repeat(121);

    app.post("/notes")
        .form([("title", title.as_str()), ("body", "   ")])
        .await
        .assert_invalid(&["title", "body"]);

    app.assert_database_empty("notes").await;
}

#[laravel::test]
async fn deleting_a_missing_note_returns_not_found(app: Application) {
    app.delete("/notes/1").await.assert_not_found();
}

use app::models::Post;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn a_guest_can_create_read_edit_and_delete_a_post(app: Application) -> laravel::Result<()> {
    let title = "A walk by the river";
    let body = "Morning fog.\n\n<em>Still quiet.</em>";

    app.get("/posts")
        .await
        .assert_inertia()
        .component("Posts/Index")
        .has_count("posts.data", 0);
    app.get("/posts/create")
        .await
        .assert_inertia()
        .component("Posts/Create");

    let created = app
        .post("/posts")
        .form([("title", title), ("body", body)])
        .follow_redirects()
        .await;

    let post = Post::query().filter(Post::title.eq(title)).first_or_fail().await?;
    let url = format!("/posts/{}", post.id);
    let edit_url = format!("{url}/edit");

    created
        .assert_inertia()
        .component("Posts/Show")
        .url(&url)
        .equals("post.id", post.id)
        .equals("post.title", title)
        .equals("post.body", body)
        .equals("post.created_at", post.created_at)
        .equals("post.updated_at", post.updated_at)
        .flash("notice", "Post created.");

    app.get("/posts")
        .await
        .assert_inertia()
        .component("Posts/Index")
        .has_count("posts.data", 1)
        .equals("posts.data.0.id", post.id)
        .equals("posts.data.0.title", title);
    app.get(&edit_url)
        .await
        .assert_inertia()
        .component("Posts/Edit")
        .equals("post.id", post.id)
        .equals("post.title", title)
        .equals("post.body", body);

    let updated_title = "An evening walk";
    let updated_body = "The air cleared by sunset.";
    app.travel(1.hours());

    app.put(&url)
        .form([("title", updated_title), ("body", updated_body)])
        .follow_redirects()
        .await
        .assert_inertia()
        .component("Posts/Show")
        .url(&url)
        .equals("post.title", updated_title)
        .equals("post.body", updated_body)
        .equals("post.created_at", post.created_at)
        .flash("notice", "Post updated.");

    let updated = Post::find_or_fail(post.id).await?;
    assert_eq!(updated.title, updated_title);
    assert_eq!(updated.body, updated_body);
    assert!(updated.updated_at > post.updated_at);

    app.delete(&url)
        .follow_redirects()
        .await
        .assert_inertia()
        .component("Posts/Index")
        .url("/posts")
        .has_count("posts.data", 0)
        .flash("notice", "Post deleted.");

    app.assert_model_missing(&post).await;
    app.get(&url).await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn invalid_post_input_is_rejected_on_create_and_update(app: Application) -> laravel::Result<()> {
    let long_title = "a".repeat(121);
    app.post("/posts")
        .from("/posts/create")
        .form([("title", long_title.as_str()), ("body", "   ")])
        .await
        .assert_redirect_back_with_errors(&["title", "body"]);

    app.assert_database_empty("posts").await;

    let post = create!(Post {
        title: "A saved draft",
        body: "The original body.",
    })
    .await?;
    let url = format!("/posts/{}", post.id);
    let edit_url = format!("{url}/edit");
    let long_body = "b".repeat(4001);

    app.put(&url)
        .from(&edit_url)
        .form([("title", "   "), ("body", long_body.as_str())])
        .await
        .assert_redirect_back_with_errors(&["title", "body"]);

    app.assert_database_has(
        "posts",
        json!({ "id": post.id, "title": post.title, "body": post.body }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn missing_posts_return_not_found(app: Application) {
    let url = "/posts/-1";

    app.get(url).await.assert_not_found();
    app.get("/posts/-1/edit").await.assert_not_found();
    app.put(url)
        .form([("title", "A title"), ("body", "A body")])
        .await
        .assert_not_found();
    app.delete(url).await.assert_not_found();
}

#[laravel::test]
async fn posts_are_paginated_by_creation_time_then_id(app: Application) -> laravel::Result<()> {
    app.freeze_second().travel(1.days());
    for number in 1..=10 {
        create!(Post {
            title: format!("Recent post {number}"),
            body: "Recent entry.",
        })
        .await?;
    }

    app.travel_back();
    create!(Post {
        title: "Older post",
        body: "This was written earlier.",
    })
    .await?;

    let first_page = app.get("/posts").await.assert_inertia();
    first_page
        .component("Posts/Index")
        .has_count("posts.data", 10)
        .equals("posts.prev_page_url", json!(null))
        .satisfies("posts.next_page_url", |url: String| url.ends_with("/posts?page=2"));
    for (index, number) in (1..=10).rev().enumerate() {
        first_page.equals(&format!("posts.data.{index}.title"), format!("Recent post {number}"));
    }

    app.get("/posts?page=2")
        .await
        .assert_inertia()
        .component("Posts/Index")
        .has_count("posts.data", 1)
        .equals("posts.data.0.title", "Older post")
        .satisfies("posts.prev_page_url", |url: String| url.ends_with("/posts?page=1"))
        .equals("posts.next_page_url", json!(null));

    Ok(())
}

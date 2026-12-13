use laravel::testing::prelude::*;

#[laravel::test]
async fn watch_progress_resumes_in_the_same_browser_and_is_private(app: Application) {
    let page = app.get("/videos/blue-hour").await;
    page.assert_cookie_present("video_viewer")
        .assert_inertia()
        .component("Videos/Show")
        .equals("video.slug", "blue-hour")
        .equals("progress", json!(null));
    let viewer = page.cookie("video_viewer").expect("the player issued a viewer cookie");

    app.put("/videos/blue-hour/progress")
        .with_cookies_from(&page)
        .json(json!({ "position_seconds": 17, "observed_at_ms": 100 }))
        .await
        .assert_no_content();

    app.get("/videos/blue-hour")
        .cookie("video_viewer", &viewer)
        .await
        .assert_inertia()
        .equals("progress.position_seconds", 17);
    app.get("/videos")
        .cookie("video_viewer", &viewer)
        .await
        .assert_inertia()
        .component("Videos/Index")
        .has_count("videos", 2)
        .equals("progress.blue-hour.position_seconds", 17)
        .missing("progress.amber-drift");
    app.get("/videos/amber-drift")
        .cookie("video_viewer", &viewer)
        .await
        .assert_inertia()
        .equals("progress", json!(null));
    app.get("/videos/blue-hour")
        .await
        .assert_inertia()
        .equals("progress", json!(null));
}

#[laravel::test]
async fn a_newer_seek_can_move_progress_back_without_stale_writes_overwriting_it(app: Application) {
    let page = app.get("/videos/blue-hour").await;

    for (position, observation) in [(36, 100), (12, 102), (38, 101), (38, 101)] {
        app.put("/videos/blue-hour/progress")
            .with_cookies_from(&page)
            .json(json!({ "position_seconds": position, "observed_at_ms": observation }))
            .await
            .assert_no_content();
    }

    app.get("/videos/blue-hour")
        .with_cookies_from(&page)
        .await
        .assert_inertia()
        .equals("progress.position_seconds", 12)
        .equals("progress.observed_at_ms", 102);
    app.assert_database_count("video_progress", 1).await;
}

#[laravel::test]
async fn unknown_videos_and_invalid_progress_are_rejected(app: Application) {
    let page = app.get("/videos/blue-hour").await;

    app.get("/videos/missing").await.assert_not_found();
    app.put("/videos/missing/progress")
        .with_cookies_from(&page)
        .json(json!({ "position_seconds": 3, "observed_at_ms": 100 }))
        .await
        .assert_not_found();
    app.put("/videos/blue-hour/progress")
        .json(json!({ "position_seconds": 3, "observed_at_ms": 100 }))
        .await
        .assert_forbidden();
    for (position, observation, field) in [
        (-1, 100, "position_seconds"),
        (46, 100, "position_seconds"),
        (5, 0, "observed_at_ms"),
    ] {
        app.put("/videos/blue-hour/progress")
            .with_cookies_from(&page)
            .json(json!({ "position_seconds": position, "observed_at_ms": observation }))
            .await
            .assert_invalid(&[field]);
    }
    app.assert_database_empty("video_progress").await;
}

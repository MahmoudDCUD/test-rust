use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::Post;

#[laravel::input(fills = Post)]
#[validate(anyone)]
pub struct PostInput {
    #[validate(required, max_length(120))]
    pub title: String,
    #[validate(required, max_length(4000))]
    pub body: String,
}

pub async fn index() -> laravel::Result<Page> {
    let posts = Post::query()
        .order_by(Post::created_at.desc())
        .order_by(Post::id.desc())
        .simple_paginate(10)
        .await?;

    Ok(inertia::render("Posts/Index", props! { posts }))
}

pub async fn create() -> Page {
    inertia::render("Posts/Create", ())
}

pub async fn store(Valid(input): Valid<PostInput>) -> laravel::Result<Redirect> {
    let post = create!(Post { ..input }).await?;
    inertia::flash("notice", "Post created.")?;

    Ok(redirect!(show, &post))
}

pub async fn show(post: Post) -> Page {
    inertia::render("Posts/Show", props! { post })
}

pub async fn edit(post: Post) -> Page {
    inertia::render("Posts/Edit", props! { post })
}

pub async fn update(mut post: Post, Valid(input): Valid<PostInput>) -> laravel::Result<Redirect> {
    update!(post { ..input }).await?;
    inertia::flash("notice", "Post updated.")?;

    Ok(redirect!(show, &post))
}

pub async fn destroy(post: Post) -> laravel::Result<Redirect> {
    post.delete().await?;
    inertia::flash("notice", "Post deleted.")?;

    Ok(redirect!(index))
}

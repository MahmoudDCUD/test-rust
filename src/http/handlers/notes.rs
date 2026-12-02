use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::Note;

#[laravel::input(fills = Note)]
#[validate(anyone)]
pub struct NoteInput {
    #[validate(required, max_length(120))]
    pub title: String,
    #[validate(required, max_length(4000))]
    pub body: String,
}

pub async fn index() -> laravel::Result<Page> {
    let notes = Note::query().order_by(Note::id.desc()).simple_paginate(10).await?;

    Ok(inertia::render("Notes/Index", props! { notes }))
}

pub async fn store(Valid(input): Valid<NoteInput>) -> laravel::Result<Redirect> {
    create!(Note { ..input }).await?;
    inertia::flash("notice", "Note added.")?;

    Ok(redirect!(index))
}

pub async fn update(mut note: Note, Valid(input): Valid<NoteInput>) -> laravel::Result<Redirect> {
    update!(note { ..input }).await?;
    inertia::flash("notice", "Note saved.")?;

    Ok(redirect!(index))
}

pub async fn destroy(note: Note) -> laravel::Result<Redirect> {
    note.delete().await?;
    inertia::flash("notice", "Note deleted.")?;

    Ok(redirect!(index))
}

import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

interface Note {
    id: number;
    title: string;
    body: string;
    updated_at: string;
}

interface Props {
    notes: {
        data: Note[];
        prev_page_url: string | null;
        next_page_url: string | null;
    };
}

const noteDate = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
const textField =
    'w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 placeholder:text-stone-500 focus:border-emerald-800 focus:outline-2 focus:outline-emerald-800 aria-invalid:border-red-700';
const secondaryAction =
    'rounded-md px-2.5 py-1.5 text-sm font-medium text-emerald-950 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-800';

export default function NotesIndex({ notes }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const editingNote = notes.data.find((note) => note.id === editingId);
    const { notice } = usePage().flash;

    return (
        <div className="min-h-screen bg-notes-background text-stone-900">
            <Head title="Notes" />
            <header className="border-b border-stone-200 bg-notes-paper/60">
                <div className="mx-auto max-w-5xl px-5 py-4 sm:px-8">
                    <Link href="/" className={secondaryAction}>
                        <span aria-hidden="true">← </span>Welcome
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-5 py-9 sm:px-8 sm:py-12">
                <h1 className="font-serif text-6xl leading-none tracking-tight text-emerald-950 sm:text-7xl">Notes</h1>

                <div className="mt-8 grid items-start gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
                    <section
                        aria-labelledby="editor-heading"
                        className="rounded-2xl border border-stone-200 bg-notes-paper p-5 shadow-sm sm:p-6"
                    >
                        <NoteEditor
                            key={editingNote?.id ?? 'new'}
                            note={editingNote}
                            onDone={() => setEditingId(null)}
                        />
                    </section>

                    <section aria-labelledby="notes-heading" className="flex min-w-0 flex-col gap-4">
                        <div>
                            <h2 id="notes-heading" className="font-serif text-3xl text-emerald-950">
                                Saved notes
                            </h2>
                            <div role="status">
                                {typeof notice === 'string' && (
                                    <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
                                        {notice}
                                    </p>
                                )}
                            </div>
                        </div>

                        {notes.data.length === 0 ? (
                            <p className="rounded-2xl border border-dashed border-stone-300 px-5 py-10 text-center text-sm text-stone-600">
                                {notes.prev_page_url ? 'No notes on this page.' : 'Your saved notes will appear here.'}
                            </p>
                        ) : (
                            <ul className="flex flex-col gap-3">
                                {notes.data.map((note) => (
                                    <li key={note.id}>
                                        <NoteCard
                                            note={note}
                                            editing={editingId === note.id}
                                            onEdit={() => setEditingId(note.id)}
                                        />
                                    </li>
                                ))}
                            </ul>
                        )}

                        {(notes.prev_page_url || notes.next_page_url) && (
                            <nav aria-label="Notes pages" className="flex justify-between gap-3">
                                {notes.prev_page_url && (
                                    <Link href={notes.prev_page_url} className={secondaryAction}>
                                        Previous
                                    </Link>
                                )}
                                {notes.next_page_url && (
                                    <Link href={notes.next_page_url} className={`ml-auto ${secondaryAction}`}>
                                        Next
                                    </Link>
                                )}
                            </nav>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

function NoteEditor({ note, onDone }: { note?: Note; onDone: () => void }) {
    const titleField = useRef<HTMLInputElement>(null);
    const isEditing = note !== undefined;

    useEffect(() => {
        if (isEditing) titleField.current?.focus();
    }, [isEditing]);

    return (
        <>
            <h2 id="editor-heading" className="mb-5 font-serif text-3xl text-emerald-950">
                {isEditing ? 'Edit note' : 'New note'}
            </h2>
            <Form
                action={note ? `/notes/${note.id}` : '/notes'}
                method={isEditing ? 'put' : 'post'}
                resetOnSuccess
                onSuccess={onDone}
            >
                {({ errors, processing }) => (
                    <fieldset disabled={processing} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="note-title" className="text-sm font-medium">
                                Title
                            </label>
                            <input
                                ref={titleField}
                                id="note-title"
                                name="title"
                                defaultValue={note?.title}
                                maxLength={120}
                                required
                                className={textField}
                                aria-invalid={Boolean(errors.title)}
                                aria-describedby={errors.title ? 'note-title-error' : undefined}
                            />
                            {errors.title && (
                                <p id="note-title-error" className="text-sm text-red-800">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="note-body" className="text-sm font-medium">
                                Note
                            </label>
                            <textarea
                                id="note-body"
                                name="body"
                                defaultValue={note?.body}
                                maxLength={4000}
                                rows={5}
                                required
                                className={`${textField} resize-y`}
                                aria-invalid={Boolean(errors.body)}
                                aria-describedby={errors.body ? 'note-body-error' : undefined}
                            />
                            {errors.body && (
                                <p id="note-body-error" className="text-sm text-red-800">
                                    {errors.body}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="submit"
                                className="rounded-lg bg-emerald-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-950 disabled:opacity-60"
                            >
                                {processing ? 'Saving…' : isEditing ? 'Save changes' : 'Add note'}
                            </button>
                            {isEditing && (
                                <button type="button" onClick={onDone} className={secondaryAction}>
                                    Cancel
                                </button>
                            )}
                        </div>
                    </fieldset>
                )}
            </Form>
        </>
    );
}

function NoteCard({ note, editing, onEdit }: { note: Note; editing: boolean; onEdit: () => void }) {
    return (
        <article className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-notes-paper p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="min-w-0 text-lg font-semibold break-words">{note.title}</h3>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={onEdit}
                        disabled={editing}
                        aria-label={`Edit ${note.title}`}
                        className={`${secondaryAction} disabled:opacity-55`}
                    >
                        Edit
                    </button>
                    <Form
                        action={`/notes/${note.id}`}
                        method="delete"
                        onBefore={() => window.confirm(`Delete “${note.title}”?`)}
                    >
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing}
                                aria-label={`Delete ${note.title}`}
                                className="rounded-md px-2.5 py-1.5 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-800 disabled:opacity-55"
                            >
                                Delete
                            </button>
                        )}
                    </Form>
                </div>
            </div>
            <p className="text-sm leading-relaxed break-words whitespace-pre-wrap text-stone-700">{note.body}</p>
            <time dateTime={note.updated_at} className="text-xs text-stone-600">
                Updated {noteDate.format(new Date(note.updated_at))}
            </time>
        </article>
    );
}

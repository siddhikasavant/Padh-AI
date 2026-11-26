
'use client';

import React, { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/AppIcon';
import { supabase } from '@/lib/supabase';

const semesters = [
  'All',
  'Sem 1',
  'Sem 2',
  'Sem 3',
  'Sem 4',
  'Sem 5',
  'Sem 6',
];

type Note = {
  id: string;
  title: string;
  subject: string;
  sem: string;
  file_url: string | null;
};

type FormattedNote = {
  id: string;
  title: string;
  subject: string;
  sem: string;
  contributor: string;
  pages: number;
  color: 'primary' | 'accent';
  pdf: string;
};

export default function NotesGrid() {
  const [notes, setNotes] = useState<FormattedNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSem, setActiveSem] = useState('All');
  const [search, setSearch] = useState('');

  const gridRef = useRef<HTMLDivElement>(null);

  // Fetch notes from Supabase
  useEffect(() => {
    async function fetchNotes() {
      try {
        setLoading(true);
        setError('');

        const { data, error } = await supabase
          .from('notes')
          .select('id, title, subject, sem, file_url')
          .order('title', { ascending: true });

        if (error) {
          throw error;
        }

        const formattedNotes: FormattedNote[] = (
          (data ?? []) as Note[]
        ).map((note, index) => ({
          id: note.id,
          title: note.title,
          subject: note.subject,
          sem: String(note.sem).startsWith('Sem')
            ? String(note.sem)
            : `Sem ${note.sem}`,
          contributor: 'Padh AI',
          pages: 1,
          color: index % 2 === 0 ? 'primary' : 'accent',
          pdf: note.file_url || '',
        }));

        console.log('Supabase notes loaded:', formattedNotes);

        setNotes(formattedNotes);
      } catch (err) {
        console.error('Supabase notes error:', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load notes.'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchNotes();
  }, []);

  // Search and semester filtering
  const filtered = notes.filter((note) => {
    const matchSem =
      activeSem === 'All' || note.sem === activeSem;

    const matchSearch =
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.subject.toLowerCase().includes(search.toLowerCase());

    return matchSem && matchSearch;
  });

  // Card animations
  useEffect(() => {
    const el = gridRef.current;

    if (!el) return;

    const cards = el.querySelectorAll('.note-card');

    cards.forEach((card, index) => {
      const element = card as HTMLElement;

      element.style.opacity = '0';
      element.style.transform = 'translateY(16px)';

      const timeout = window.setTimeout(() => {
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
        element.style.transition =
          'opacity .4s ease, transform .4s cubic-bezier(.16,1,.3,1)';
      }, index * 50);

      return () => window.clearTimeout(timeout);
    });
  }, [activeSem, search, notes]);

  return (
    <section className="pb-24 max-w-7xl mx-auto px-5 sm:px-6">

      {/* Filters */}

      <div className="mb-10 space-y-4">

        {/* Search */}

        <div className="search-glow glass-light rounded-xl p-1 flex items-center gap-2 border border-border max-w-md">

          <div className="flex items-center justify-center w-9 h-9 shrink-0">
            <Icon
              name="MagnifyingGlassIcon"
              size={16}
              className="text-muted-foreground"
            />
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none py-2"
          />

        </div>

        {/* Semester filters */}

        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">

          {semesters.map((sem) => (

            <button
              key={sem}
              onClick={() => setActiveSem(sem)}
              className={`tag-pill text-xs shrink-0 cursor-pointer transition-all duration-200 ${
                activeSem === sem
                  ? 'active-filter'
                  : 'inactive-filter'
              }`}
              style={{ padding: '6px 14px' }}
            >
              {sem}
            </button>

          ))}

        </div>

      </div>

      {/* Count */}

      <p className="text-sm text-muted-foreground mb-8">

        {loading
          ? 'Loading notes...'
          : `${filtered.length} note${filtered.length !== 1 ? 's' : ''} found`}

      </p>

      {/* Error message */}

      {error && (
        <div className="text-center py-10">
          <p className="text-red-500 text-sm">
            Unable to load notes: {error}
          </p>
        </div>
      )}

      {/* Notes grid */}

      <div
        ref={gridRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
      >

        {filtered.map((note) => (

          <div
            key={note.id}
            className="note-card gradient-border card-hover rounded-3xl overflow-hidden flex flex-col group"
            style={{
              background: 'var(--card)',
            }}
          >

            {/* Preview */}

            <div
              className="note-card-img h-36 flex items-center justify-center relative overflow-hidden"
              style={{
                background:
                  note.color === 'primary'
                    ? 'linear-gradient(135deg, rgba(59,130,246,.12), rgba(59,130,246,.04))'
                    : 'linear-gradient(135deg, rgba(139,92,246,.12), rgba(139,92,246,.04))',
              }}
            >

              {[0, 1, 2, 3, 4].map((line) => (

                <div
                  key={line}
                  className="absolute left-8 right-8 h-px"
                  style={{
                    top: `${28 + line * 18}px`,
                    background:
                      note.color === 'primary'
                        ? `rgba(59,130,246,${0.15 - line * 0.02})`
                        : `rgba(139,92,246,${0.15 - line * 0.02})`,
                    width: line % 2 === 0 ? '70%' : '50%',
                  }}
                />

              ))}

              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{
                  background:
                    note.color === 'primary'
                      ? 'rgba(59,130,246,.15)'
                      : 'rgba(139,92,246,.15)',
                }}
              >

                <Icon
                  name="DocumentIcon"
                  size={22}
                  className={
                    note.color === 'primary'
                      ? 'text-primary'
                      : 'text-accent'
                  }
                />

              </div>

              <span
                className="absolute top-3 right-3 tag-pill text-xs"
                style={{
                  background:
                    note.color === 'primary'
                      ? 'rgba(59,130,246,.15)'
                      : 'rgba(139,92,246,.15)',
                }}
              >
                PDF
              </span>

            </div>

            {/* Card content */}

            <div className="p-5 flex flex-col flex-1 gap-3">

              <div>

                <div className="flex items-center gap-2 mb-2">

                  <span className="tag-pill tag-white text-xs">
                    {note.sem}
                  </span>

                  <span className="text-xs text-muted-foreground">
                    {note.subject}
                  </span>

                </div>

                <h3 className="card-title text-foreground leading-snug line-clamp-2">
                  {note.title}
                </h3>

              </div>

              {/* Contributor + Pages */}

              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-auto">

                <div className="flex items-center gap-1">

                  <Icon
                    name="UserIcon"
                    size={12}
                  />

                  <span>
                    {note.contributor}
                  </span>

                </div>

                <span>·</span>

                <span>
                  {note.pages}p
                </span>

              </div>

              {/* Buttons */}

              <div className="flex items-center gap-2 pt-3 border-t border-border">

                <a
                  href={note.pdf || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!note.pdf) {
                      e.preventDefault();
                    }
                  }}
                  aria-disabled={!note.pdf}
                  className={`btn-primary flex-1 py-2.5 text-xs flex items-center justify-center gap-1.5 ${
                    !note.pdf ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >

                  <Icon
                    name="ArrowDownTrayIcon"
                    size={14}
                  />

                  Download

                </a>

                <a
                  href={note.pdf || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!note.pdf) {
                      e.preventDefault();
                    }
                  }}
                  aria-label={`View ${note.title}`}
                  aria-disabled={!note.pdf}
                  className={`btn-secondary w-10 h-10 flex items-center justify-center rounded-xl shrink-0 ${
                    !note.pdf ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >

                  <Icon
                    name="EyeIcon"
                    size={14}
                  />

                </a>

              </div>

            </div>

          </div>

        ))}

      </div>

      {/* Empty state */}

      {!loading && !error && filtered.length === 0 && (

        <div className="text-center py-24">

          <p className="text-muted-foreground text-sm">
            No notes found.
          </p>

        </div>

      )}

    </section>
  );
}

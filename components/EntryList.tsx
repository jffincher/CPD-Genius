import React, { useMemo, useState } from 'react';
import { CPDEntry, Category } from '../types';
import { FileText, Trash2, Edit2, Search, Plus } from 'lucide-react';

interface EntryListProps {
  entries: CPDEntry[];
  onDelete: (id: string) => void;
  onEdit: (entry: CPDEntry) => void;
  onLogActivity: () => void;
}

const formatDisplayDate = (iso: string) => {
  const date = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const EntryList: React.FC<EntryListProps> = ({ entries, onDelete, onEdit, onLogActivity }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...entries]
      .filter((entry) => {
        const matchesCategory = categoryFilter === 'all' || entry.category === categoryFilter;
        const matchesQuery =
          !q ||
          entry.title.toLowerCase().includes(q) ||
          entry.description.toLowerCase().includes(q) ||
          (entry.reflection && entry.reflection.toLowerCase().includes(q)) ||
          entry.category.toLowerCase().includes(q) ||
          entry.type.toLowerCase().includes(q);
        return matchesCategory && matchesQuery;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [entries, searchQuery, categoryFilter]);

  const totalFilteredHours = useMemo(() => {
    const mins = filteredEntries.reduce((sum, e) => sum + e.durationMinutes, 0);
    return (mins / 60).toFixed(1);
  }, [filteredEntries]);

  if (entries.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg py-20 px-6 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-slate-100 text-slate-400 mb-4">
          <FileText size={22} />
        </div>
        <h2 className="font-display text-lg font-semibold text-slate-900">No entries recorded yet</h2>
        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
          Start logging courses, reading, conferences, or project work to build your compliance record.
        </p>
        <button
          onClick={onLogActivity}
          className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#0f172a] text-white text-xs font-medium hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Plus size={14} />
          <span>Log First Entry</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">Activity Log</h2>
          <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
            {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'} · {totalFilteredHours} hrs shown
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search activities..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-md focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15 outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15 outline-none"
          >
            <option value="all">All Categories</option>
            {Object.values(Category).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Ledger Container */}
      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden">
        {filteredEntries.length === 0 ? (
          <div className="py-12 px-6 text-center text-sm text-slate-500">
            No activities match your current filter.
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <article
              key={entry.id}
              className="p-5 sm:p-6 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {entry.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5 text-xs text-slate-500">
                    <span className="font-mono tabular-nums text-slate-700">
                      {formatDisplayDate(entry.date)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-700">
                      {entry.durationMinutes} min ({(entry.durationMinutes / 60).toFixed(1)} hrs)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.type}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => onEdit(entry)}
                    className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                    title="Edit entry"
                    aria-label={`Edit ${entry.title}`}
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => onDelete(entry.id)}
                    className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                    title="Delete entry"
                    aria-label={`Delete ${entry.title}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {(entry.description || entry.reflection) && (
                <div className="mt-3.5 space-y-2.5">
                  {entry.description && (
                    <p className="text-sm text-slate-600 leading-relaxed max-w-4xl">
                      {entry.description}
                    </p>
                  )}
                  {entry.reflection && (
                    <div className="pt-2.5 border-t border-slate-100 max-w-4xl">
                      <span className="text-xs font-semibold text-slate-500 block mb-1">
                        Reflection
                      </span>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {entry.reflection}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
};

export default EntryList;
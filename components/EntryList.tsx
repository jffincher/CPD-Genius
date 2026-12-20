import React from 'react';
import { CPDEntry } from '../types';
import { Clock, Calendar, Tag, FileText, Trash2, Edit2 } from 'lucide-react';

interface EntryListProps {
  entries: CPDEntry[];
  onDelete: (id: string) => void;
  onEdit: (entry: CPDEntry) => void;
}

const EntryList: React.FC<EntryListProps> = ({ entries, onDelete, onEdit }) => {
  if (entries.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4">
          <FileText className="text-slate-300" size={32} />
        </div>
        <h3 className="text-lg font-medium text-slate-900">No entries yet</h3>
        <p className="text-slate-500">Start logging your professional development today.</p>
      </div>
    );
  }

  // Sort by date desc
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-4 animate-fade-in">
      {sortedEntries.map((entry) => (
        <div key={entry.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:border-blue-100 transition-colors group">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg text-slate-800">{entry.title}</h3>
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <Calendar size={14} />
                  {new Date(entry.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {entry.durationMinutes} min
                </span>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs">
                  <Tag size={12} />
                  {entry.category}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs border border-blue-100">
                  {entry.type}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
               <button 
                 onClick={() => onEdit(entry)}
                 className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                 title="Edit"
               >
                 <Edit2 size={18} />
               </button>
               <button 
                 onClick={() => onDelete(entry.id)}
                 className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                 title="Delete"
               >
                 <Trash2 size={18} />
               </button>
            </div>
          </div>
          
          {(entry.description || entry.reflection) && (
            <div className="mt-4 pt-4 border-t border-slate-50 space-y-3">
              {entry.description && (
                <p className="text-slate-600 text-sm leading-relaxed">
                  {entry.description}
                </p>
              )}
              {entry.reflection && (
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <p className="text-slate-700 text-xs font-semibold uppercase mb-1">Reflection</p>
                  <p className="text-slate-600 text-sm italic">
                    "{entry.reflection}"
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default EntryList;
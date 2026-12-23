import React, { useState } from 'react';
import { CPDEntry, Category, ActivityType } from '../types';
import { Sparkles, Loader2, Save, X, AlertCircle } from 'lucide-react';
import { parseRawActivity, generateReflection } from '../services/gemini';

interface EntryFormProps {
  onSave: (entry: CPDEntry) => void;
  onCancel: () => void;
  initialData?: CPDEntry;
}

const EntryForm: React.FC<EntryFormProps> = ({ onSave, onCancel, initialData }) => {
  const [smartLoading, setSmartLoading] = useState(false);
  const [reflectionLoading, setReflectionLoading] = useState(false);
  const [rawInput, setRawInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSmartInput, setShowSmartInput] = useState(!initialData);

  const [formData, setFormData] = useState<Partial<CPDEntry>>(
    initialData || {
      title: '',
      date: new Date().toISOString().split('T')[0],
      durationMinutes: 60,
      category: Category.TECHNICAL,
      type: ActivityType.COURSE,
      description: '',
      reflection: '',
    }
  );

  const handleSmartParse = async () => {
    if (!rawInput.trim()) return;
    setSmartLoading(true);
    setErrorMessage(null);
    try {
      const parsed = await parseRawActivity(rawInput);
      if (parsed) {
        setFormData((prev) => ({
          ...prev,
          title: parsed.title || prev.title,
          date: parsed.date || prev.date,
          durationMinutes: parsed.durationMinutes || prev.durationMinutes,
          category: parsed.category || prev.category,
          type: parsed.type || prev.type,
          description: parsed.description || prev.description,
        }));
        setShowSmartInput(false);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not parse the description. Please try again or complete the form manually.'
      );
    } finally {
      setSmartLoading(false);
    }
  };

  const handleGenerateReflection = async () => {
    if (!formData.title?.trim() || !formData.description?.trim()) {
      setErrorMessage('Please enter a title and description before generating a reflection.');
      return;
    }
    setReflectionLoading(true);
    setErrorMessage(null);
    try {
      const reflection = await generateReflection({
        title: formData.title,
        category: formData.category as string,
        type: formData.type as string,
        description: formData.description,
      });
      setFormData((prev) => ({ ...prev, reflection }));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate a reflection right now.'
      );
    } finally {
      setReflectionLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.date || !formData.durationMinutes) return;

    const entry: CPDEntry = {
      id: initialData?.id || Math.random().toString(36).slice(2, 11),
      title: formData.title,
      date: formData.date,
      durationMinutes: Number(formData.durationMinutes),
      category: formData.category as Category,
      type: formData.type as ActivityType,
      description: formData.description || '',
      reflection: formData.reflection || '',
      createdAt: initialData?.createdAt || Date.now(),
    };
    onSave(entry);
  };

  const inputClasses =
    'w-full border border-slate-300 rounded-md px-3.5 py-2.5 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15 outline-none transition-colors';

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden animate-fade-in">
      {/* Form Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {initialData ? 'Edit Activity Record' : 'Log CPD Activity'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Document learning outcomes, duration, and reflection for audit readiness.
          </p>
        </div>
        <button
          onClick={onCancel}
          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
          aria-label="Close form"
        >
          <X size={18} />
        </button>
      </div>

      {/* Optional Quick Import Strip */}
      {showSmartInput && (
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Quick Import from Notes
              </label>
              <input
                type="text"
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder='e.g. "Attended a 2-hour webinar on highway safety audits yesterday"'
                className="w-full border border-slate-300 rounded-md px-3.5 py-2 text-sm bg-white focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15 outline-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSmartParse();
                  }
                }}
              />
            </div>
            <button
              type="button"
              onClick={handleSmartParse}
              disabled={smartLoading || !rawInput.trim()}
              className="sm:self-end inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#1e3a5f] text-white text-xs font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {smartLoading ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />}
              <span>Auto-Fill</span>
            </button>
          </div>
        </div>
      )}

      <div className="p-6">
        {errorMessage && (
          <div className="mb-5 flex items-start gap-2.5 px-4 py-3 rounded-md border border-red-200 bg-red-50 text-sm text-red-800">
            <AlertCircle size={16} className="text-red-600 mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Activity Title
              </label>
              <input
                required
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className={inputClasses}
                placeholder="e.g. Structural Fire Safety Seminar"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">Date</label>
              <input
                required
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className={`${inputClasses} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Duration (Minutes)
              </label>
              <input
                required
                type="number"
                min="1"
                value={formData.durationMinutes}
                onChange={(e) =>
                  setFormData({ ...formData, durationMinutes: parseInt(e.target.value, 10) || 0 })
                }
                className={`${inputClasses} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as Category })}
                className={inputClasses}
              >
                {Object.values(Category).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Activity Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as ActivityType })}
                className={inputClasses}
              >
                {Object.values(ActivityType).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1.5">
              Description / Supporting Evidence
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={inputClasses}
              placeholder="Summarize topics covered, provider, or reference links."
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Reflective Statement
              </label>
              <button
                type="button"
                onClick={handleGenerateReflection}
                disabled={reflectionLoading}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1e3a5f] hover:text-[#0f172a] disabled:opacity-50 cursor-pointer"
              >
                {reflectionLoading ? (
                  <Loader2 className="animate-spin" size={12} />
                ) : (
                  <Sparkles size={12} />
                )}
                <span>Draft with AI</span>
              </button>
            </div>
            <textarea
              rows={3}
              value={formData.reflection}
              onChange={(e) => setFormData({ ...formData, reflection: e.target.value })}
              className={inputClasses}
              placeholder="Describe what you learned and how it applies to your professional practice."
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-[#0f172a] text-white text-xs font-medium hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Save size={14} />
              <span>Save Entry</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EntryForm;
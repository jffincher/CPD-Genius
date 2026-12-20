import React, { useState } from 'react';
import { CPDEntry, Category, ActivityType } from '../types';
import { Wand2, Loader2, Save, X } from 'lucide-react';
import { parseRawActivity, generateReflection } from '../services/gemini';
import { v4 as uuidv4 } from 'uuid'; // Actually we will use simple random ID for simplicity

interface EntryFormProps {
  onSave: (entry: CPDEntry) => void;
  onCancel: () => void;
  initialData?: CPDEntry;
}

const EntryForm: React.FC<EntryFormProps> = ({ onSave, onCancel, initialData }) => {
  const [loading, setLoading] = useState(false);
  const [smartLoading, setSmartLoading] = useState(false);
  const [reflectionLoading, setReflectionLoading] = useState(false);
  const [rawInput, setRawInput] = useState('');
  const [showSmartInput, setShowSmartInput] = useState(!initialData);

  const [formData, setFormData] = useState<Partial<CPDEntry>>(initialData || {
    title: '',
    date: new Date().toISOString().split('T')[0],
    durationMinutes: 60,
    category: Category.TECHNICAL,
    type: ActivityType.COURSE,
    description: '',
    reflection: ''
  });

  const handleSmartParse = async () => {
    if (!rawInput.trim()) return;
    setSmartLoading(true);
    try {
      const parsed = await parseRawActivity(rawInput);
      if (parsed) {
        setFormData(prev => ({
          ...prev,
          title: parsed.title || prev.title,
          date: parsed.date || prev.date,
          durationMinutes: parsed.durationMinutes || prev.durationMinutes,
          category: parsed.category || prev.category,
          type: parsed.type || prev.type,
          description: parsed.description || prev.description
        }));
        setShowSmartInput(false);
      }
    } catch (e) {
      alert("Could not parse text. Please try again or fill manually.");
    } finally {
      setSmartLoading(false);
    }
  };

  const handleGenerateReflection = async () => {
    if (!formData.title || !formData.description) {
      alert("Please fill in the title and description first.");
      return;
    }
    setReflectionLoading(true);
    try {
      const reflection = await generateReflection({
        title: formData.title,
        category: formData.category as string,
        type: formData.type as string,
        description: formData.description
      });
      setFormData(prev => ({ ...prev, reflection }));
    } catch (e) {
      console.error(e);
    } finally {
      setReflectionLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.date || !formData.durationMinutes) return;

    const entry: CPDEntry = {
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      title: formData.title,
      date: formData.date,
      durationMinutes: Number(formData.durationMinutes),
      category: formData.category as Category,
      type: formData.type as ActivityType,
      description: formData.description || '',
      reflection: formData.reflection || '',
      createdAt: initialData?.createdAt || Date.now()
    };
    onSave(entry);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden animate-fade-in">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <h2 className="text-xl font-bold text-slate-800">{initialData ? 'Edit Entry' : 'New CPD Entry'}</h2>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
          <X size={24} />
        </button>
      </div>

      <div className="p-6">
        {showSmartInput && (
          <div className="mb-8 bg-blue-50 p-6 rounded-xl border border-blue-100">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                <Wand2 size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 mb-2">Smart Import</h3>
                <p className="text-sm text-blue-700 mb-3">
                  Paste a description of your activity (e.g., "Attended a 2-hour webinar on Advanced React patterns yesterday") and we'll fill the form for you.
                </p>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={rawInput}
                    onChange={(e) => setRawInput(e.target.value)}
                    placeholder="Describe your activity..."
                    className="flex-1 border border-blue-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleSmartParse()}
                  />
                  <button 
                    onClick={handleSmartParse}
                    disabled={smartLoading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    {smartLoading ? <Loader2 className="animate-spin" size={18} /> : 'Magic Fill'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Title</label>
              <input
                required
                type="text"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. Advanced TypeScript Workshop"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Date</label>
              <input
                required
                type="date"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Duration (Minutes)</label>
              <input
                required
                type="number"
                min="1"
                value={formData.durationMinutes}
                onChange={e => setFormData({...formData, durationMinutes: parseInt(e.target.value)})}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value as Category})}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
              >
                {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Activity Type</label>
              <select
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value as ActivityType})}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
              >
                {Object.values(ActivityType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Description / Evidence</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="What did you do? Provide links or summary."
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-slate-700">Reflection</label>
              <button
                type="button"
                onClick={handleGenerateReflection}
                disabled={reflectionLoading}
                className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium"
              >
                {reflectionLoading ? <Loader2 className="animate-spin" size={12} /> : <Wand2 size={12} />}
                AI Generate
              </button>
            </div>
            <textarea
              rows={3}
              value={formData.reflection}
              onChange={e => setFormData({...formData, reflection: e.target.value})}
              className="w-full border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="What did you learn? How will you apply it?"
            />
          </div>

          <div className="pt-4 flex gap-4 justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 rounded-lg text-slate-600 font-medium hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg shadow-blue-200"
            >
              <Save size={18} />
              Save Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EntryForm;
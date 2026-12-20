import React, { useState, useEffect, useMemo } from 'react';
import { CPDEntry, UserGoal, UserProfile, ViewState } from './types';
import { getEntries, saveEntries, getGoal, saveGoal, getProfile, saveProfile } from './services/storage';
import { getInstitutionById } from './data/institutions';
import { generateInstitutionPDF } from './services/pdfExport';
import { LayoutDashboard, Plus, List, GraduationCap, Building2, Download } from 'lucide-react';
import Dashboard from './components/Dashboard';
import EntryList from './components/EntryList';
import EntryForm from './components/EntryForm';
import InstitutionSettings from './components/InstitutionSettings';

const App: React.FC = () => {
  const [entries, setEntries] = useState<CPDEntry[]>([]);
  const [goal, setGoal] = useState<UserGoal>({ targetHours: 30, periodStart: '', periodEnd: '' });
  const [profile, setProfile] = useState<UserProfile>({
    institutionId: '',
    memberName: '',
    membershipNumber: '',
    roleTitle: '',
  });
  const [view, setView] = useState<ViewState>('dashboard');
  const [editingEntry, setEditingEntry] = useState<CPDEntry | undefined>(undefined);

  useEffect(() => {
    setEntries(getEntries());
    setGoal(getGoal());
    setProfile(getProfile());
  }, []);

  const selectedInstitution = useMemo(
    () => getInstitutionById(profile.institutionId),
    [profile.institutionId]
  );

  const handleUpdateProfile = (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    saveProfile(nextProfile);
  };

  const handleUpdateGoalTarget = (targetHours: number) => {
    const nextGoal: UserGoal = { ...goal, targetHours };
    setGoal(nextGoal);
    saveGoal(nextGoal);
  };

  const handleSaveEntry = (entry: CPDEntry) => {
    const isEdit = !!entries.find(e => e.id === entry.id);
    const newEntries = isEdit 
      ? entries.map(e => e.id === entry.id ? entry : e)
      : [...entries, entry];
    
    setEntries(newEntries);
    saveEntries(newEntries);
    setView('list');
    setEditingEntry(undefined);
  };

  const handleDeleteEntry = (id: string) => {
    if (window.confirm("Are you sure you want to delete this entry?")) {
      const newEntries = entries.filter(e => e.id !== id);
      setEntries(newEntries);
      saveEntries(newEntries);
    }
  };

  const handleEditEntry = (entry: CPDEntry) => {
    setEditingEntry(entry);
    setView('edit');
  };

  const renderContent = () => {
    switch (view) {
      case 'dashboard':
        return (
          <Dashboard
            entries={entries}
            goal={goal}
            profile={profile}
            institution={selectedInstitution}
            onOpenInstitution={() => setView('institution')}
          />
        );
      case 'list':
        return <EntryList entries={entries} onDelete={handleDeleteEntry} onEdit={handleEditEntry} />;
      case 'institution':
        return (
          <InstitutionSettings
            entries={entries}
            goal={goal}
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onUpdateGoalTarget={handleUpdateGoalTarget}
          />
        );
      case 'add':
      case 'edit':
        return (
          <EntryForm 
            onSave={handleSaveEntry} 
            onCancel={() => {
              setView('dashboard');
              setEditingEntry(undefined);
            }} 
            initialData={editingEntry}
          />
        );
      default:
        return (
          <Dashboard
            entries={entries}
            goal={goal}
            profile={profile}
            institution={selectedInstitution}
            onOpenInstitution={() => setView('institution')}
          />
        );
    }
  };

  const goalUnitLabel = selectedInstitution
    ? selectedInstitution.cpdUnit === 'credits'
      ? 'credits / year'
      : selectedInstitution.cpdUnit === 'PDH'
      ? 'PDH / year'
      : 'hrs / year'
    : 'hrs / year';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-800">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex-shrink-0 flex flex-col h-auto md:h-screen sticky top-0 z-10">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <GraduationCap size={24} />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-slate-600">
            CPD Genius
          </h1>
        </div>

        <nav className="p-4 space-y-2 flex-1">
          <button
            onClick={() => setView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              view === 'dashboard' 
                ? 'bg-blue-50 text-blue-700 shadow-sm shadow-blue-100' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>
          
          <button
            onClick={() => setView('list')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              view === 'list' 
                ? 'bg-blue-50 text-blue-700 shadow-sm shadow-blue-100' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <List size={20} />
            History
          </button>

          <button
            onClick={() => setView('institution')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              view === 'institution' 
                ? 'bg-blue-50 text-blue-700 shadow-sm shadow-blue-100' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Building2 size={20} />
            <span className="truncate">Institution & PDF</span>
            {selectedInstitution && (
              <span
                className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded text-white flex-shrink-0"
                style={{ backgroundColor: selectedInstitution.accentHex }}
              >
                {selectedInstitution.acronym}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setEditingEntry(undefined);
              setView('add');
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all mt-4 ${
              view === 'add' || view === 'edit'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                : 'bg-white border border-dashed border-slate-300 text-slate-500 hover:border-blue-400 hover:text-blue-600'
            }`}
          >
            <Plus size={20} />
            Log Activity
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-slate-500 uppercase">My Goal</h4>
              {selectedInstitution && (
                <span className="text-[11px] font-semibold text-slate-600">
                  {selectedInstitution.acronym}
                </span>
              )}
            </div>
            <div className="flex justify-between items-end">
               <span className="text-2xl font-bold text-slate-800">{goal.targetHours}</span>
               <span className="text-xs text-slate-400 mb-1">{goalUnitLabel}</span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
               <div 
                 className="h-full bg-blue-500 rounded-full" 
                 style={{ width: `${Math.min(100, (entries.reduce((a,c) => a + c.durationMinutes, 0) / 60 / (goal.targetHours || 1)) * 100)}%` }}
               ></div>
            </div>
            {selectedInstitution && (
              <button
                onClick={() =>
                  generateInstitutionPDF({
                    institution: selectedInstitution,
                    profile,
                    goal,
                    entries,
                  })
                }
                className="w-full mt-3 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors cursor-pointer"
              >
                <Download size={13} />
                Export {selectedInstitution.acronym} PDF
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="mb-8 flex justify-between items-center md:hidden">
          <h2 className="text-2xl font-bold text-slate-800">
            {view === 'dashboard'
              ? 'Overview'
              : view === 'list'
              ? 'Activity Log'
              : view === 'institution'
              ? 'Institution & PDF'
              : 'Entry Details'}
          </h2>
        </header>
        
        <div className="max-w-5xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
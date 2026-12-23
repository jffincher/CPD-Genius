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
import PWAInstallButton from './components/PWAInstallButton';
import OfflineIndicator from './components/OfflineIndicator';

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

  const totalHours = useMemo(() => {
    const mins = entries.reduce((acc, curr) => acc + curr.durationMinutes, 0);
    return Math.round((mins / 60) * 10) / 10;
  }, [entries]);

  const progressPct = useMemo(() => {
    if (goal.targetHours <= 0) return 0;
    return Math.min(100, (totalHours / goal.targetHours) * 100);
  }, [totalHours, goal.targetHours]);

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
    if (window.confirm('Are you sure you want to delete this entry?')) {
      const newEntries = entries.filter(e => e.id !== id);
      setEntries(newEntries);
      saveEntries(newEntries);
    }
  };

  const handleEditEntry = (entry: CPDEntry) => {
    setEditingEntry(entry);
    setView('edit');
  };

  const handleQuickExport = () => {
    if (!selectedInstitution) {
      setView('institution');
      return;
    }
    generateInstitutionPDF({
      institution: selectedInstitution,
      profile,
      goal,
      entries,
    });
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
            onLogActivity={() => {
              setEditingEntry(undefined);
              setView('add');
            }}
          />
        );
      case 'list':
        return (
          <EntryList
            entries={entries}
            onDelete={handleDeleteEntry}
            onEdit={handleEditEntry}
            onLogActivity={() => {
              setEditingEntry(undefined);
              setView('add');
            }}
          />
        );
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
            onLogActivity={() => {
              setEditingEntry(undefined);
              setView('add');
            }}
          />
        );
    }
  };

  const unitShort = selectedInstitution
    ? selectedInstitution.cpdUnit === 'credits'
      ? 'credits'
      : selectedInstitution.cpdUnit === 'PDH'
      ? 'PDH'
      : 'hrs'
    : 'hrs';

  const pageTitle =
    view === 'dashboard'
      ? 'Overview'
      : view === 'list'
      ? 'Activity Log'
      : view === 'institution'
      ? 'Institution & Export'
      : view === 'edit'
      ? 'Edit Entry'
      : 'Log Activity';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f5f6f8] text-slate-900">
      {/* Executive Dark Sidebar */}
      <aside className="w-full md:w-[252px] bg-[#0f172a] text-slate-200 flex-shrink-0 flex flex-col h-auto md:h-screen md:sticky md:top-0 z-20 border-b md:border-b-0 md:border-r border-slate-800">
        {/* Brand Zone */}
        <div className="px-6 py-5 border-b border-slate-800/90 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-white text-[#0f172a] flex items-center justify-center flex-shrink-0">
            <GraduationCap size={18} strokeWidth={2.2} />
          </div>
          <span className="font-display text-[17px] font-semibold tracking-tight text-white whitespace-nowrap">
            CPD Genius
          </span>
        </div>

        {/* Navigation */}
        <nav className="px-3 py-4 flex md:flex-col gap-1 overflow-x-auto md:overflow-x-visible flex-1">
          <button
            onClick={() => setView('dashboard')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'dashboard'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
            }`}
          >
            <LayoutDashboard size={17} />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setView('list')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'list'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
            }`}
          >
            <List size={17} />
            <span>Activity Log</span>
            {entries.length > 0 && (
              <span className="ml-auto font-mono tabular-nums text-[11px] text-slate-400">
                {entries.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setView('institution')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'institution'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
            }`}
          >
            <Building2 size={17} />
            <span>Institution &amp; PDF</span>
            {selectedInstitution && (
              <span className="ml-auto font-mono text-[11px] text-slate-300">
                {selectedInstitution.acronym}
              </span>
            )}
          </button>

          <div className="hidden md:block pt-3 mt-2 border-t border-slate-800/90">
            <button
              onClick={() => {
                setEditingEntry(undefined);
                setView('add');
              }}
              className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                view === 'add' || view === 'edit'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-[#0f172a] hover:bg-slate-100'
              }`}
            >
              <Plus size={16} strokeWidth={2.2} />
              <span>Log Activity</span>
            </button>
          </div>
        </nav>

        {/* Annual Target Summary */}
        <div className="hidden md:block px-5 py-5 border-t border-slate-800/90">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-xs font-medium text-slate-400">Annual Target</span>
            <span className="font-mono tabular-nums text-xs text-slate-300">
              {Math.round(progressPct)}%
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-xl font-semibold text-white">
              {totalHours.toFixed(1)}
            </span>
            <span className="font-mono tabular-nums text-xs text-slate-400">
              / {goal.targetHours} {unitShort}
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {selectedInstitution && (
            <button
              onClick={handleQuickExport}
              className="w-full mt-4 flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download size={13} />
              <span>Export {selectedInstitution.acronym} PDF</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-400 hidden sm:inline whitespace-nowrap">CPD Genius</span>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
            <h1 className="font-display font-semibold text-slate-900 truncate whitespace-nowrap">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            {selectedInstitution && view !== 'institution' && (
              <button
                onClick={handleQuickExport}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download size={14} />
                <span>Export PDF</span>
              </button>
            )}
            <button
              onClick={() => {
                setEditingEntry(undefined);
                setView('add');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0f172a] text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus size={14} strokeWidth={2.2} />
              <span>Log Activity</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>

      <OfflineIndicator />
    </div>
  );
};

export default App;
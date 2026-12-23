import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Search,
  Target,
} from 'lucide-react';
import { CPDEntry, Institution, InstitutionSector, UserGoal, UserProfile } from '../types';
import { INSTITUTIONS, getInstitutionById } from '../data/institutions';
import { generateInstitutionPDF } from '../services/pdfExport';

interface InstitutionSettingsProps {
  entries: CPDEntry[];
  goal: UserGoal;
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateGoalTarget: (targetHours: number) => void;
}

type SectorFilter = 'all' | InstitutionSector;
type PeriodFilter = 'all' | 'current_year' | 'custom';

const InstitutionSettings: React.FC<InstitutionSettingsProps> = ({
  entries,
  goal,
  profile,
  onUpdateProfile,
  onUpdateGoalTarget,
}) => {
  const [sectorFilter, setSectorFilter] = useState<SectorFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [customStart, setCustomStart] = useState(goal.periodStart || `${new Date().getFullYear()}-01-01`);
  const [customEnd, setCustomEnd] = useState(goal.periodEnd || `${new Date().getFullYear()}-12-31`);
  const [exporting, setExporting] = useState(false);
  const [lastExported, setLastExported] = useState<string | null>(null);
  const [goalSynced, setGoalSynced] = useState(false);

  const selectedInstitution = useMemo(
    () => getInstitutionById(profile.institutionId),
    [profile.institutionId]
  );

  const filteredInstitutions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INSTITUTIONS.filter((inst) => {
      const matchesSector = sectorFilter === 'all' || inst.sector === sectorFilter;
      const matchesQuery =
        !q ||
        inst.acronym.toLowerCase().includes(q) ||
        inst.name.toLowerCase().includes(q) ||
        inst.region.toLowerCase().includes(q) ||
        inst.framework.toLowerCase().includes(q);
      return matchesSector && matchesQuery;
    });
  }, [sectorFilter, searchQuery]);

  const engineeringCount = useMemo(
    () => INSTITUTIONS.filter((i) => i.sector === 'engineering').length,
    []
  );
  const medicalCount = useMemo(
    () => INSTITUTIONS.filter((i) => i.sector === 'medical').length,
    []
  );

  const filteredEntries = useMemo(() => {
    const currentYear = String(new Date().getFullYear());
    if (periodFilter === 'current_year') {
      return entries.filter((e) => e.date.startsWith(currentYear));
    }
    if (periodFilter === 'custom') {
      return entries.filter((e) => {
        if (customStart && e.date < customStart) return false;
        if (customEnd && e.date > customEnd) return false;
        return true;
      });
    }
    return entries;
  }, [entries, periodFilter, customStart, customEnd]);

  const filteredHours = useMemo(() => {
    const mins = filteredEntries.reduce((sum, e) => sum + e.durationMinutes, 0);
    return Math.round((mins / 60) * 10) / 10;
  }, [filteredEntries]);

  const handleSelectInstitution = (inst: Institution) => {
    onUpdateProfile({ ...profile, institutionId: inst.id });
    setLastExported(null);
    setGoalSynced(false);
  };

  const handleSyncGoal = () => {
    if (!selectedInstitution) return;
    onUpdateGoalTarget(selectedInstitution.annualTargetHours);
    setGoalSynced(true);
    setTimeout(() => setGoalSynced(false), 3000);
  };

  const handleDownloadPdf = () => {
    if (!selectedInstitution) return;
    setExporting(true);
    setLastExported(null);
    try {
      let periodLabel: string | undefined;
      if (periodFilter === 'current_year') {
        periodLabel = `Calendar Year ${new Date().getFullYear()}`;
      } else if (periodFilter === 'custom') {
        periodLabel = `${customStart || 'Start'} to ${customEnd || 'Present'}`;
      }

      const filename = generateInstitutionPDF({
        institution: selectedInstitution,
        profile,
        goal,
        entries: filteredEntries,
        periodLabel,
      });
      setLastExported(filename);
    } catch (error) {
      console.error('PDF export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  const inputClasses =
    'w-full border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15 outline-none transition-colors';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Heading */}
      <div>
        <h2 className="font-display text-xl font-semibold text-slate-900">
          Professional Institution &amp; PDF Export
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Select your engineering or medical body to align requirements and generate an audit-ready summary report.
        </p>
      </div>

      {/* Selected Institution Panel */}
      {selectedInstitution ? (
        <section className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div
            className="px-6 py-5 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            style={{ backgroundColor: selectedInstitution.accentHex }}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-white/80">
                <span>
                  {selectedInstitution.sector === 'medical' ? 'Medical & Healthcare' : 'Engineering'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedInstitution.region}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedInstitution.cycleLength}</span>
              </div>
              <h3 className="font-display text-xl font-semibold mt-1 text-white">
                {selectedInstitution.acronym} — {selectedInstitution.name}
              </h3>
              <p className="text-sm text-white/85 mt-0.5">{selectedInstitution.framework}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={selectedInstitution.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-white/30 text-white text-xs font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <ExternalLink size={14} />
                <span>Official Site</span>
              </a>
              <button
                onClick={handleDownloadPdf}
                disabled={exporting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold transition-colors disabled:opacity-70 whitespace-nowrap cursor-pointer"
              >
                {exporting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Download size={14} />
                    <span>Download PDF Summary</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {lastExported && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                <span>
                  Downloaded <span className="font-mono font-medium">{lastExported}</span>.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Requirements List */}
              <div className="lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    Compliance Requirements Included in Report
                  </h4>
                  {goal.targetHours !== selectedInstitution.annualTargetHours && !goalSynced && (
                    <button
                      onClick={handleSyncGoal}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1e3a5f] hover:underline cursor-pointer"
                    >
                      <Target size={13} />
                      <span>
                        Sync target to {selectedInstitution.annualTargetHours} {selectedInstitution.cpdUnit}/yr
                      </span>
                    </button>
                  )}
                  {goalSynced && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <Check size={13} />
                      <span>Target updated</span>
                    </span>
                  )}
                </div>
                <ul className="divide-y divide-slate-100 border-t border-slate-100">
                  {selectedInstitution.requirements.map((req, idx) => (
                    <li key={idx} className="py-2.5 flex items-start gap-2.5 text-sm text-slate-600">
                      <span className="font-mono text-xs text-slate-400 mt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Report Period Controls */}
              <div className="lg:border-l lg:border-slate-100 lg:pl-6 space-y-3">
                <h4 className="font-display text-sm font-semibold text-slate-900">Report Period</h4>
                <select
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value as PeriodFilter)}
                  className={inputClasses}
                >
                  <option value="all">All Logged Entries ({entries.length})</option>
                  <option value="current_year">Calendar Year {new Date().getFullYear()}</option>
                  <option value="custom">Custom Date Range</option>
                </select>

                {periodFilter === 'custom' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">From</label>
                      <input
                        type="date"
                        value={customStart}
                        onChange={(e) => setCustomStart(e.target.value)}
                        className="w-full border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-mono bg-white focus:border-[#1e3a5f] outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">To</label>
                      <input
                        type="date"
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        className="w-full border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-mono bg-white focus:border-[#1e3a5f] outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Summary scope</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'} ·{' '}
                    {filteredHours} {selectedInstitution.cpdUnit}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-white border border-slate-200 rounded-lg px-5 py-4 flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <Building2 size={18} />
          </div>
          <p className="text-sm text-slate-600">
            Choose an engineering or medical institution below to tailor your requirements and enable formatted PDF exports.
          </p>
        </section>
      )}

      {/* Member Details */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-baseline justify-between mb-4">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Member Details for Report Header
          </h3>
          <span className="text-xs text-slate-400">Saved automatically</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1.5">Full Name</label>
            <input
              type="text"
              value={profile.memberName}
              onChange={(e) => onUpdateProfile({ ...profile, memberName: e.target.value })}
              placeholder="e.g. Dr. Alex Patel"
              className={inputClasses}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1.5">
              Membership / Registration No.
            </label>
            <input
              type="text"
              value={profile.membershipNumber}
              onChange={(e) => onUpdateProfile({ ...profile, membershipNumber: e.target.value })}
              placeholder="e.g. 1234567"
              className={`${inputClasses} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1.5">
              Role / Specialty
            </label>
            <input
              type="text"
              value={profile.roleTitle}
              onChange={(e) => onUpdateProfile({ ...profile, roleTitle: e.target.value })}
              placeholder="e.g. Principal Highway Engineer"
              className={inputClasses}
            />
          </div>
        </div>
      </section>

      {/* Institution Directory */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex bg-slate-200/70 p-1 rounded-md self-start">
            <button
              onClick={() => setSectorFilter('all')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                sectorFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({INSTITUTIONS.length})
            </button>
            <button
              onClick={() => setSectorFilter('engineering')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                sectorFilter === 'engineering'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Engineering ({engineeringCount})
            </button>
            <button
              onClick={() => setSectorFilter('medical')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                sectorFilter === 'medical'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Medical ({medicalCount})
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search acronym, name, or region..."
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-slate-200 rounded-md focus:border-[#1e3a5f] focus:ring-2 focus:ring-[#1e3a5f]/15 outline-none"
            />
          </div>
        </div>

        {filteredInstitutions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-dashed border-slate-300 text-sm text-slate-500">
            No institutions match your search criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredInstitutions.map((inst) => {
              const isSelected = profile.institutionId === inst.id;
              return (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => handleSelectInstitution(inst)}
                  className={`text-left p-5 rounded-lg border transition-colors flex flex-col justify-between gap-4 cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#0f172a] ring-1 ring-[#0f172a]'
                      : 'bg-white border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="w-full space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-display font-bold text-white tracking-wide"
                        style={{ backgroundColor: inst.accentHex }}
                      >
                        {inst.acronym}
                      </span>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-900">
                          <Check size={14} />
                          <span>Selected</span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {inst.sector === 'medical' ? 'Medical' : 'Engineering'}
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="font-display font-semibold text-slate-900 text-sm leading-snug">
                        {inst.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">{inst.framework}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 w-full flex items-center justify-between text-xs text-slate-500">
                    <span>{inst.region}</span>
                    <span className="font-mono tabular-nums font-medium text-slate-800">
                      {inst.annualTargetHours} {inst.cpdUnit}/yr
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default InstitutionSettings;

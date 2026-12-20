import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Search,
  Stethoscope,
  Target,
  User,
  Wrench,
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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Professional Institution & PDF Export</h2>
          <p className="text-sm text-slate-500 mt-1">
            Select your engineering or medical body to tailor requirements and download an audit-ready PDF summary.
          </p>
        </div>
      </div>

      {/* Selected Institution & Export Panel */}
      {selectedInstitution ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div
            className="px-6 py-5 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            style={{ backgroundColor: selectedInstitution.accentHex }}
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/85 uppercase tracking-wider">
                <span>{selectedInstitution.sector === 'medical' ? 'Medical & Healthcare' : 'Engineering'}</span>
                <span>•</span>
                <span>{selectedInstitution.region}</span>
                <span>•</span>
                <span>{selectedInstitution.cycleLength}</span>
              </div>
              <h3 className="text-xl font-bold flex flex-wrap items-center gap-2.5">
                <span className="bg-white/20 px-2.5 py-0.5 rounded-md text-sm font-bold tracking-wide">
                  {selectedInstitution.acronym}
                </span>
                <span>{selectedInstitution.name}</span>
              </h3>
              <p className="text-sm text-white/90">{selectedInstitution.framework}</p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-shrink-0">
              <a
                href={selectedInstitution.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors"
              >
                <ExternalLink size={15} />
                Website
              </a>
              <button
                onClick={handleDownloadPdf}
                disabled={exporting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white text-slate-900 hover:bg-slate-50 font-semibold text-sm shadow-sm transition-all disabled:opacity-70 cursor-pointer"
              >
                {exporting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    Download PDF Summary
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {lastExported && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
                <span>
                  Downloaded <span className="font-semibold">{lastExported}</span> successfully.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Requirements Checklist */}
              <div className="lg:col-span-2 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Key CPD Requirements Included in PDF
                  </h4>
                  {goal.targetHours !== selectedInstitution.annualTargetHours && (
                    <button
                      onClick={handleSyncGoal}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      <Target size={13} />
                      Set target to {selectedInstitution.annualTargetHours} {selectedInstitution.cpdUnit}/yr
                    </button>
                  )}
                  {goalSynced && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                      <Check size={13} />
                      Target updated
                    </span>
                  )}
                </div>
                <ul className="space-y-2">
                  {selectedInstitution.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 size={16} className="text-slate-400 mt-0.5 flex-shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Export Scope Controls */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText size={13} />
                  Report Period
                </h4>
                <div className="space-y-2">
                  <select
                    value={periodFilter}
                    onChange={(e) => setPeriodFilter(e.target.value as PeriodFilter)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="all">All Logged Entries ({entries.length})</option>
                    <option value="current_year">Calendar Year {new Date().getFullYear()}</option>
                    <option value="custom">Custom Date Range</option>
                  </select>

                  {periodFilter === 'custom' && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 block mb-1">From</label>
                        <input
                          type="date"
                          value={customStart}
                          onChange={(e) => setCustomStart(e.target.value)}
                          className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-500 block mb-1">To</label>
                        <input
                          type="date"
                          value={customEnd}
                          onChange={(e) => setCustomEnd(e.target.value)}
                          className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Included in summary</span>
                  <span className="font-semibold text-slate-800">
                    {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'} •{' '}
                    {filteredHours} {selectedInstitution.cpdUnit}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-start gap-3.5">
          <div className="p-2 bg-blue-100 rounded-lg text-blue-600 flex-shrink-0">
            <Building2 size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-blue-900">Choose your professional institution below</h3>
            <p className="text-sm text-blue-700 mt-0.5">
              Once selected, you can download a formatted PDF summary containing your member details, progress toward their target, category breakdowns, full activity log, and declaration sign-off.
            </p>
          </div>
        </div>
      )}

      {/* Member Details Card (printed on PDF) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-4">
          <User size={18} className="text-slate-500" />
          <h3 className="text-base font-semibold text-slate-800">Member Details for PDF Header</h3>
          <span className="text-xs text-slate-400 ml-auto">Saved automatically</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1">Full Name</label>
            <input
              type="text"
              value={profile.memberName}
              onChange={(e) => onUpdateProfile({ ...profile, memberName: e.target.value })}
              placeholder="e.g. Dr. Alex Patel"
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1">
              Membership / Registration No.
            </label>
            <input
              type="text"
              value={profile.membershipNumber}
              onChange={(e) => onUpdateProfile({ ...profile, membershipNumber: e.target.value })}
              placeholder="e.g. 1234567"
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1">Role / Specialty</label>
            <input
              type="text"
              value={profile.roleTitle}
              onChange={(e) => onUpdateProfile({ ...profile, roleTitle: e.target.value })}
              placeholder="e.g. Senior Mechanical Engineer"
              className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Institution Directory */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Sector Filter Tabs */}
          <div className="inline-flex bg-white p-1 rounded-lg border border-slate-200 self-start">
            <button
              onClick={() => setSectorFilter('all')}
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                sectorFilter === 'all'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({INSTITUTIONS.length})
            </button>
            <button
              onClick={() => setSectorFilter('engineering')}
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                sectorFilter === 'engineering'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Wrench size={14} />
              Engineering ({engineeringCount})
            </button>
            <button
              onClick={() => setSectorFilter('medical')}
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                sectorFilter === 'medical'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Stethoscope size={14} />
              Medical ({medicalCount})
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search acronym, name, or region..."
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Selectable Institution Cards */}
        {filteredInstitutions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-500 text-sm">No institutions match your search criteria.</p>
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
                  className={`text-left p-5 rounded-xl border transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-white border-blue-500 ring-2 ring-blue-100 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div className="space-y-2.5 w-full">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold text-white tracking-wide"
                        style={{ backgroundColor: inst.accentHex }}
                      >
                        {inst.acronym}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            inst.sector === 'medical'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {inst.sector === 'medical' ? (
                            <Stethoscope size={11} />
                          ) : (
                            <Wrench size={11} />
                          )}
                          {inst.sector === 'medical' ? 'Medical' : 'Engineering'}
                        </span>
                        {isSelected && (
                          <span className="p-0.5 rounded-full bg-blue-600 text-white">
                            <Check size={12} />
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-slate-800 text-sm leading-snug">
                        {inst.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">{inst.framework}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 w-full flex items-center justify-between text-xs text-slate-500">
                    <span>{inst.region}</span>
                    <span className="font-semibold text-slate-700">
                      {inst.annualTargetHours} {inst.cpdUnit}/yr
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default InstitutionSettings;

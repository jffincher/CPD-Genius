import React, { useMemo, useState } from 'react';
import { CPDEntry, Institution, UserGoal, UserProfile } from '../types';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import GoalProgress from './GoalProgress';
import { Building2, Download, Loader2, ChevronRight, Plus } from 'lucide-react';
import { generateInstitutionPDF } from '../services/pdfExport';

interface DashboardProps {
  entries: CPDEntry[];
  goal: UserGoal;
  profile: UserProfile;
  institution?: Institution;
  onOpenInstitution: () => void;
  onLogActivity: () => void;
}

const CHART_COLORS = ['#0f172a', '#1e3a5f', '#2563eb', '#475569', '#64748b', '#94a3b8'];

const Dashboard: React.FC<DashboardProps> = ({
  entries,
  goal,
  profile,
  institution,
  onOpenInstitution,
  onLogActivity,
}) => {
  const [exporting, setExporting] = useState(false);

  const handleQuickExport = () => {
    if (!institution) {
      onOpenInstitution();
      return;
    }
    setExporting(true);
    try {
      generateInstitutionPDF({ institution, profile, goal, entries });
    } catch (error) {
      console.error('PDF export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  const totalMinutes = useMemo(() => entries.reduce((acc, curr) => acc + curr.durationMinutes, 0), [entries]);
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10;
  const remainingHours = Math.max(0, goal.targetHours - totalHours);
  const progressPct = goal.targetHours > 0 ? Math.min(100, Math.round((totalHours / goal.targetHours) * 100)) : 0;

  const unitLabel = institution
    ? institution.cpdUnit === 'credits'
      ? 'credits'
      : institution.cpdUnit === 'PDH'
      ? 'PDH'
      : 'hrs'
    : 'hrs';

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach((e) => {
      counts[e.category] = (counts[e.category] || 0) + e.durationMinutes;
    });
    return Object.keys(counts)
      .map((key) => ({
        name: key,
        value: Math.round((counts[key] / 60) * 10) / 10,
      }))
      .sort((a, b) => b.value - a.value);
  }, [entries]);

  const typeData = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach((e) => {
      counts[e.type] = (counts[e.type] || 0) + 1;
    });
    return Object.keys(counts)
      .map((key) => ({
        name: key,
        count: counts[key],
      }))
      .sort((a, b) => b.count - a.count);
  }, [entries]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Institution Accreditation Strip */}
      <section className="bg-white border border-slate-200 rounded-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {institution ? (
          <>
            <div className="flex items-center gap-4 min-w-0">
              <div
                className="w-12 h-10 rounded-md flex items-center justify-center text-white font-display font-bold text-xs tracking-wide shrink-0"
                style={{ backgroundColor: institution.accentHex }}
              >
                {institution.acronym}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{institution.name}</p>
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 mt-0.5">
                  <span>{institution.framework}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {institution.annualTargetHours} {institution.cpdUnit}/yr recommended
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onOpenInstitution}
                className="px-3.5 py-2 rounded-md text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                Change
              </button>
              <button
                onClick={handleQuickExport}
                disabled={exporting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#1e3a5f] text-white text-xs font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-70 whitespace-nowrap cursor-pointer"
              >
                {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                <span>Download PDF</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <Building2 size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Select your professional institution</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose an engineering or medical body to align requirements and export formatted PDF summaries.
                </p>
              </div>
            </div>
            <button
              onClick={onOpenInstitution}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#0f172a] text-white text-xs font-medium hover:bg-slate-800 transition-colors shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span>Choose Institution</span>
              <ChevronRight size={14} />
            </button>
          </>
        )}
      </section>

      {/* Unified KPI Metric Bar */}
      <section className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Total Logged</p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">
              {totalHours.toFixed(1)}
            </span>
            <span className="text-xs text-slate-500">{unitLabel}</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 font-mono tabular-nums">
            {totalMinutes} min total
          </p>
        </div>

        <div className="p-5 sm:p-6 border-l border-slate-200 lg:border-l-0">
          <p className="text-xs font-medium text-slate-500">Annual Target</p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">
              {goal.targetHours}
            </span>
            <span className="text-xs text-slate-500">{unitLabel}</span>
          </div>
          <p className={`mt-1.5 text-xs font-medium ${progressPct >= 100 ? 'text-emerald-700' : 'text-slate-500'}`}>
            {progressPct >= 100
              ? 'Target achieved'
              : `${remainingHours.toFixed(1)} ${unitLabel} remaining`}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Entries Recorded</p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">
              {entries.length}
            </span>
            <span className="text-xs text-slate-500">
              {entries.length === 1 ? 'activity' : 'activities'}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 font-mono tabular-nums">
            {entries.filter((e) => e.reflection && e.reflection.trim().length > 0).length} with reflections
          </p>
        </div>

        <div className="p-5 sm:p-6 border-l border-slate-200 lg:border-l-0">
          <p className="text-xs font-medium text-slate-500">Average Duration</p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900">
              {entries.length > 0 ? Math.round(totalMinutes / entries.length) : 0}
            </span>
            <span className="text-xs text-slate-500">min</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 font-mono tabular-nums">
            {entries.length > 0 ? (totalMinutes / entries.length / 60).toFixed(1) : '0.0'} hrs per entry
          </p>
        </div>
      </section>

      {/* Primary Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Goal Progress Panel */}
        <section className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">Annual Goal Progress</h2>
            <p className="text-xs text-slate-500 mt-0.5">Completion against current cycle target</p>
          </div>
          <div className="py-5 flex items-center justify-center">
            <GoalProgress current={totalHours} target={goal.targetHours} unitLabel={unitLabel} />
          </div>
          <p className="text-xs text-slate-600 text-center border-t border-slate-100 pt-4">
            {remainingHours <= 0 && goal.targetHours > 0 ? (
              <span className="font-medium text-emerald-700">Annual requirement met</span>
            ) : (
              <>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {remainingHours.toFixed(1)} {unitLabel}
                </span>{' '}
                remaining to complete this cycle.
              </>
            )}
          </p>
        </section>

        {/* Category Breakdown Panel */}
        <section className="bg-white border border-slate-200 rounded-lg p-6 lg:col-span-2 flex flex-col">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">Hours by Category</h2>
            <p className="text-xs text-slate-500 mt-0.5">Distribution of logged learning across competency areas</p>
          </div>
          {categoryData.length === 0 ? (
            <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-md p-6">
              <p className="text-sm font-medium text-slate-700">No activity data yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Log your first CPD entry to view hours broken down by competency category.
              </p>
              <button
                onClick={onLogActivity}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0f172a] text-white text-xs font-medium hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Plus size={14} />
                <span>Log First Entry</span>
              </button>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ left: 16, right: 24, top: 4, bottom: 4 }}>
                  <CartesianGrid horizontal={false} stroke="#e2e6ec" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: '#64748b', fontFamily: 'IBM Plex Mono, monospace' }}
                    axisLine={{ stroke: '#e2e6ec' }}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={126}
                    tick={{ fontSize: 12, fill: '#334155' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e6ec',
                      borderRadius: '6px',
                      boxShadow: 'none',
                      fontSize: '12px',
                    }}
                    formatter={(val: unknown) => [`${val} ${unitLabel}`, 'Logged']}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={22}>
                    {categoryData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Activity Types Distribution */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="mb-4">
          <h2 className="font-display text-base font-semibold text-slate-900">Activity Types</h2>
          <p className="text-xs text-slate-500 mt-0.5">Balance of structured courses, reading, conferences, and practice</p>
        </div>

        {typeData.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-md">
            Activity type distribution will appear once you record entries.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={typeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={2}
                    dataKey="count"
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {typeData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e6ec',
                      borderRadius: '6px',
                      boxShadow: 'none',
                      fontSize: '12px',
                    }}
                    formatter={(val: unknown) => [`${val} entries`, 'Count']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="divide-y divide-slate-100 border-t md:border-t-0 md:border-l border-slate-100 md:pl-6">
              {typeData.map((item, idx) => {
                const share = entries.length > 0 ? Math.round((item.count / entries.length) * 100) : 0;
                return (
                  <div key={item.name} className="py-2.5 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        aria-hidden="true"
                      />
                      <span className="text-slate-700 truncate">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono tabular-nums text-xs shrink-0">
                      <span className="text-slate-900 font-medium">{item.count}</span>
                      <span className="text-slate-400 w-9 text-right">{share}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
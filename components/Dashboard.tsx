import React, { useMemo, useState } from 'react';
import { CPDEntry, Institution, UserGoal, UserProfile } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import GoalProgress from './GoalProgress';
import { TrendingUp, Award, Clock, Calendar, Building2, Download, Loader2, ChevronRight } from 'lucide-react';
import { generateInstitutionPDF } from '../services/pdfExport';

interface DashboardProps {
  entries: CPDEntry[];
  goal: UserGoal;
  profile: UserProfile;
  institution?: Institution;
  onOpenInstitution: () => void;
}

const COLORS = ['#2563eb', '#64748b', '#3b82f6', '#94a3b8', '#60a5fa', '#cbd5e1'];

const Dashboard: React.FC<DashboardProps> = ({
  entries,
  goal,
  profile,
  institution,
  onOpenInstitution,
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
  
  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach(e => {
      counts[e.category] = (counts[e.category] || 0) + e.durationMinutes;
    });
    return Object.keys(counts).map(key => ({
      name: key,
      value: Math.round((counts[key] / 60) * 10) / 10 // hours
    }));
  }, [entries]);

  const typeData = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach(e => {
      counts[e.type] = (counts[e.type] || 0) + 1;
    });
    return Object.keys(counts).map(key => ({
      name: key,
      count: counts[key]
    }));
  }, [entries]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Institution & PDF Export Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {institution ? (
          <>
            <div className="flex items-center gap-3.5 min-w-0">
              <span
                className="px-3 py-2 rounded-lg text-white font-bold text-sm tracking-wide flex-shrink-0"
                style={{ backgroundColor: institution.accentHex }}
              >
                {institution.acronym}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">{institution.name}</p>
                <p className="text-xs text-slate-500 truncate">
                  {institution.framework} • {institution.annualTargetHours} {institution.cpdUnit}/year recommended
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <button
                onClick={onOpenInstitution}
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Change
              </button>
              <button
                onClick={handleQuickExport}
                disabled={exporting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200 disabled:opacity-70 cursor-pointer"
              >
                {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                Download PDF
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg flex-shrink-0">
                <Building2 size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">Identify your professional institution</p>
                <p className="text-xs text-slate-500">
                  Choose from engineering or medical bodies to download a formatted CPD PDF summary.
                </p>
              </div>
            </div>
            <button
              onClick={onOpenInstitution}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200 flex-shrink-0 cursor-pointer"
            >
              Select Institution
              <ChevronRight size={16} />
            </button>
          </>
        )}
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Hours</p>
            <h3 className="text-2xl font-bold text-slate-800">{totalHours}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-slate-100 text-slate-600 rounded-lg">
            <Award size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Entries Logged</p>
            <h3 className="text-2xl font-bold text-slate-800">{entries.length}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-500 rounded-lg">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Avg. Duration</p>
            <h3 className="text-2xl font-bold text-slate-800">
              {entries.length > 0 ? Math.round(totalMinutes / entries.length) : 0} <span className="text-sm font-normal text-slate-400">min</span>
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-slate-50 text-slate-500 rounded-lg">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Target</p>
            <h3 className="text-2xl font-bold text-slate-800">{goal.targetHours} <span className="text-sm font-normal text-slate-400">hrs</span></h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Goal Progress (D3) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center lg:col-span-1">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 self-start">Yearly Goal Progress</h3>
          <div className="py-4">
            <GoalProgress current={totalHours} target={goal.targetHours} />
          </div>
          <p className="text-center text-slate-500 text-sm mt-4">
            You need <span className="font-bold text-blue-600">{Math.max(0, goal.targetHours - totalHours).toFixed(1)}</span> more hours to reach your target.
          </p>
        </div>

        {/* Category Breakdown (Recharts) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Hours by Category</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ left: 40, right: 40 }}>
                 <XAxis type="number" hide />
                 <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                 <Tooltip cursor={{fill: '#f1f5f9'}} />
                 <Bar dataKey="value" fill="#2563eb" radius={[0, 4, 4, 0]}>
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                 </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Activity Type Distribution */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Activity Types</h3>
        <div className="h-64 w-full flex items-center justify-center">
           <ResponsiveContainer width="100%" height="100%">
             <PieChart>
               <Pie
                 data={typeData}
                 cx="50%"
                 cy="50%"
                 innerRadius={60}
                 outerRadius={80}
                 paddingAngle={5}
                 dataKey="count"
               >
                 {typeData.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                 ))}
               </Pie>
               <Tooltip />
               <Legend verticalAlign="bottom" height={36}/>
             </PieChart>
           </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
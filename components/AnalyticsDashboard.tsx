
import React, { useMemo } from 'react';
import { CivicIssue, IssueStatus, IssueCategory, Severity } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { PieChart, BarChart3, TrendingUp, AlertCircle, CheckCircle, Activity, LayoutGrid } from 'lucide-react';

interface AnalyticsDashboardProps {
  issues: CivicIssue[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ issues }) => {
  const { t } = useLanguage();

  // --- Statistics Calculation ---
  const stats = useMemo(() => {
    const total = issues.length;
    const resolved = issues.filter(i => i.status === IssueStatus.RESOLVED).length;
    const pending = issues.filter(i => i.status === IssueStatus.PENDING).length;
    const inProgress = issues.filter(i => i.status === IssueStatus.IN_PROGRESS).length;
    const critical = issues.filter(i => i.severity === Severity.HIGH && i.status !== IssueStatus.RESOLVED).length;

    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    const byCategory = Object.values(IssueCategory).map(cat => ({
      name: cat,
      count: issues.filter(i => i.category === cat).length,
      percentage: total > 0 ? Math.round((issues.filter(i => i.category === cat).length / total) * 100) : 0
    })).sort((a, b) => b.count - a.count);

    return { total, resolved, pending, inProgress, critical, resolutionRate, byCategory };
  }, [issues]);

  // --- Weekly Trend Calculation (Bar Chart Data) ---
  const trends = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      return d;
    });

    const data = last7Days.map(date => {
      const count = issues.filter(issue => {
        const issueDate = new Date(issue.timestamp);
        return issueDate.getDate() === date.getDate() &&
               issueDate.getMonth() === date.getMonth() &&
               issueDate.getFullYear() === date.getFullYear();
      }).length;
      return {
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        count
      };
    });

    return data;
  }, [issues]);

  // --- Chart Configuration ---

  const CATEGORY_COLORS: Record<string, string> = {
    [IssueCategory.ROADS]: '#3b82f6', // blue-500
    [IssueCategory.STREETLIGHTS]: '#f59e0b', // amber-500
    [IssueCategory.GARBAGE]: '#8b5cf6', // violet-500
    [IssueCategory.WATER]: '#06b6d4', // cyan-500
    [IssueCategory.OTHER]: '#94a3b8', // slate-400
  };

  const STATUS_COLORS: Record<string, string> = {
    [IssueStatus.RESOLVED]: '#10b981', // emerald-500
    [IssueStatus.IN_PROGRESS]: '#f59e0b', // amber-500
    [IssueStatus.PENDING]: '#ef4444', // red-500
  };

  // --- Weekly Trends Bar Chart Prep ---
  const trendMax = Math.max(...trends.map(t => t.count), 5);

  // --- Status Bar Chart Prep ---
  const statusData = [
    { label: IssueStatus.PENDING, count: stats.pending, color: STATUS_COLORS[IssueStatus.PENDING] },
    { label: IssueStatus.IN_PROGRESS, count: stats.inProgress, color: STATUS_COLORS[IssueStatus.IN_PROGRESS] },
    { label: IssueStatus.RESOLVED, count: stats.resolved, color: STATUS_COLORS[IssueStatus.RESOLVED] },
  ];
  const statusMax = Math.max(...statusData.map(d => d.count), 5);

  // --- Category Pie Chart Prep ---
  const totalCategories = stats.total || 1;
  let currentAngle = 0;
  
  const categorySegments = stats.byCategory.map(cat => {
    if (cat.count === 0) return null;
    
    const percentage = cat.count / totalCategories;
    const angle = percentage * 360;
    
    // SVG Path Calculations
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle += angle;

    const r = 40;
    const cx = 50;
    const cy = 50;

    // Convert to radians, subtract 90deg to start from top
    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (endAngle - 90) * (Math.PI / 180);

    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);

    const largeArc = percentage > 0.5 ? 1 : 0;
    
    // Full circle check
    const path = percentage >= 0.999 
      ? `M ${cx} ${cy-r} A ${r} ${r} 0 1 1 ${cx} ${cy+r} A ${r} ${r} 0 1 1 ${cx} ${cy-r}`
      : `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

    return {
      name: cat.name,
      count: cat.count,
      percentage: cat.percentage,
      color: CATEGORY_COLORS[cat.name] || '#ccc',
      path
    };
  }).filter(Boolean);


  return (
    <div className="p-6 bg-gray-50 h-full overflow-y-auto font-sans">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-blue-600" />
          {t('analytics')}
        </h2>
        <p className="text-gray-500 text-sm">{t('issueHistory')}</p>
      </div>

      {/* --- KPI Cards --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {/* Total Issues */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 transition-transform hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">{t('totalIssues')}</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Activity className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Resolution Rate */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 transition-transform hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">{t('resolutionRate')}</p>
              <h3 className="text-2xl font-bold text-emerald-600 mt-1">{stats.resolutionRate}%</h3>
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Critical Issues */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 transition-transform hover:-translate-y-0.5">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">{t('criticalIssues')}</p>
              <h3 className="text-2xl font-bold text-red-600 mt-1">{stats.critical}</h3>
            </div>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Status Check */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center items-center text-center">
             <span className="text-xs text-gray-400">System Status</span>
             <span className="text-sm font-medium text-emerald-600 flex items-center gap-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Online
             </span>
        </div>
      </div>

      {/* --- Weekly Trends Bar Chart --- */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="flex justify-between items-end mb-4">
            <div>
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-gray-500" />
                    {t('weeklyTrends')}
                </h3>
                <p className="text-xs text-gray-500">{t('issuesReported')} - {t('last7Days')}</p>
            </div>
        </div>
        
        <div className="relative h-56 w-full flex items-end justify-between gap-2 px-2">
            {trends.map((t, i) => {
                const heightPercentage = (t.count / trendMax) * 100;
                return (
                    <div key={i} className="flex-1 flex flex-col items-center group">
                        <div className="relative w-full flex items-end justify-center h-48 bg-gray-50 rounded-t-md overflow-hidden">
                             {/* Tooltip */}
                             <div className="absolute -top-8 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                {t.count} Issues
                             </div>
                             {/* Bar */}
                             <div 
                                style={{ height: `${heightPercentage || 1}%` }}
                                className={`w-full max-w-[40px] rounded-t-md transition-all duration-500 ${
                                    t.count > 0 ? 'bg-blue-500 group-hover:bg-blue-600' : 'bg-gray-200'
                                }`}
                             ></div>
                        </div>
                        <span className="text-xs font-medium text-gray-500 mt-2">{t.day}</span>
                    </div>
                )
            })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* --- Status Overview Bar Chart (Vertical) --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-gray-500" />
            {t('statusOverview')}
          </h3>
          
          <div className="flex-1 flex items-end justify-around gap-4 h-64 px-4 pb-2">
            {statusData.map((item) => {
                 const heightPercentage = (item.count / statusMax) * 100;
                 return (
                    <div key={item.label} className="flex flex-col items-center w-full group">
                        <div className="relative w-full flex items-end justify-center h-full">
                            <span className="absolute -top-6 text-sm font-bold text-gray-700">{item.count}</span>
                            <div 
                                style={{ height: `${heightPercentage || 1}%`, backgroundColor: item.color }}
                                className="w-full max-w-[60px] rounded-t-lg opacity-90 group-hover:opacity-100 transition-all duration-300"
                            ></div>
                        </div>
                        <span className="mt-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{t(item.label)}</span>
                    </div>
                 )
            })}
          </div>
        </div>

        {/* --- Category Distribution Pie Chart --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-gray-500" />
            {t('categoryDistribution')}
          </h3>
          
          <div className="flex flex-col sm:flex-row items-center gap-8 justify-center">
            {/* SVG Pie Chart */}
            <div className="relative w-56 h-56 flex-shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                 {categorySegments.length > 0 ? (
                     categorySegments.map((segment: any, i: number) => (
                        <path 
                            key={i} 
                            d={segment.path} 
                            fill={segment.color} 
                            stroke="white" 
                            strokeWidth="1.5"
                            className="hover:opacity-90 transition-opacity cursor-pointer"
                        >
                            <title>{t(segment.name)}: {segment.count}</title>
                        </path>
                     ))
                 ) : (
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f3f4f6" strokeWidth="20" />
                 )}
                 {/* Inner Circle for 'Donut' style (optional, removed for full pie) */}
                 <circle cx="50" cy="50" r="20" fill="white" />
              </svg>
              {/* Center Total */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xs text-gray-400 font-medium">TOTAL</span>
                  <span className="text-xl font-bold text-gray-800">{stats.total}</span>
              </div>
            </div>

            {/* Legend */}
            <div className="flex-1 w-full space-y-3">
              {stats.byCategory.map((cat, i) => (
                <div key={i} className="flex items-center justify-between group">
                  <div className="flex items-center gap-2.5">
                    <span 
                        className="w-3 h-3 rounded-full shadow-sm" 
                        style={{ backgroundColor: CATEGORY_COLORS[cat.name] || '#ccc' }}
                    ></span>
                    <span className="text-sm font-medium text-gray-600">{t(cat.name)}</span>
                  </div>
                  <div className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {cat.percentage}% 
                    <span className="text-xs text-gray-400 font-normal ml-1">({cat.count})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

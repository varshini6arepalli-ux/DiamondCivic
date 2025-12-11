
import React, { useState } from 'react';
import { MapController } from './components/MapController';
import { ReportModal } from './components/ReportModal';
import { DiamondButton } from './components/DiamondButton';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { CivicIssue, IssueStatus, IssueCategory, Coordinates, User, Severity, TimelineEvent } from './types';
import { Plus, Shield, User as UserIcon, List, LogOut, AlertTriangle, Clock, Globe, Menu, ImageIcon, Mic, Send, FileText, CheckCircle2, X, BarChart3, Map as MapIcon } from 'lucide-react';
import { useLanguage } from './contexts/LanguageContext';

// Mock Initial Data
const INITIAL_ISSUES: CivicIssue[] = [
  {
    id: '1',
    title: 'Broken Streetlight',
    description: 'Light flickering constantly at corner.',
    category: IssueCategory.STREETLIGHTS,
    status: IssueStatus.PENDING,
    severity: Severity.MEDIUM,
    location: { lat: 40.7128, lng: -74.0060 },
    timestamp: Date.now() - 86400000,
    reporterId: 'user1',
    timeline: [
      {
        id: 't1',
        type: 'creation',
        content: 'Issue reported by citizen',
        timestamp: Date.now() - 86400000,
        authorName: 'Citizen Jane',
        role: 'citizen'
      }
    ]
  },
  {
    id: '2',
    title: 'Pothole on 5th',
    description: 'Deep pothole causing traffic slowdown.',
    category: IssueCategory.ROADS,
    status: IssueStatus.IN_PROGRESS,
    severity: Severity.HIGH,
    location: { lat: 40.7200, lng: -74.0100 },
    timestamp: Date.now() - 1000000,
    reporterId: 'user2',
    timeline: [
      {
        id: 't2a',
        type: 'creation',
        content: 'Issue reported',
        timestamp: Date.now() - 1000000,
        authorName: 'John Doe',
        role: 'citizen'
      },
      {
        id: 't2b',
        type: 'status_change',
        content: 'Status updated to In Progress',
        timestamp: Date.now() - 500000,
        authorName: 'City Admin',
        role: 'admin'
      },
      {
        id: 't2c',
        type: 'note',
        content: 'Maintenance crew dispatched. Expected repair time: 4 hours.',
        timestamp: Date.now() - 400000,
        authorName: 'City Admin',
        role: 'admin'
      }
    ]
  },
  {
    id: '3',
    title: 'Garbage near Kanaka Durga Temple',
    description: 'Overflowing trash bins and scattered waste near the ghat road entrance. Needs immediate cleanup due to pilgrim rush.',
    category: IssueCategory.GARBAGE,
    status: IssueStatus.PENDING,
    severity: Severity.HIGH,
    location: { lat: 16.5092, lng: 80.6175 }, // Kanaka Durga Temple, Vijayawada
    timestamp: Date.now() - 3600000,
    reporterId: 'user3',
    timeline: [
      {
        id: 't3',
        type: 'creation',
        content: 'Issue reported via Mobile App',
        timestamp: Date.now() - 3600000,
        authorName: 'Devotee Ravi',
        role: 'citizen'
      }
    ]
  }
];

type AppView = 'home' | 'login' | 'dashboard';
type DashboardTab = 'map' | 'analytics';

const App: React.FC = () => {
  const { t } = useLanguage();
  
  // Navigation State
  const [view, setView] = useState<AppView>('home');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('map');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Data State
  const [issues, setIssues] = useState<CivicIssue[]>(INITIAL_ISSUES);
  
  // UI State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [reportLocation, setReportLocation] = useState<Coordinates | null>(null);
  const [newNote, setNewNote] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // --- Auth Handlers ---
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setView('dashboard');
    setDashboardTab('map'); // Reset to map on login
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('home');
    setSelectedIssue(null);
    setIsMobileMenuOpen(false);
  };

  // --- Map Handlers ---
  const handleMapClick = (coords: Coordinates) => {
    setReportLocation(coords);
    setIsReportModalOpen(true);
  };

  const handleIssueClick = (issue: CivicIssue) => {
    setSelectedIssue(issue);
    setIsMobileMenuOpen(false);
  };

  // --- Data Handlers ---
  const handleReportSubmit = (data: any) => {
    const newIssue: CivicIssue = {
      id: Date.now().toString(),
      ...data,
      reporterId: currentUser?.id || 'anonymous',
      timeline: [
        {
          id: `evt_${Date.now()}`,
          type: 'creation',
          content: 'Issue reported',
          timestamp: Date.now(),
          authorName: currentUser?.name || 'Anonymous',
          role: currentUser?.role || 'citizen'
        }
      ]
    };
    setIssues([newIssue, ...issues]);
  };

  const handleStatusUpdate = (issueId: string, newStatus: IssueStatus) => {
    if (currentUser?.role !== 'admin') return;

    setIssues(issues.map(issue => {
      if (issue.id === issueId) {
        const event: TimelineEvent = {
          id: `evt_${Date.now()}`,
          type: 'status_change',
          content: `${t('statusChanged')} ${t(newStatus)}`,
          timestamp: Date.now(),
          authorName: currentUser.name,
          role: 'admin'
        };
        return { 
          ...issue, 
          status: newStatus,
          timeline: [event, ...issue.timeline]
        };
      }
      return issue;
    }));

    if (selectedIssue && selectedIssue.id === issueId) {
        setSelectedIssue(prev => prev ? ({ ...prev, status: newStatus }) : null);
    }
  };

  const handleAddNote = (issueId: string) => {
    if (!newNote.trim() || !currentUser) return;

    const event: TimelineEvent = {
      id: `evt_${Date.now()}`,
      type: 'note',
      content: newNote,
      timestamp: Date.now(),
      authorName: currentUser.name,
      role: currentUser.role
    };

    setIssues(issues.map(issue => {
      if (issue.id === issueId) {
        return { ...issue, timeline: [event, ...issue.timeline] };
      }
      return issue;
    }));
    
    if (selectedIssue && selectedIssue.id === issueId) {
        setSelectedIssue(prev => prev ? ({ ...prev, timeline: [event, ...prev.timeline] }) : null);
    }

    setNewNote('');
  };

  // --- View Rendering ---

  if (view === 'home') {
    return <HomePage onStart={() => setView('login')} />;
  }

  if (view === 'login') {
    return <LoginPage onLogin={handleLogin} onBack={() => setView('home')} />;
  }

  // Dashboard View
  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      
      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="bg-white p-2 rounded-lg shadow-md border border-gray-200 text-gray-700"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed md:relative z-40 w-80 h-full bg-white border-r border-gray-200 flex flex-col shadow-xl transition-transform duration-300
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Header */}
        <div className="p-6 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-2 mb-1">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">DiamondCivic</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded-md border border-gray-100">
             <div className={`w-2 h-2 rounded-full ${currentUser?.role === 'admin' ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
             <span className="font-medium">{currentUser?.name}</span>
             <span className="mx-1">•</span>
             <span className="uppercase tracking-wider">{currentUser?.role === 'admin' ? t('cityAdmin') : t('citizen')}</span>
          </div>
        </div>
        
        {/* Admin Navigation (Only if Admin) */}
        {currentUser?.role === 'admin' && (
           <div className="p-4 border-b border-gray-100 grid grid-cols-2 gap-2">
              <button 
                 onClick={() => setDashboardTab('map')}
                 className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    dashboardTab === 'map' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'text-gray-500 hover:bg-gray-50'
                 }`}
              >
                  <MapIcon className="w-4 h-4" /> {t('viewMap')}
              </button>
              <button 
                 onClick={() => setDashboardTab('analytics')}
                 className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    dashboardTab === 'analytics' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'text-gray-500 hover:bg-gray-50'
                 }`}
              >
                  <BarChart3 className="w-4 h-4" /> {t('analytics')}
              </button>
           </div>
        )}

        {/* Issue List (Only visible on Map tab) */}
        {dashboardTab === 'map' ? (
            <div className="flex-1 overflow-y-auto">
            <div className="p-4 space-y-3">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 px-2 flex items-center gap-2">
                <List className="w-3 h-3" /> {t('recentReports')}
                </h2>
                {issues.map(issue => (
                <div 
                    key={issue.id}
                    onClick={() => handleIssueClick(issue)}
                    className={`p-4 rounded-xl cursor-pointer transition-all border ${
                    selectedIssue?.id === issue.id 
                        ? 'bg-blue-50 border-blue-200 shadow-sm' 
                        : 'bg-white border-gray-100 hover:border-blue-100 hover:shadow-sm'
                    }`}
                >
                    <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">{issue.title}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        issue.status === IssueStatus.RESOLVED ? 'bg-emerald-100 text-emerald-700' :
                        issue.status === IssueStatus.IN_PROGRESS ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                    }`}>
                        {t(issue.status)}
                    </span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                            {t(issue.category)}
                        </span>
                        <span className="text-[10px] text-gray-400">
                            {new Date(issue.timestamp).toLocaleDateString()}
                        </span>
                    </div>
                </div>
                ))}
            </div>
            </div>
        ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                 <BarChart3 className="w-12 h-12 mb-2 opacity-20" />
                 <p className="text-sm">Select 'View Map' to see list</p>
             </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
           <button 
             onClick={handleLogout}
             className="w-full flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-red-600 transition-colors py-2 rounded-lg hover:bg-red-50"
           >
             <LogOut className="w-4 h-4" /> {t('logout')}
           </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative h-full overflow-hidden">
        {dashboardTab === 'map' ? (
            <>
                <MapController 
                issues={issues} 
                onMapClick={handleMapClick}
                onIssueClick={handleIssueClick}
                />
                
                {/* Floating Add Button (Mobile mostly) */}
                {!isReportModalOpen && !selectedIssue && (
                    <div className="absolute bottom-6 right-6 z-[400] md:hidden">
                        <button 
                        onClick={() => {
                                setReportLocation({ lat: 40.7128, lng: -74.0060 }); 
                                setIsReportModalOpen(true);
                        }}
                        className="bg-blue-600 text-white p-4 rounded-full shadow-lg shadow-blue-300 hover:bg-blue-700 transition-colors"
                        >
                            <Plus className="w-6 h-6" />
                        </button>
                    </div>
                )}
            </>
        ) : (
            <AnalyticsDashboard issues={issues} />
        )}
      </div>

      {/* Report Modal */}
      {isReportModalOpen && reportLocation && (
        <ReportModal 
          location={reportLocation} 
          onClose={() => setIsReportModalOpen(false)}
          onSubmit={handleReportSubmit}
        />
      )}

      {/* Issue Details Panel/Modal */}
      {selectedIssue && dashboardTab === 'map' && (
        <div className="fixed inset-0 z-50 flex justify-end md:bg-black/20 backdrop-blur-[1px] md:pointer-events-none">
          {/* Overlay for mobile to close */}
          <div className="absolute inset-0 md:hidden bg-black/50" onClick={() => setSelectedIssue(null)}></div>

          <div className="relative w-full md:w-[450px] bg-white h-full shadow-2xl overflow-y-auto pointer-events-auto md:border-l border-gray-200 animate-in slide-in-from-right duration-300">
             
             {/* Header Image */}
             <div className="relative h-48 bg-gray-100">
                {selectedIssue.imageUrl ? (
                    <img src={selectedIssue.imageUrl} alt="Issue" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
                        <ImageIcon className="w-12 h-12 opacity-20" />
                    </div>
                )}
                <button 
                  onClick={() => setSelectedIssue(null)}
                  className="absolute top-4 right-4 bg-white/90 p-2 rounded-full hover:bg-white text-gray-700 shadow-sm backdrop-blur-sm transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-4 flex gap-2">
                     <span className="bg-black/60 text-white backdrop-blur-md text-xs px-2.5 py-1 rounded-md font-medium border border-white/10">
                         {t(selectedIssue.category)}
                     </span>
                     <span className={`text-xs px-2.5 py-1 rounded-md font-medium border border-white/10 backdrop-blur-md shadow-sm text-white ${
                         selectedIssue.severity === Severity.HIGH ? 'bg-red-500/90' : 
                         selectedIssue.severity === Severity.MEDIUM ? 'bg-amber-500/90' : 'bg-green-500/90'
                     }`}>
                         {t(selectedIssue.severity)} {t('severity')}
                     </span>
                </div>
             </div>

             <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 leading-tight">{selectedIssue.title}</h2>
                </div>

                {/* Status Bar */}
                <div className="flex items-center gap-4 mb-6 p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className={`p-2 rounded-full ${
                        selectedIssue.status === IssueStatus.RESOLVED ? 'bg-emerald-100 text-emerald-600' :
                        selectedIssue.status === IssueStatus.IN_PROGRESS ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'
                    }`}>
                        {selectedIssue.status === IssueStatus.RESOLVED ? <CheckCircle2 className="w-5 h-5" /> : 
                         selectedIssue.status === IssueStatus.IN_PROGRESS ? <Clock className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 uppercase font-semibold">{t('status')}</p>
                        <p className="font-medium text-gray-900">{t(selectedIssue.status)}</p>
                    </div>
                    
                    {/* Admin Actions */}
                    {currentUser?.role === 'admin' && (
                        <div className="ml-auto flex gap-2">
                            {selectedIssue.status === IssueStatus.PENDING && (
                                <button 
                                    onClick={() => handleStatusUpdate(selectedIssue.id, IssueStatus.IN_PROGRESS)}
                                    className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-md hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
                                >
                                    {t('acknowledge')}
                                </button>
                            )}
                            {selectedIssue.status === IssueStatus.IN_PROGRESS && (
                                <button 
                                    onClick={() => handleStatusUpdate(selectedIssue.id, IssueStatus.RESOLVED)}
                                    className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-md hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-200"
                                >
                                    {t('resolve')}
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Description */}
                <div className="mb-6">
                    <h3 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" /> {t('description')}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed bg-white">{selectedIssue.description}</p>
                </div>

                {/* Audio Player if available */}
                {selectedIssue.audioUrl && (
                    <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                         <h3 className="text-xs font-bold text-gray-500 mb-2 uppercase flex items-center gap-2">
                            <Mic className="w-3 h-3" /> {t('addVoiceNote')}
                         </h3>
                         <audio controls src={selectedIssue.audioUrl} className="w-full h-8" />
                    </div>
                )}

                <hr className="my-6 border-gray-100" />

                {/* Timeline & Notes */}
                <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">{t('timeline')}</h3>
                    
                    <div className="space-y-6 pl-2">
                        {selectedIssue.timeline.map((event, idx) => (
                            <div key={event.id} className="relative pl-6 border-l-2 border-gray-200 last:border-l-0">
                                {/* Timeline Dot */}
                                <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
                                    event.type === 'status_change' ? 'bg-blue-500' :
                                    event.type === 'note' ? 'bg-amber-500' : 'bg-gray-400'
                                }`}></div>
                                
                                <div className="flex flex-col gap-1">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-bold text-gray-700">{event.authorName}</span>
                                        <span className="text-[10px] text-gray-400">{new Date(event.timestamp).toLocaleString()}</span>
                                    </div>
                                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        {event.content}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Add Note Input (Admin only) */}
                    {currentUser?.role === 'admin' && (
                        <div className="mt-6 pt-4 border-t border-gray-100">
                             <label className="text-xs font-bold text-gray-500 mb-2 block">{t('adminNotes')}</label>
                             <div className="flex gap-2">
                                 <input 
                                    type="text" 
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                    placeholder={t('notePlaceholder')}
                                    className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none"
                                 />
                                 <button 
                                    onClick={() => handleAddNote(selectedIssue.id)}
                                    disabled={!newNote.trim()}
                                    className="bg-gray-900 text-white p-2 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                 >
                                     <Send className="w-4 h-4" />
                                 </button>
                             </div>
                        </div>
                    )}
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

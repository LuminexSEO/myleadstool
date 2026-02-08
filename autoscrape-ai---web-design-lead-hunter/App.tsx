import React, { useState, useMemo, useEffect } from 'react';
import { LayoutDashboard, Database, Settings, Zap, DollarSign, Target, Activity, Trash2, MessageSquare, LogOut } from 'lucide-react';
import { StatsCard } from './components/StatsCard';
import { DiscoveryEngine } from './components/DiscoveryEngine';
import { LeadTable } from './components/LeadTable';
import { TerminalLog } from './components/TerminalLog';
import { LeadDetail } from './components/LeadDetail';
import { StrategyAdvisor } from './components/StrategyAdvisor';
import { LoginScreen } from './components/LoginScreen';
import { Lead, LogEntry, ViewState } from './types';

const App: React.FC = () => {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Initialize state from localStorage if available
  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem('autoscrape_leads');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [activeTab, setActiveTab] = useState<ViewState>('dashboard');

  // Check auth on mount
  useEffect(() => {
    const auth = localStorage.getItem('autoscrape_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
    setIsCheckingAuth(false);
  }, []);

  // Persist leads to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('autoscrape_leads', JSON.stringify(leads));
  }, [leads]);

  const handleLogout = () => {
    localStorage.removeItem('autoscrape_auth');
    setIsAuthenticated(false);
  };

  const addLog = (log: LogEntry) => {
    setLogs(prev => [...prev, log]);
  };

  const handleLeadsFound = (newLeads: Lead[]) => {
    // Avoid duplicates based on URL
    setLeads(prev => {
      const existingUrls = new Set(prev.map(l => l.url));
      const uniqueNewLeads = newLeads.filter(l => !existingUrls.has(l.url));
      
      if (uniqueNewLeads.length < newLeads.length) {
        addLog({
          id: crypto.randomUUID(),
          timestamp: new Date().toLocaleTimeString(),
          message: `Skipped ${newLeads.length - uniqueNewLeads.length} duplicates.`,
          type: 'warning'
        });
      }
      
      return [...uniqueNewLeads, ...prev];
    });
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to delete all leads? This cannot be undone.')) {
      setLeads([]);
      localStorage.removeItem('autoscrape_leads');
      addLog({
        id: crypto.randomUUID(),
        timestamp: new Date().toLocaleTimeString(),
        message: 'Database cleared.',
        type: 'warning'
      });
    }
  };

  // Stats Calculation
  const stats = useMemo(() => {
    const totalLeads = leads.length;
    const highValueLeads = leads.filter(l => l.leadScore > 70).length;
    const potentialRevenue = leads.reduce((acc, curr) => acc + curr.audit.estimatedValue, 0);
    const avgScore = totalLeads > 0 ? Math.round(leads.reduce((acc, curr) => acc + curr.leadScore, 0) / totalLeads) : 0;

    return { totalLeads, highValueLeads, potentialRevenue, avgScore };
  }, [leads]);

  // Render Logic
  if (isCheckingAuth) return null; // Or a loading spinner

  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
      {/* Navigation */}
      <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-primary-600 p-1.5 rounded-lg">
                <Zap className="text-white" size={20} />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">AutoScrape<span className="text-primary-500">AI</span></span>
            </div>
            <div className="flex items-center gap-6">
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'dashboard' ? 'text-white' : 'text-slate-400 hover:text-white'}`}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </button>
              <button 
                onClick={() => setActiveTab('leads')}
                className={`text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'leads' ? 'text-white' : 'text-slate-400 hover:text-white'}`}
              >
                <Database size={16} />
                Leads Database
              </button>
              <button 
                onClick={() => setActiveTab('advisor')}
                className={`text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'advisor' ? 'text-purple-400' : 'text-slate-400 hover:text-purple-400'}`}
              >
                <MessageSquare size={16} />
                Strategy Coach
              </button>
              <div className="h-6 w-px bg-slate-800 mx-2"></div>
              <button 
                onClick={handleLogout}
                className="text-sm font-medium text-slate-500 hover:text-red-400 transition-colors flex items-center gap-2"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard 
            title="Total Leads" 
            value={stats.totalLeads} 
            icon={Database} 
            color="text-blue-500"
          />
          <StatsCard 
            title="High Priority (>70)" 
            value={stats.highValueLeads} 
            icon={Target} 
            color="text-red-500"
            trend={stats.totalLeads > 0 ? `${Math.round((stats.highValueLeads / stats.totalLeads) * 100)}% of total` : undefined}
          />
          <StatsCard 
            title="Pipeline Value" 
            value={`€${(stats.potentialRevenue / 1000).toFixed(1)}k`} 
            icon={DollarSign} 
            color="text-emerald-500"
          />
          <StatsCard 
            title="Avg. Lead Score" 
            value={stats.avgScore} 
            icon={Activity} 
            color="text-purple-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Controls & Logs */}
          <div className="lg:col-span-2 space-y-8">
            {activeTab === 'dashboard' && (
              <>
                <DiscoveryEngine onLeadsFound={handleLeadsFound} addLog={addLog} />
                <LeadTable leads={leads.slice(0, 5)} onSelectLead={setSelectedLead} />
              </>
            )}
            
            {activeTab === 'leads' && (
               <div className="space-y-4">
                 <div className="flex justify-end">
                    <button 
                      onClick={handleClearData}
                      className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 px-3 py-2 rounded-lg hover:bg-red-400/10 transition-colors"
                    >
                      <Trash2 size={14} />
                      Clear Database
                    </button>
                 </div>
                 <LeadTable leads={leads} onSelectLead={setSelectedLead} />
               </div>
            )}

            {activeTab === 'advisor' && (
              <StrategyAdvisor />
            )}
          </div>

          {/* Right Column: Terminal / Status */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <TerminalLog logs={logs} />
              
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h3 className="font-bold text-white mb-2">System Status</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">API Connection</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      Online
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Persistence</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      Active (Local)
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Security</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      Locked
                    </span>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-slate-800">
                  <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Goal Progress</h4>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-300">Monthly Revenue Goal</span>
                    <span className="text-white font-mono">€100,000</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-primary-600 to-accent-500 h-2 rounded-full" 
                      style={{ width: `${Math.min((stats.potentialRevenue / 100000) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 text-right">
                    {((stats.potentialRevenue / 100000) * 100).toFixed(1)}% identified
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {selectedLead && (
        <LeadDetail lead={selectedLead} onClose={() => setSelectedLead(null)} />
      )}
    </div>
  );
};

export default App;
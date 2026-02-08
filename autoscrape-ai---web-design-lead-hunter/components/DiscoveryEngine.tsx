import React, { useState } from 'react';
import { Search, MapPin, Play, Loader2, AlertCircle, TrendingUp } from 'lucide-react';
import { discoverWebsites, analyzeWebsite } from '../services/geminiService';
import { Lead, LogEntry } from '../types';
import { HIGH_TICKET_NICHES } from '../constants';

interface DiscoveryEngineProps {
  onLeadsFound: (leads: Lead[]) => void;
  addLog: (log: LogEntry) => void;
}

export const DiscoveryEngine: React.FC<DiscoveryEngineProps> = ({ onLeadsFound, addLog }) => {
  const [niche, setNiche] = useState('');
  const [location, setLocation] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string>('');

  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const presetId = e.target.value;
    setSelectedPreset(presetId);
    
    const preset = HIGH_TICKET_NICHES.find(n => n.id === presetId);
    if (preset) {
      setNiche(preset.query);
    } else {
      setNiche('');
    }
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!niche || !location) return;

    setIsRunning(true);
    addLog({ id: crypto.randomUUID(), timestamp: new Date().toLocaleTimeString(), message: `Starting discovery for ${niche} in ${location}...`, type: 'info' });

    try {
      // 1. Discovery Phase
      addLog({ id: crypto.randomUUID(), timestamp: new Date().toLocaleTimeString(), message: `Querying Google Search Index via Gemini...`, type: 'info' });
      const rawSites = await discoverWebsites(niche, location);
      
      if (rawSites.length === 0) {
        addLog({ id: crypto.randomUUID(), timestamp: new Date().toLocaleTimeString(), message: `No suitable websites found. Try a broader location.`, type: 'warning' });
        setIsRunning(false);
        return;
      }

      addLog({ id: crypto.randomUUID(), timestamp: new Date().toLocaleTimeString(), message: `Found ${rawSites.length} potential candidates. Starting deep analysis...`, type: 'success' });

      // 2. Analysis Phase (Sequential to avoid rate limits and show progress)
      const newLeads: Lead[] = [];
      
      for (const site of rawSites) {
        addLog({ id: crypto.randomUUID(), timestamp: new Date().toLocaleTimeString(), message: `Analyzing ${site.url}...`, type: 'info' });
        try {
          const lead = await analyzeWebsite(site.url, site.title, niche);
          newLeads.push(lead);
          addLog({ id: crypto.randomUUID(), timestamp: new Date().toLocaleTimeString(), message: `Scored ${site.title}: ${lead.leadScore}/100`, type: lead.leadScore > 70 ? 'success' : 'info' });
        } catch (err) {
          console.error(err);
          addLog({ id: crypto.randomUUID(), timestamp: new Date().toLocaleTimeString(), message: `Failed to analyze ${site.url}`, type: 'error' });
        }
        // Small delay to be nice to APIs
        await new Promise(r => setTimeout(r, 500));
      }

      onLeadsFound(newLeads);
      addLog({ id: crypto.randomUUID(), timestamp: new Date().toLocaleTimeString(), message: `Batch complete. ${newLeads.length} leads added to database.`, type: 'success' });

    } catch (error) {
      addLog({ id: crypto.randomUUID(), timestamp: new Date().toLocaleTimeString(), message: `Critical Error: ${(error as Error).message}`, type: 'error' });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Search className="text-primary-500" />
            Discovery Engine
          </h2>
          <p className="text-slate-400 text-sm mt-1">Automated scraping & classification pipeline</p>
        </div>
        {isRunning && (
          <div className="flex items-center gap-2 text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full text-sm animate-pulse">
            <Loader2 className="animate-spin" size={14} />
            <span>Scraper Active</span>
          </div>
        )}
      </div>

      <form onSubmit={handleStart} className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Niche Selection */}
        <div className="md:col-span-5 relative">
          <label className="block text-xs font-medium text-slate-500 mb-1 uppercase flex justify-between">
            <span>Target Industry</span>
            <span className="text-primary-400 flex items-center gap-1"><TrendingUp size={10}/> High Ticket</span>
          </label>
          <div className="space-y-2">
            <select 
              value={selectedPreset}
              onChange={handlePresetChange}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 px-3 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-sm"
              disabled={isRunning}
            >
              <option value="">-- Custom Search --</option>
              {HIGH_TICKET_NICHES.map(n => (
                <option key={n.id} value={n.id}>{n.label}</option>
              ))}
            </select>
            
            <div className="relative">
              <Search className="absolute left-3 top-3 text-slate-500" size={18} />
              <input
                type="text"
                value={niche}
                onChange={(e) => {
                  setNiche(e.target.value);
                  setSelectedPreset('');
                }}
                placeholder="e.g. Zahnarzt, Dachdecker"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                disabled={isRunning}
              />
            </div>
          </div>
          {selectedPreset && (
            <p className="text-xs text-emerald-400 mt-1.5">
              💡 {HIGH_TICKET_NICHES.find(n => n.id === selectedPreset)?.reason}
            </p>
          )}
        </div>

        {/* Location Selection */}
        <div className="md:col-span-5 relative">
          <label className="block text-xs font-medium text-slate-500 mb-1 uppercase">Location (Germany)</label>
          <div className="relative mt-9"> {/* Align with the input box of the first column */}
            <MapPin className="absolute left-3 top-3 text-slate-500" size={18} />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Berlin, München, Hamburg"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
              disabled={isRunning}
            />
          </div>
        </div>

        <div className="md:col-span-2 flex items-end">
          <button
            type="submit"
            disabled={isRunning || !niche || !location}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium transition-all ${
              isRunning || !niche || !location
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-500/20'
            }`}
          >
            {isRunning ? 'Running...' : (
              <>
                <Play size={18} />
                Start
              </>
            )}
          </button>
        </div>
      </form>

      {!process.env.API_KEY && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3">
          <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
          <div className="text-sm text-red-200">
            <strong>API Key Missing:</strong> Please ensure <code>process.env.API_KEY</code> is set in your environment to use the Gemini API.
          </div>
        </div>
      )}
    </div>
  );
};
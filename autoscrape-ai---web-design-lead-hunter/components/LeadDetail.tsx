import React, { useState } from 'react';
import { Lead, EmailConfig } from '../types';
import { X, ShieldAlert, Wand2, Copy, Check, Mail, Settings2 } from 'lucide-react';
import { generateOutreachEmail } from '../services/geminiService';
import { EMAIL_FRAMEWORKS, EMAIL_TONES } from '../constants';

interface LeadDetailProps {
  lead: Lead;
  onClose: () => void;
}

export const LeadDetail: React.FC<LeadDetailProps> = ({ lead, onClose }) => {
  const [emailDraft, setEmailDraft] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const [emailConfig, setEmailConfig] = useState<EmailConfig>({
    framework: 'pas',
    tone: 'consultative'
  });

  const handleGenerateEmail = async () => {
    setIsGenerating(true);
    try {
      const draft = await generateOutreachEmail(lead, emailConfig);
      setEmailDraft(draft);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(emailDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-slate-950">
          <div>
            <h2 className="text-2xl font-bold text-white">{lead.companyName}</h2>
            <div className="flex items-center gap-3 mt-1">
              <a href={lead.url} target="_blank" rel="noreferrer" className="text-primary-500 hover:underline text-sm font-mono">
                {lead.url}
              </a>
              <span className="text-slate-600 text-xs">•</span>
              <span className="text-slate-400 text-xs uppercase tracking-wider">{lead.industry}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Audit (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-700/50">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <ShieldAlert className="text-accent-500" size={20} />
                Audit Report
              </h3>
              
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Design Quality</div>
                  <div className={`font-bold capitalize ${lead.audit.designQuality === 'low' ? 'text-red-400' : 'text-yellow-400'}`}>
                    {lead.audit.designQuality}
                  </div>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Responsiveness</div>
                  <div className={`font-bold capitalize ${lead.audit.responsiveness === 'poor' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {lead.audit.responsiveness}
                  </div>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Tech Stack</div>
                  <div className="font-bold text-white text-sm">
                    {lead.audit.outdatedTech ? 'Outdated' : 'Modern'}
                  </div>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Est. Value</div>
                  <div className="font-bold text-emerald-400">€{lead.audit.estimatedValue.toLocaleString()}</div>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Identified Issues</h4>
                  <ul className="space-y-2">
                    {lead.audit.issues.map((issue, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-300 bg-red-500/5 p-2 rounded border border-red-500/10">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                        {issue}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Suggested Improvements</h4>
                  <ul className="space-y-2">
                    {lead.audit.suggestedImprovements.map((imp, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-300 bg-emerald-500/5 p-2 rounded border border-emerald-500/10">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        {imp}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Action (7 cols) */}
          <div className="lg:col-span-7 flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Wand2 className="text-primary-500" size={20} />
                AI Outreach Generator
              </h3>
              {emailDraft && (
                <button 
                  onClick={() => setEmailDraft('')}
                  className="text-xs text-slate-400 hover:text-white underline"
                >
                  Reset
                </button>
              )}
            </div>
            
            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-1 flex flex-col">
              {!emailDraft ? (
                <div className="flex-1 flex flex-col p-6">
                  
                  {/* Configuration Controls */}
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-2 uppercase flex items-center gap-1">
                        <Settings2 size={12} /> Framework
                      </label>
                      <div className="space-y-2">
                        {EMAIL_FRAMEWORKS.map(fw => (
                          <button
                            key={fw.id}
                            onClick={() => setEmailConfig(prev => ({ ...prev, framework: fw.id }))}
                            className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${
                              emailConfig.framework === fw.id 
                                ? 'bg-primary-600/20 border-primary-500 text-white' 
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            <div className="font-bold">{fw.label}</div>
                            <div className="text-xs opacity-70 mt-0.5">{fw.description}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-2 uppercase flex items-center gap-1">
                        <Settings2 size={12} /> Tone
                      </label>
                      <div className="space-y-2">
                        {EMAIL_TONES.map(t => (
                          <button
                            key={t.id}
                            onClick={() => setEmailConfig(prev => ({ ...prev, tone: t.id }))}
                            className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${
                              emailConfig.tone === t.id 
                                ? 'bg-purple-600/20 border-purple-500 text-white' 
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            <div className="font-bold">{t.label}</div>
                            <div className="text-xs opacity-70 mt-0.5">{t.description}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto flex justify-center">
                    <button
                      onClick={handleGenerateEmail}
                      disabled={isGenerating}
                      className="w-full max-w-md bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-500 hover:to-purple-500 text-white px-6 py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary-500/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="animate-spin" />
                          Writing Email...
                        </>
                      ) : (
                        <>
                          <Wand2 size={20} />
                          Generate High-Converting Email
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col h-full p-4">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex gap-2">
                      <span className="text-xs bg-primary-500/20 text-primary-300 px-2 py-1 rounded border border-primary-500/30 uppercase font-bold">
                        {EMAIL_FRAMEWORKS.find(f => f.id === emailConfig.framework)?.label.split(' ')[0]}
                      </span>
                      <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded border border-purple-500/30 uppercase font-bold">
                        {EMAIL_TONES.find(t => t.id === emailConfig.tone)?.label}
                      </span>
                    </div>
                    <button 
                      onClick={handleCopy}
                      className="text-xs flex items-center gap-1 text-primary-400 hover:text-primary-300 transition-colors bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? 'Copied' : 'Copy Text'}
                    </button>
                  </div>
                  <textarea
                    className="flex-1 w-full bg-slate-900 border border-slate-800 rounded-lg p-4 text-sm text-slate-300 focus:ring-2 focus:ring-primary-500 outline-none resize-none font-mono leading-relaxed"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                  />
                  <div className="mt-4">
                    <a 
                      href={`mailto:?subject=Website Redesign&body=${encodeURIComponent(emailDraft)}`}
                      className="block w-full py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-lg text-center text-sm font-bold transition-colors shadow-lg shadow-primary-500/20"
                    >
                      Open in Mail App
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
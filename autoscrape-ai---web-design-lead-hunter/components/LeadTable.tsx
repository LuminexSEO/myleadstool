import React from 'react';
import { Lead } from '../types';
import { ExternalLink, Eye, Download } from 'lucide-react';

interface LeadTableProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
}

export const LeadTable: React.FC<LeadTableProps> = ({ leads, onSelectLead }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    if (score >= 50) return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
  };

  const downloadCSV = () => {
    if (leads.length === 0) return;

    const headers = ['Company', 'URL', 'Industry', 'Lead Score', 'Design Quality', 'Responsiveness', 'Est. Value', 'Issues'];
    const rows = leads.map(lead => [
      lead.companyName,
      lead.url,
      lead.industry,
      lead.leadScore,
      lead.audit.designQuality,
      lead.audit.responsiveness,
      lead.audit.estimatedValue,
      lead.audit.issues.join('; ')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `leads_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-white">Discovered Leads</h3>
          <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-md">{leads.length} Total</span>
        </div>
        {leads.length > 0 && (
          <button 
            onClick={downloadCSV}
            className="flex items-center gap-2 text-xs font-medium text-primary-400 hover:text-primary-300 transition-colors"
          >
            <Download size={14} />
            Export CSV
          </button>
        )}
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-slate-950 text-slate-200 uppercase font-medium text-xs">
            <tr>
              <th className="px-6 py-4">Company</th>
              <th className="px-6 py-4">Lead Score</th>
              <th className="px-6 py-4">Issues Detected</th>
              <th className="px-6 py-4">Est. Value</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                  No leads found yet. Start the Discovery Engine above.
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-800/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-medium text-white">{lead.companyName}</div>
                    <a 
                      href={lead.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs text-primary-500 hover:underline flex items-center gap-1 mt-0.5"
                    >
                      {lead.url} <ExternalLink size={10} />
                    </a>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getScoreColor(lead.leadScore)}`}>
                      {lead.leadScore} / 100
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {lead.audit.issues.slice(0, 2).map((issue, i) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-800 rounded text-xs text-slate-300 border border-slate-700">
                          {issue}
                        </span>
                      ))}
                      {lead.audit.issues.length > 2 && (
                        <span className="px-2 py-0.5 text-xs text-slate-500">+{lead.audit.issues.length - 2} more</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-300">
                    €{lead.audit.estimatedValue.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onSelectLead(lead)}
                      className="text-slate-400 hover:text-white p-2 hover:bg-slate-700 rounded-lg transition-colors"
                      title="View Details & Generate Email"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
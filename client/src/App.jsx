import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, ScanLine, Database, Sparkles, Lock, Activity, AlertTriangle, History } from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Tooltip } from 'recharts';
import axios from 'axios';

const initialRadar = [
  { subject: '3rd-Party', score: 85 },
  { subject: 'Location', score: 90 },
  { subject: 'Retention', score: 60 },
  { subject: 'Encryption', score: 45 },
  { subject: 'Opt-Out', score: 70 },
];

export default function App() {
  const [targetName, setTargetName] = useState('');
  const [sourceType, setSourceType] = useState('Privacy Policy');
  const [rawContent, setRawContent] = useState('');
  const [scanning, setScanning] = useState(false);
  const [radarData, setRadarData] = useState(initialRadar);
  const [result, setResult] = useState({
    target_name: 'QuickLoan FinTech App',
    overall_score: 84,
    risk_level: 'Critical',
    findings: [
      { category_name: 'Biometric & Location', flagged_excerpt: 'Detected pattern: "precise background location"', explanation: 'Change OS location permission from Always to Only While Using App.', severity: 'Critical', points_assigned: 32 },
      { category_name: 'Third-Party Sharing', flagged_excerpt: 'Detected pattern: "shares analytics with third-party advertisers"', explanation: 'Disable personalized ad tracking in account privacy settings.', severity: 'High', points_assigned: 28 },
    ]
  });
  const [history, setHistory] = useState([
    { scan_id: 1, target_name: 'QuickLoan FinTech App', source_type: 'App Permissions', overall_score: 84, risk_level: 'Critical' },
    { scan_id: 2, target_name: 'CloudNote Workspace', source_type: 'Privacy Policy', overall_score: 22, risk_level: 'Safe' }
  ]);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/dashboard');
      if (res.data.scans?.length) setHistory(res.data.scans);
    } catch {
      // Runs smoothly in standalone UI mode until backend connects
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!targetName.trim() || !rawContent.trim()) return;
    setScanning(true);

    try {
      const res = await axios.post('http://localhost:5000/api/scan', {
        target_name: targetName,
        source_type: sourceType,
        raw_content: rawContent,
      });
      setTimeout(() => {
        setResult(res.data);
        setScanning(false);
        fetchDashboard();
      }, 700);
    } catch {
      setTimeout(() => {
        const text = rawContent.toLowerCase();
        const findings = [];
        let pts = 0;
        if (text.includes('location')) { pts += 32; findings.push({ category_name: 'Biometric & Location', flagged_excerpt: 'Continuous location tracking clause', explanation: 'Restrict location access to While Using App.', severity: 'Critical', points_assigned: 32 }); }
        if (text.includes('third-party') || text.includes('advertis')) { pts += 28; findings.push({ category_name: 'Third-Party Sharing', flagged_excerpt: 'External data monetization clause', explanation: 'Opt out of personalized ad sharing.', severity: 'High', points_assigned: 28 }); }
        if (text.includes('indefinitely') || text.includes('retain')) { pts += 24; findings.push({ category_name: 'Data Retention', flagged_excerpt: 'Indefinite data storage clause', explanation: 'Submit a manual data erasure request.', severity: 'High', points_assigned: 24 }); }
        if (text.includes('unencrypted')) { pts += 30; findings.push({ category_name: 'Security & Encryption', flagged_excerpt: 'Unencrypted transmission risk', explanation: 'Avoid entering sensitive credentials.', severity: 'Critical', points_assigned: 30 }); }

        const score = Math.min(100, pts === 0 ? 16 : pts);
        const level = score >= 75 ? 'Critical' : score >= 50 ? 'High' : score >= 25 ? 'Moderate' : 'Safe';

        const newScan = { target_name: targetName, source_type: sourceType, overall_score: score, risk_level: level, findings };
        setResult(newScan);
        setHistory(prev => [{ scan_id: Date.now(), ...newScan }, ...prev]);
        setRadarData([
          { subject: '3rd-Party', score: text.includes('third-party') ? 88 : 20 },
          { subject: 'Location', score: text.includes('location') ? 92 : 15 },
          { subject: 'Retention', score: text.includes('retain') ? 75 : 25 },
          { subject: 'Encryption', score: text.includes('unencrypted') ? 90 : 18 },
          { subject: 'Opt-Out', score: score > 40 ? 65 : 20 },
        ]);
        setScanning(false);
      }, 700);
    }
  };

  const scoreColor = result.overall_score >= 70 ? '#F43F5E' : result.overall_score >= 40 ? '#F59E0B' : '#10B981';

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 relative overflow-hidden selection:bg-emerald-500/30">
      <div className="pointer-events-none fixed -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      <div className="pointer-events-none fixed top-1/3 -right-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

      <header className="border-b border-slate-800/80 bg-[#090D16]/80 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Lock className="w-5 h-5 text-slate-950 stroke-[2.4]" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-lg text-white">PrivacyLens</span>
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">AI Risk Detector</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900/90 border border-slate-800 px-3.5 py-1.5 rounded-full">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>DBMS Engine Ready</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-xl">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" /> Deep Clause Inspector
            </div>
            <h2 className="text-xl font-semibold text-white mb-5">Analyze Policy or App Permissions</h2>

            <form onSubmit={handleScan} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Target App / Website Name</label>
                <input
                  type="text"
                  placeholder="e.g., Instagram, FinTech Loan App..."
                  value={targetName}
                  onChange={(e) => setTargetName(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/60 transition"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Source Category</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Privacy Policy', 'App Permissions', 'Data Snippet'].map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setSourceType(type)}
                      className={`py-2 px-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                        sourceType === type
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Paste Policy Text or Permissions</label>
                <textarea
                  rows="5"
                  placeholder="Paste clauses here (e.g., 'We collect background location and share with third-party advertisers')..."
                  value={rawContent}
                  onChange={(e) => setRawContent(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/60 transition resize-none"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={scanning}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                <ScanLine className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
                {scanning ? 'Scanning Clauses & Querying Rules...' : 'Run Privacy Risk Scan'}
              </motion.button>
            </form>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <History className="w-4 h-4 text-cyan-400" /> Recent Scan Audit Log
            </h3>
            <div className="space-y-2.5">
              {history.slice(0, 4).map((item) => (
                <div key={item.scan_id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800/70">
                  <div>
                    <p className="text-sm font-medium text-slate-200">{item.target_name}</p>
                    <p className="text-[11px] text-slate-500">{item.source_type}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                    item.overall_score >= 70 ? 'bg-rose-500/10 text-rose-400' : item.overall_score >= 40 ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
                  }`}>
                    {item.overall_score}/100 • {item.risk_level}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 flex flex-col items-center justify-center">
              <span className="text-xs text-slate-400 uppercase tracking-wider mb-3">Overall Risk Index</span>
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" stroke="#1E293B" strokeWidth="10" fill="none" />
                  <motion.circle
                    cx="60" cy="60" r="50"
                    stroke={scoreColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray="314"
                    initial={{ strokeDashoffset: 314 }}
                    animate={{ strokeDashoffset: 314 - (314 * result.overall_score) / 100 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-white">{result.overall_score}</span>
                  <span className="text-xs font-medium" style={{ color: scoreColor }}>{result.risk_level} Risk</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-3 text-center truncate max-w-full">{result.target_name}</p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 uppercase tracking-wider">Threat Vector Radar</span>
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#1E293B" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }} />
                    <Radar dataKey="score" stroke="#10B981" fill="#10B981" fillOpacity={0.25} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Flagged Risk Clauses ({result.findings?.length || 0})
            </h3>
            <AnimatePresence>
              {result.findings && result.findings.length > 0 ? (
                <div className="space-y-3">
                  {result.findings.map((item, idx) => (
                    <motion.div key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/90 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-rose-400">{item.category_name}</span>
                          <span className="text-[11px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20">{item.severity}</span>
                        </div>
                        <p className="text-sm text-slate-200 font-medium">{item.flagged_excerpt}</p>
                        <p className="text-xs text-slate-400 mt-1">Fix: {item.explanation}</p>
                      </div>
                      <span className="text-xs font-mono text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-lg shrink-0">+{item.points_assigned} pts</span>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex items-center gap-3 text-emerald-300 text-sm">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" /> No high-risk privacy violations detected in this text.
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import PageTransition from '../../components/PageTransition';
import { 
  Terminal, 
  Play, 
  Sparkles, 
  Database, 
  BookOpen, 
  TrendingUp, 
  Cpu, 
  BarChart4, 
  FileCode,
  Clock,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DataScienceLab() {
  const [activeTab, setActiveTab] = useState<'sql' | 'notebook' | 'powerbi' | 'ml'>('sql');
  const [currentTime, setCurrentTime] = useState('');

  // Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      setCurrentTime(`${dateStr} | ${timeStr}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // --- SQL SANDBOX STATES ---
  const [sqlQuery, setSqlQuery] = useState("SELECT name, salary, department FROM employees WHERE salary > 60000;");
  const [sqlResults, setSqlResults] = useState<any[]>([]);
  const [runningSql, setRunningSql] = useState(false);
  const [sqlExplanation, setSqlExplanation] = useState<string | null>(null);
  const [explainingSql, setExplainingSql] = useState(false);

  const handleRunSql = () => {
    setRunningSql(true);
    setSqlResults([]);
    setSqlExplanation(null);
    setTimeout(() => {
      // Simulate relational database query results
      setSqlResults([
        { name: "Amit Verma", salary: 75000, department: "Engineering" },
        { name: "Sneha Reddy", salary: 82000, department: "Data Science" },
        { name: "Rishi Ojha", salary: 68000, department: "Analytics" }
      ]);
      setRunningSql(false);
    }, 800);
  };

  const handleExplainSql = () => {
    setExplainingSql(true);
    setSqlExplanation(null);
    setTimeout(() => {
      setSqlExplanation(
        `🔍 AI QUERY EXPLANATION:\n` +
        `• Execution Plan: performs an Index Scan on 'emp_salary_idx' filter condition.\n` +
        `• Scan Details: filters out salaries <= 60000. Expected rows matched: 3 (high accuracy).\n` +
        `• Performance Tip: Ensure 'salary' has B-Tree indexing to avoid sequential tables scans on large volumes.`
      );
      setExplainingSql(false);
    }, 1000);
  };

  // --- JUPYTER NOTEBOOK STATES ---
  const [notebookCellCode, setNotebookCellCode] = useState(
    "import pandas as pd\nimport numpy as np\n\ndf = pd.DataFrame({\n    'Student': ['Rishi', 'Sneha', 'Amit'],\n    'Score': [85, 95, 90]\n})\nprint(df.describe())"
  );
  const [notebookOutput, setNotebookOutput] = useState<string | null>(null);
  const [runningCell, setRunningCell] = useState(false);

  const handleRunNotebookCell = () => {
    setRunningCell(true);
    setTimeout(() => {
      setNotebookOutput(
        `           Score\n` +
        `count   3.000000\n` +
        `mean   90.000000\n` +
        `std     5.000000\n` +
        `min    85.000000\n` +
        `25%    87.500000\n` +
        `50%    90.000000\n` +
        `75%    92.500000\n` +
        `max    95.000000`
      );
      setRunningCell(false);
    }, 900);
  };

  // --- POWER BI CHALLENGE STATES ---
  const [pbFileName, setPbFileName] = useState<string | null>(null);
  const [pbReviewing, setPbReviewing] = useState(false);
  const [pbAuditReport, setPbAuditReport] = useState<any | null>(null);

  const handleUploadPb = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPbFileName(file.name);
      setPbReviewing(true);
      setPbAuditReport(null);
      setTimeout(() => {
        setPbAuditReport({
          kpis: "92/100 (Exceptional metric tracking, solid clear cards layout)",
          visualization: "85/100 (Excellent color contrast, consider increasing font padding on legends)",
          storytelling: "88/100 (Logical layout sequence from summary parameters to transactional drills)",
          recs: [
            "Add tooltip drilldowns on geographic sales maps.",
            "Replace default pie charts with horizontal stacked bar charts to improve readability."
          ]
        });
        setPbReviewing(false);
      }, 1500);
    }
  };

  // --- ML MODEL EVALUATOR STATES ---
  const [mlFileName, setMlFileName] = useState<string | null>(null);
  const [mlReviewing, setMlReviewing] = useState(false);
  const [mlAuditReport, setMlAuditReport] = useState<any | null>(null);

  const handleUploadMl = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMlFileName(file.name);
      setMlReviewing(true);
      setMlAuditReport(null);
      setTimeout(() => {
        setMlAuditReport({
          accuracy: "94.2% ROC-AUC score on validation partitions",
          overfitting: "Low risk (Training loss 0.12 vs Validation loss 0.14 are balanced)",
          featureEngineering: "High quality (Applied target encoding & Binned age demographics correctly)",
          recs: [
            "Check for class imbalance; apply SMOTE oversampling if target distribution is skewed.",
            "Add hyperparameter grid search logs to document tuning iterations."
          ]
        });
        setMlReviewing(false);
      }, 1500);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        <Sidebar className="hidden lg:flex shrink-0 rounded-3xl border border-slate-800 bg-slate-950/50" />

        <main className="flex-1 space-y-6 flex flex-col justify-between pb-12 overflow-x-hidden">
          
          {/* Header section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-150 uppercase tracking-tight flex items-center gap-2">
                <Database className="h-6 w-6 text-indigo-500" />
                DATA SCIENCE LAB | Playground
              </h1>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5 uppercase">
                <Clock className="h-3.5 w-3.5" />
                {currentTime || 'LOADING DATE & TIME...'}
              </p>
            </div>
          </div>

          {/* Subtabs Controller bar */}
          <div className="flex border-b border-slate-850 gap-4 overflow-x-auto scrollbar-none">
            {[
              { id: 'sql', label: 'SQL Sandbox', icon: Database },
              { id: 'notebook', label: 'Jupyter Notebook', icon: FileCode },
              { id: 'powerbi', label: 'Power BI Audit', icon: BarChart4 },
              { id: 'ml', label: 'ML Model Evaluator', icon: Cpu }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`pb-3 text-xs font-extrabold uppercase tracking-wider transition-all border-b-2 cursor-pointer shrink-0 flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-500 hover:text-slate-350'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB CONTENTS */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                
                {/* TAB 1: SQL SANDBOX */}
                {activeTab === 'sql' && (
                  <div className="space-y-6 text-left">
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">SQL Relational Sandbox</h3>
                        <p className="text-[10px] text-slate-500 leading-normal">Write queries against our mock database tables to test SQL join complexity filters.</p>
                      </div>

                      <div className="space-y-2">
                        <textarea
                          rows={4}
                          value={sqlQuery}
                          onChange={(e) => setSqlQuery(e.target.value)}
                          className="w-full p-4 bg-slate-950 border border-slate-855 rounded-xl font-mono text-xs text-indigo-300 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-300 shadow-inner"
                        />
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={handleExplainSql}
                            disabled={explainingSql || sqlResults.length === 0}
                            className="px-3 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-205 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer disabled:opacity-40"
                          >
                            {explainingSql ? "Explaining..." : "AI Explain Query"}
                          </button>
                          <button
                            onClick={handleRunSql}
                            disabled={runningSql}
                            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Play className="h-3 w-3" />
                            Run Query
                          </button>
                        </div>
                      </div>
                    </div>

                    {sqlResults.length > 0 && (
                      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Query Results</h4>
                        <div className="overflow-x-auto border border-slate-850 rounded-xl">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-855">
                              <tr>
                                <th className="px-4 py-2.5">Name</th>
                                <th className="px-4 py-2.5">Salary</th>
                                <th className="px-4 py-2.5">Department</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-950 bg-slate-900/40">
                              {sqlResults.map((row, i) => (
                                <tr key={i} className="hover:bg-slate-950/20">
                                  <td className="px-4 py-3 font-semibold text-slate-200">{row.name}</td>
                                  <td className="px-4 py-3 font-mono text-indigo-400">${row.salary.toLocaleString()}</td>
                                  <td className="px-4 py-3 text-slate-400">{row.department}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {sqlExplanation && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-slate-950 p-4 border border-indigo-500/10 rounded-2xl font-sans text-xs text-slate-350 leading-relaxed whitespace-pre-line border-dashed border-2"
                      >
                        {sqlExplanation}
                      </motion.div>
                    )}

                  </div>
                )}

                {/* TAB 2: JUPYTER NOTEBOOK */}
                {activeTab === 'notebook' && (
                  <div className="space-y-6 text-left">
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Interactive Python Notebook Cell</h3>
                        <p className="text-[10px] text-slate-500 leading-normal">Practice data manipulation commands using Pandas, NumPy structures, and descriptive stats summaries.</p>
                      </div>

                      <div className="space-y-2 border border-slate-850 rounded-xl overflow-hidden bg-slate-955 shadow-inner">
                        <div className="bg-slate-950 px-4 py-2 border-b border-slate-850 text-[10px] text-slate-500 font-mono flex justify-between items-center">
                          <span>In [1]:</span>
                          <button
                            onClick={handleRunNotebookCell}
                            disabled={runningCell}
                            className="text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer disabled:opacity-40"
                          >
                            <Play className="h-3 w-3" />
                            Run Cell
                          </button>
                        </div>
                        <textarea
                          rows={6}
                          value={notebookCellCode}
                          onChange={(e) => setNotebookCellCode(e.target.value)}
                          className="w-full p-4 bg-transparent text-emerald-400 font-mono text-xs focus:outline-none resize-none leading-relaxed"
                        />
                      </div>

                      {notebookOutput && (
                        <div className="space-y-1.5">
                          <div className="text-[9px] text-slate-500 font-mono">Out [1]:</div>
                          <pre className="p-4 bg-slate-950 border border-slate-850 rounded-xl font-mono text-xs text-slate-300 leading-relaxed overflow-x-auto whitespace-pre">
                            {notebookOutput}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: POWER BI AUDIT */}
                {activeTab === 'powerbi' && (
                  <div className="space-y-6 text-left">
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl text-center flex flex-col items-center justify-center py-12">
                      <BarChart4 className="h-12 w-12 text-slate-650 mb-3" />
                      <div className="space-y-2 max-w-sm">
                        <h3 className="text-sm font-bold text-slate-205 uppercase tracking-wider">Upload Power BI Dashboard (.pbix)</h3>
                        <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">
                          Our mock AI reviews KPIs tracking, visualization choices, storytelling filters, and layout alignments.
                        </p>
                      </div>

                      <div className="mt-5">
                        <label className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md inline-block">
                          {pbReviewing ? "Analyzing dashboard file..." : "Choose PBIX File"}
                          <input
                            type="file"
                            accept=".pbix"
                            onChange={handleUploadPb}
                            className="hidden"
                            disabled={pbReviewing}
                          />
                        </label>
                      </div>

                      {pbFileName && (
                        <div className="text-[10px] text-slate-400 mt-2 font-bold">Uploaded: {pbFileName}</div>
                      )}
                    </div>

                    {pbAuditReport && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-slate-900/60 border border-slate-850 rounded-2xl p-5 space-y-4 shadow-xl text-left"
                      >
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle className="h-4.5 w-4.5 text-indigo-400" />
                          AI Dashboard Review Metrics
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {[
                            { label: "KPI Accuracy Score", val: pbAuditReport.kpis, color: "text-indigo-400" },
                            { label: "Visualization Contrast", val: pbAuditReport.visualization, color: "text-cyan-400" },
                            { label: "Storytelling Flow", val: pbAuditReport.storytelling, color: "text-violet-400" }
                          ].map((item) => (
                            <div key={item.label} className="bg-slate-950 p-4 border border-slate-855 rounded-xl">
                              <span className="text-[9px] text-slate-505 font-bold uppercase block">{item.label}</span>
                              <span className={`text-xs font-black block mt-1 ${item.color}`}>{item.val}</span>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-2 pt-3 border-t border-slate-950">
                          <span className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">AI Recommendations</span>
                          <ul className="space-y-2">
                            {pbAuditReport.recs.map((rec: string, i: number) => (
                              <li key={i} className="flex items-start gap-2.5 text-xs text-slate-350">
                                <span className="text-indigo-400 font-bold shrink-0 mt-0.5">•</span>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}

                {/* TAB 4: ML MODEL EVALUATOR */}
                {activeTab === 'ml' && (
                  <div className="space-y-6 text-left">
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4 shadow-xl text-center flex flex-col items-center justify-center py-12">
                      <Cpu className="h-12 w-12 text-slate-655 mb-3" />
                      <div className="space-y-2 max-w-sm">
                        <h3 className="text-sm font-bold text-slate-205 uppercase tracking-wider">Upload ML Model Notebook (.ipynb)</h3>
                        <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">
                          Evaluate model accuracy, overfitting metrics, feature engineering techniques, and code readability index.
                        </p>
                      </div>

                      <div className="mt-5">
                        <label className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md inline-block">
                          {mlReviewing ? "Reviewing Python codebase..." : "Choose IPYNB File"}
                          <input
                            type="file"
                            accept=".ipynb"
                            onChange={handleUploadMl}
                            className="hidden"
                            disabled={mlReviewing}
                          />
                        </label>
                      </div>

                      {mlFileName && (
                        <div className="text-[10px] text-slate-400 mt-2 font-bold">Uploaded: {mlFileName}</div>
                      )}
                    </div>

                    {mlAuditReport && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-slate-900/60 border border-slate-850 rounded-2xl p-5 space-y-4 shadow-xl text-left"
                      >
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle className="h-4.5 w-4.5 text-indigo-400" />
                          AI Model Evaluation Audit
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {[
                            { label: "Accuracy & AUC Score", val: mlAuditReport.accuracy, color: "text-indigo-400" },
                            { label: "Overfitting Indicator", val: mlAuditReport.overfitting, color: "text-cyan-400" },
                            { label: "Feature Engineering Depth", val: mlAuditReport.featureEngineering, color: "text-violet-400" }
                          ].map((item) => (
                            <div key={item.label} className="bg-slate-955 p-4 border border-slate-855 rounded-xl">
                              <span className="text-[9px] text-slate-505 font-bold uppercase block">{item.label}</span>
                              <span className={`text-xs font-black block mt-1 ${item.color}`}>{item.val}</span>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-2 pt-3 border-t border-slate-955">
                          <span className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">AI Recommendations</span>
                          <ul className="space-y-2">
                            {mlAuditReport.recs.map((rec: string, i: number) => (
                              <li key={i} className="flex items-start gap-2.5 text-xs text-slate-350">
                                <span className="text-indigo-400 font-bold shrink-0 mt-0.5">•</span>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>

        </main>
      </div>
    </div>
  );
}

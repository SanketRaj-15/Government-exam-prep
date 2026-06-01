"use client";

import React, { useState, useEffect, useMemo } from 'react';

const BPSC_DATA = {
  pattern: {
    prelims: "150 MCQs | 150 Marks | 2 Hours | Penalty: -0.33 per wrong answer (1/3rd Mark)",
    mains: "5 Papers (General Hindi [Qualifying], GS I, GS II, Essay, Objective Optional) | Total 900 Marks"
  },
  syllabus: [
    {
      id: "hist-bihar",
      subject: "History of India & Bihar Culture",
      weightage: "High (~30-35 Qs)",
      topics: ["Revolt of 1857 in Bihar (Kunwar Singh)", "Champaran Satyagraha", "Maurya and Pala Art", "Quit India Movement in Bihar"]
    },
    {
      id: "curr-affairs",
      subject: "Current Affairs (National & International)",
      weightage: "High (~25-30 Qs)",
      topics: ["Major Bilateral Summits 2025-2026", "Government Schemes (Central & Bihar)", "Economic Survey of Bihar", "Awards and Sports"]
    },
    {
      id: "gen-science",
      subject: "General Science",
      weightage: "Medium-High (~25-30 Qs)",
      topics: ["Applied Physics & Chemistry", "Human Anatomy & Diseases", "Evolution & Ecology", "Recent Tech Advancements"]
    },
    {
      id: "geo-econ",
      subject: "Geography & Economy of India & Bihar",
      weightage: "Medium (~20 Qs)",
      topics: ["River Systems of Bihar", "Agricultural Zones", "Industrial Backwardness causes", "Mineral Distribution"]
    }
  ],
  sampleQuestions: [
    {
      id: 1,
      subjectId: "hist-bihar",
      question: "Who led the multi-faceted Revolt of 1857 in Bihar?",
      options: ["Nana Sahib", "Tantia Tope", "Kunwar Singh", "Birjis Qadr"],
      correct: 2
    },
    {
      id: 2,
      subjectId: "curr-affairs",
      question: "Which document must be analyzed closely for understanding Bihar's latest annual macro-economic growth?",
      options: ["Union Budget", "Bihar Economic Survey", "NITI Aayog Report", "RBI Bulletin"],
      correct: 1
    },
    {
      id: 3,
      subjectId: "gen-science",
      question: "Which of the following vitamin deficiencies causes delayed blood clotting?",
      options: ["Vitamin A", "Vitamin C", "Vitamin E", "Vitamin K"],
      correct: 3
    },
    {
      id: 4,
      subjectId: "geo-econ",
      question: "Which river is widely notorious as the 'Sorrow of Bihar' due to frequent course changes?",
      options: ["Ganga", "Kosi", "Son", "Gandak"],
      correct: 1
    }
  ]
};

export default function BPSCPrepEngine() {
  const [activeTab, setActiveTab] = useState<'syllabus' | 'exam' | 'roadmap'>('syllabus');
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [userPerformance, setUserPerformance] = useState<{ [key: string]: { correct: number; total: number } }>({
    "hist-bihar": { correct: 0, total: 0 },
    "curr-affairs": { correct: 0, total: 0 },
    "gen-science": { correct: 0, total: 0 },
    "geo-econ": { correct: 0, total: 0 }
  });

  useEffect(() => {
    fetch('/api/bpsc')
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setUserPerformance(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleQuizSubmit = async () => {
    setQuizSubmitted(true);
    const updatedPerf = { ...userPerformance };
    
    for (const q of BPSC_DATA.sampleQuestions) {
      const userAns = selectedAnswers[q.id];
      if (userAns !== undefined) {
        const isCorrect = userAns === q.correct;
        
        if (isCorrect) updatedPerf[q.subjectId].correct += 1;
        updatedPerf[q.subjectId].total += 1;

        await fetch('/api/bpsc', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subjectId: q.subjectId, isCorrect })
        });
      }
    }
    
    setUserPerformance(updatedPerf);
  };

  const quizResults = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    BPSC_DATA.sampleQuestions.forEach((q) => {
      const ans = selectedAnswers[q.id];
      if (ans === undefined) unattempted++;
      else if (ans === q.correct) correct++;
      else incorrect++;
    });

    const netScore = correct - (incorrect * 0.33);
    return { correct, incorrect, unattempted, netScore };
  }, [selectedAnswers]);

  const aiGeneratedRoadmap = useMemo(() => {
    const Analysis = Object.keys(userPerformance).map((key) => {
      const item = userPerformance[key];
      const pct = item.total > 0 ? (item.correct / item.total) * 100 : 0;
      const meta = BPSC_DATA.syllabus.find(s => s.id === key);
      return { id: key, name: meta?.subject || key, percentage: pct };
    });

    const sortedAnalysis = [...Analysis].sort((a, b) => a.percentage - b.percentage);
    const criticalWeakness = sortedAnalysis[0] || { name: 'General History', percentage: 0 };
    const secondaryWeakness = sortedAnalysis[1] || { name: 'Current Affairs', percentage: 0 };

    return {
      status: criticalWeakness.percentage < 60 ? "Critical Action Required" : "Steady Growth",
      primaryFocus: criticalWeakness.name,
      secondaryFocus: secondaryWeakness.name,
      steps: [
        `Phase 1 (Immediate): Dedicate 4 hours daily to ${criticalWeakness.name}. Target weak fundamentals and review your previous incorrect answers.`,
        `Phase 2 (Parallel Run): Spend 2 hours daily on ${secondaryWeakness.name}. Focus explicitly on the last 5 years' PYQ themes.`,
        `Phase 3 (Testing Routine): Fire up a daily 15-question topic-specific test on this app to bring your ${criticalWeakness.name} accuracy baseline past 75%.`
      ]
    };
  }, [userPerformance]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm font-medium text-slate-600">Accessing Vercel Cloud Storage...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">BPSC PrepEngine v2.0</h1>
            <p className="text-blue-100 mt-1 text-sm">Cloud-Connected Database (Persistent Across All Devices)</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20 text-xs">
            <span className="font-semibold block text-emerald-300">● Cloud Synced Active</span>
          </div>
        </div>
      </header>

      <nav className="max-w-6xl mx-auto mt-6 px-4">
        <div className="flex border-b border-slate-200 bg-white rounded-t-xl shadow-sm overflow-hidden">
          <button onClick={() => setActiveTab('syllabus')} className={`flex-1 py-4 px-6 text-center font-medium ${activeTab === 'syllabus' ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600' : 'text-slate-600'}`}>Syllabus & Trends</button>
          <button onClick={() => setActiveTab('exam')} className={`flex-1 py-4 px-6 text-center font-medium ${activeTab === 'exam' ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600' : 'text-slate-600'}`}>Daily Test Simulator</button>
          <button onClick={() => setActiveTab('roadmap')} className={`flex-1 py-4 px-6 text-center font-medium ${activeTab === 'roadmap' ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600' : 'text-slate-600'}`}>AI Progress Roadmap</button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-4">
        {activeTab === 'syllabus' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-xl font-bold text-slate-800 mb-3">Prelims Blueprint</h2>
                <p className="text-slate-600 text-sm">{BPSC_DATA.pattern.prelims}</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-xl font-bold text-slate-800 mb-3">Mains Blueprint</h2>
                <p className="text-slate-600 text-sm">{BPSC_DATA.pattern.mains}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-100 bg-slate-50"><h2 className="text-lg font-bold text-slate-800">Core Syllabus Outline</h2></div>
              <div className="divide-y divide-slate-100">
                {BPSC_DATA.syllabus.map((subj) => (
                  <div key={subj.id} className="p-5">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold text-slate-800">{subj.subject}</h3>
                      <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full">{subj.weightage}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {subj.topics.map((t, i) => <div key={i} className="text-sm text-slate-600 bg-slate-100/60 p-2 rounded">✓ {t}</div>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'exam' && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-800 mb-6">Daily Target Quiz</h2>
              <div className="space-y-6">
                {BPSC_DATA.sampleQuestions.map((q, qIdx) => (
                  <div key={q.id} className="border-t border-slate-100 pt-5 first:border-0 first:pt-0">
                    <p className="font-medium text-slate-800 mb-3">Q{qIdx + 1}. {q.question}</p>
                    <div className="grid gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isSel = selectedAnswers[q.id] === oIdx;
                        let cls = "border text-left p-3 text-sm rounded-lg transition-all ";
                        if (quizSubmitted) {
                          if (oIdx === q.correct) cls += "bg-emerald-50 border-emerald-500 text-emerald-900";
                          else if (isSel) cls += "bg-rose-50 border-rose-400 text-rose-900";
                        } else {
                          cls += isSel ? "bg-blue-50 border-blue-500 text-blue-900 ring-2 ring-blue-100" : "hover:bg-slate-50 text-slate-700";
                        }
                        return <button key={oIdx} disabled={quizSubmitted} onClick={() => setSelectedAnswers({ ...selectedAnswers, [q.id]: oIdx })} className={cls}>{opt}</button>;
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {!quizSubmitted ? (
                <button onClick={handleQuizSubmit} className="w-full mt-8 bg-blue-600 text-white font-semibold py-3 rounded-xl shadow-md text-sm">Submit and Save Progress to Cloud</button>
              ) : (
                <button onClick={() => { setSelectedAnswers({}); setQuizSubmitted(false); }} className="w-full mt-8 bg-slate-800 text-white font-semibold py-3 rounded-xl shadow-md text-sm">Reset Practice Deck</button>
              )}
            </div>
            <div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 sticky top-4">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Calculated Score</h3>
                {quizSubmitted ? (
                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center">
                      <span className="text-xs font-semibold text-blue-700 block mb-1">Net Mark Performance</span>
                      <span className="text-3xl font-extrabold text-blue-900">{quizResults.netScore.toFixed(2)}</span>
                    </div>
                  </div>
                ) : <p className="text-sm text-slate-400 text-center py-6">Submit the simulator quiz to sync current data records.</p>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'roadmap' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-800 mb-6">Persistent Analytics Metrics</h2>
              <div className="space-y-4">
                {Object.keys(userPerformance).map((key) => {
                  const d = userPerformance[key];
                  const m = BPSC_DATA.syllabus.find(s => s.id === key);
                  const pct = d.total > 0 ? (d.correct / d.total) * 100 : 0;
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span>{m?.subject}</span>
                        <span className={pct < 60 ? 'text-rose-600' : 'text-emerald-600'}>{pct.toFixed(0)}% ({d.correct}/{d.total})</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5"><div className={`h-full rounded-full ${pct < 60 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }}></div></div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-900 text-slate-100 p-6 rounded-xl shadow-lg">
              <h3 className="text-lg font-bold text-white mb-4 border-b border-slate-800 pb-2">AI Generated Strategy (Updated in Cloud)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-800 p-4 rounded-lg"><span className="text-xs text-slate-400 block mb-1">Primary Strategy Area</span><span className="text-sm font-semibold text-rose-300">{aiGeneratedRoadmap.primaryFocus}</span></div>
                <div className="bg-slate-800 p-4 rounded-lg"><span className="text-xs text-slate-400 block mb-1">Secondary Strategy Area</span><span className="text-sm font-semibold text-amber-300">{aiGeneratedRoadmap.secondaryFocus}</span></div>
              </div>
              <div className="space-y-3">
                {aiGeneratedRoadmap.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-3 text-sm text-slate-300 bg-slate-800/40 p-3 rounded-lg">
                    <span className="text-blue-400 font-bold bg-blue-500/10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs">{idx + 1}</span>
                    <p>{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

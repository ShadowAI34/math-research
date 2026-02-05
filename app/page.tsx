"use client";
import { useState, useRef } from 'react'; // Added useRef for the lock
import { supabase } from '@/lib/supabase';
import { reasoningQuestions } from '@/data/questions';

export default function Group4Test() {
  // --- STATES ---
  const [userInfo, setUserInfo] = useState({ name: '', age: '' });
  const [showModal, setShowModal] = useState(true);
  const [step, setStep] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(2);
  const [finalScore, setFinalScore] = useState(0);
  const [isDark, setIsDark] = useState(false);

  // --- THE LOCK (Prevents Double Entry) ---
  const hasSubmitted = useRef(false);

  const currentQuestion = reasoningQuestions[step];
  const progress = ((step + 1) / reasoningQuestions.length) * 100;
  const isLastQuestion = step === reasoningQuestions.length - 1;

  // --- LOGIC ---
  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (userInfo.name && userInfo.age) setShowModal(false);
  };

  const handleSelect = (option: string) => {
    if (isSubmitting) return; 
    setUserAnswers({ ...userAnswers, [currentQuestion.id]: option });
  };

  const handleNext = () => {
    if (step < reasoningQuestions.length - 1) setStep(step + 1);
  };

  const startSubmitProcess = () => {
    // 1. Check the lock immediately
    if (hasSubmitted.current) return;
    
    setIsSubmitting(true);
    
    let score = 0;
    reasoningQuestions.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswer) score++;
    });
    setFinalScore(score);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishAndPush(score);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const finishAndPush = async (score: number) => {
    // 2. Final check and lock the door instantly
    if (hasSubmitted.current) return;
    hasSubmitted.current = true;

    try {
      const { error } = await supabase.from('reasoning_test').insert([{ 
        full_name: userInfo.name,
        age: parseInt(userInfo.age),
        score, 
        total: reasoningQuestions.length,
        results: userAnswers 
      }]);

      if (error) throw error;
      setSubmitted(true);
    } catch (err) {
      console.error("Error submitting:", err);
      // Only unlock if there was an actual database error
      hasSubmitted.current = false;
      setIsSubmitting(false);
    }
  };

  const theme = {
    bg: isDark ? 'bg-[#0f172a]' : 'bg-[#f0f4f0]',
    card: isDark ? 'bg-[#1e293b]/40 border-white/5 shadow-black/50' : 'bg-white border-green-100 shadow-green-900/5',
    text: isDark ? 'text-slate-300' : 'text-green-900',
    input: isDark ? 'bg-[#0f172a] border-white/10 text-white' : 'bg-green-50/50 border-green-100 text-green-900',
    btnInactive: isDark ? 'bg-slate-800/40 border-white/5 text-slate-400' : 'bg-green-50/50 border-green-100 text-green-800',
  };

  // --- 1. LOGIN MODAL ---
  if (showModal) return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${theme.bg} p-6 transition-colors duration-500`}>
      <button onClick={() => setIsDark(!isDark)} className="absolute top-6 right-6 p-2 rounded-full bg-white/10 border border-white/10 text-lg">{isDark ? "☀️" : "🌙"}</button>
      <div className={`w-full max-w-sm ${theme.card} p-8 rounded-[2.5rem] shadow-2xl border transition-all`}>
        <div className="text-center mb-8">
          <h1 className={`text-xl font-black uppercase tracking-tighter italic ${isDark ? 'text-white' : 'text-green-800'}`}>Abstract reasoning <span className="text-green-500">Test</span></h1>
          <div className="h-1 w-10 bg-green-500 mx-auto mt-2 rounded-full"></div>
        </div>
        <form onSubmit={handleStart} className="space-y-4">
          <input required className={`w-full rounded-xl px-4 py-3 text-sm outline-none border ${theme.input}`} placeholder="Full Name" value={userInfo.name} onChange={(e) => setUserInfo({...userInfo, name: e.target.value})} />
          <input required type="number" className={`w-full rounded-xl px-4 py-3 text-sm outline-none border ${theme.input}`} placeholder="Age" value={userInfo.age} onChange={(e) => setUserInfo({...userInfo, age: e.target.value})} />
          <button type="submit" className="w-full bg-green-600 text-white font-bold py-4 rounded-xl mt-2 hover:bg-green-500 transition-all">START TEST</button>
        </form>
        <p className="mt-10 text-center text-[8px] text-slate-500 font-bold tracking-[0.3em] uppercase opacity-100">Group 4 10-Magbanua</p>
      </div>
    </div>
  );

  // --- 2. SUCCESS SCREEN ---
  if (submitted) return (
    <div className={`min-h-screen flex items-center justify-center ${theme.bg} p-6 text-center transition-colors duration-500`}>
      <div className={`p-8 rounded-[3rem] ${theme.card} border shadow-2xl max-w-sm w-full transition-all`}>
        <div className="flex justify-center mb-6">
          <img 
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdo9Vk7Vc6FPYldaC06xZFTo--YBpAuanzt6hguRDkRQ&s" 
            alt="Success" 
            className="w-32 h-32 object-contain rounded-full border-4 border-green-500/20"
          />
        </div>
        <h2 className={`text-2xl font-bold mb-1 uppercase tracking-tight ${theme.text}`}>Thank You!</h2>
        <p className={`text-sm opacity-60 mb-6 ${theme.text}`}>Your responses have been recorded.</p>
        
        <div className="bg-green-500/10 py-4 rounded-2xl border border-green-500/20">
          <p className={`text-[10px] uppercase font-black tracking-widest mb-1 ${theme.text}`}>Your Score</p>
          <span className="text-5xl font-black text-green-500">{finalScore}</span>
          <span className={`text-lg font-bold opacity-40 ${theme.text}`}> / 10</span>
        </div>

        <p className="mt-8 text-[8px] font-bold tracking-[0.4em] uppercase opacity-30">Group 4 10-Magbanua</p>
      </div>
    </div>
  );

  // --- 3. TEST UI ---
  const renderBox = (opt: string) => {
    const isSelected = userAnswers[currentQuestion.id] === opt;
    let btnStyle = theme.btnInactive;
    if (isSelected) btnStyle = "border-green-500 bg-green-500 text-white scale-110 shadow-lg shadow-green-500/20";
    return (
      <button key={opt} disabled={isSubmitting} onClick={() => handleSelect(opt)} className={`w-12 h-12 rounded-xl font-black text-lg transition-all border-2 flex items-center justify-center ${btnStyle}`}>{opt}</button>
    );
  };

  return (
    <main className={`min-h-screen ${theme.bg} flex flex-col items-center p-4 pt-8 transition-colors duration-500`}>
      <div className="w-full max-w-md mb-4 px-2">
        <div className="flex justify-between items-end mb-1">
          <span className="text-[10px] font-black tracking-[0.2em] text-green-500 uppercase italic text-shadow-sm">Question {step + 1}</span>
          <span className={`text-[10px] font-mono opacity-50 ${theme.text}`}>{step + 1}/10</span>
        </div>
        <div className="w-full bg-slate-400/20 h-1 rounded-full overflow-hidden">
          <div className="bg-green-500 h-full transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className={`w-full max-w-md ${theme.card} rounded-[2.5rem] p-5 shadow-2xl border transition-all`}>
        <div className="bg-white rounded-2xl p-4 mb-6 flex justify-center items-center h-auto min-h-[220px] border border-black/5 shadow-inner">
          <img src={currentQuestion.image} alt="Pattern" className="w-full h-auto max-h-[350px] object-contain" />
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-6">
          {['A', 'B', 'C', 'D', 'E'].map(renderBox)}
        </div>

        <div className="flex justify-center">
          {!isLastQuestion ? (
            <button disabled={!userAnswers[currentQuestion.id]} onClick={handleNext} className="w-full max-w-[200px] py-4 bg-green-600 text-white rounded-2xl font-bold text-[10px] uppercase tracking-[0.2em] disabled:opacity-30 transition-all shadow-lg">Next Question</button>
          ) : (
            <button disabled={isSubmitting || !userAnswers[currentQuestion.id]} onClick={startSubmitProcess} className={`w-full max-w-[200px] py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-lg ${isSubmitting ? 'bg-red-500 text-white' : 'bg-green-800 text-white shadow-green-800/20'}`}>
              {isSubmitting ? `Wait ${countdown}s` : 'Final Submit'}
            </button>
          )}
        </div>
      </div>
      <footer className="mt-auto py-6 text-center">
        <p className={`text-[8px] font-bold tracking-[0.4em] uppercase opacity-30 ${theme.text}`}>Group 4 10-Magbanua</p>
      </footer>
    </main>
  );
}

import React, { useState, useCallback } from 'react';
import { UserInfo, QuizScores, MetaphysicsData, TalentReport } from './types';
import { XIAO_LIU_REN_GODS, BAGUA_ELEMENTS, QUIZ_QUESTIONS, TRANSLATIONS, SHICHEN_DATA } from './constants';
import { generateTalentReport } from './services/geminiService';
import TalentRadar from './components/RadarChart';

const getElementIcon = (element: string) => {
  const el = element.toLowerCase();
  if (el.includes('wood') || el.includes('木')) return 'fa-tree';
  if (el.includes('fire') || el.includes('火')) return 'fa-fire-flame-curved';
  if (el.includes('earth') || el.includes('土')) return 'fa-mountain';
  if (el.includes('metal') || el.includes('金')) return 'fa-shield-halved';
  if (el.includes('water') || el.includes('水')) return 'fa-droplet';
  return 'fa-circle-nodes';
};

const getStarIcon = (name: string) => {
  if (name.includes('紫微')) return 'fa-crown';
  if (name.includes('天机')) return 'fa-microchip';
  if (name.includes('太阳')) return 'fa-sun';
  if (name.includes('武曲')) return 'fa-coins';
  if (name.includes('天同')) return 'fa-face-laugh-beam';
  if (name.includes('廉贞')) return 'fa-fire';
  if (name.includes('天府')) return 'fa-vault';
  if (name.includes('太阴')) return 'fa-moon';
  if (name.includes('贪狼')) return 'fa-wine-glass-empty';
  if (name.includes('巨门')) return 'fa-bullhorn';
  if (name.includes('天相')) return 'fa-signature';
  if (name.includes('天梁')) return 'fa-shield-heart';
  if (name.includes('七杀')) return 'fa-bolt';
  if (name.includes('破军')) return 'fa-hammer';
  return 'fa-star'; // Default icon
};

const App: React.FC = () => {
  const [lang, setLang] = useState<'zh' | 'en'>('zh');
  const [step, setStep] = useState<'welcome' | 'info' | 'intent' | 'quiz' | 'loading' | 'result'>('welcome');
  const [userInfo, setUserInfo] = useState<UserInfo>({ name: '', gender: 'male', birthDate: '', birthTime: '' });
  const [userQuestion, setUserQuestion] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [tempScores, setTempScores] = useState<QuizScores>({ analytical: 0, creative: 0, emotional: 0, leadership: 0, practical: 0 });
  const [report, setReport] = useState<TalentReport | null>(null);
  const [loadingMsg, setLoadingMsg] = useState('');

  // Feedback State
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const t = TRANSLATIONS[lang];

  const toggleLang = () => setLang(prev => prev === 'zh' ? 'en' : 'zh');

  const calculateMetaphysics = useCallback((): MetaphysicsData => {
    const date = new Date(userInfo.birthDate || Date.now());
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    // Convert Shichen name back to an approximate hour for Xiao Liu Ren index
    const selectedShichen = SHICHEN_DATA.find(s => s.name === userInfo.birthTime || s.en === userInfo.birthTime);
    const hourIndex = selectedShichen ? selectedShichen.index : 7; // Default to Wu Shi (Noon) if unknown
    
    const xlrIdx = (month + day + hourIndex - 2) % 6;
    const xlr = XIAO_LIU_REN_GODS[xlrIdx];
    
    const bagua = BAGUA_ELEMENTS[day % 8];
    
    const elements = lang === 'zh' 
      ? ['金 (Metal)', '木 (Wood)', '水 (Water)', '火 (Fire)', '土 (Earth)']
      : ['Metal', 'Wood', 'Water', 'Fire', 'Earth'];
    
    const element = elements[date.getFullYear() % 5];

    return {
      xiaoLiuRen: `${xlr.name} (${xlr.en})`,
      bagua: lang === 'zh' ? bagua.zh : bagua.en,
      ziWeiInsight: lang === 'zh' 
        ? `命宫主星趋向: ${day % 2 === 0 ? '阳性主导 (Active)' : '阴性主导 (Steady)'}`
        : `Main Star Potential: ${day % 2 === 0 ? 'Yang / Active' : 'Yin / Steady'}`,
      element
    };
  }, [userInfo, lang]);

  const handleStart = () => setStep('info');

  const handleInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userInfo.name && userInfo.birthDate && userInfo.birthTime) setStep('intent');
    else if (!userInfo.birthTime) {
      // Prompt selection of Shichen
      alert(lang === 'zh' ? '请选择出生时辰' : 'Please select a birth hour');
    }
  };

  const handleIntentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('quiz');
  };

  const handleQuizAnswer = (dimension: string, score: number) => {
    setTempScores(prev => ({ ...prev, [dimension]: score }));
    if (currentQuestion < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      processFinalResults();
    }
  };

  const processFinalResults = async () => {
    setStep('loading');
    setFeedbackSubmitted(false);
    setFeedbackRating(0);
    setFeedbackComment('');
    const loadingTexts = lang === 'zh' 
      ? ['正在演算紫微命盘...', '对齐六壬天机...', '卜算周易卦象...', '生成改运建议...']
      : ['Calculating Destiny Map...', 'Aligning Xiao Liu Ren...', 'Casting I Ching Hexagram...', 'Generating Growth Advice...'];
    
    let i = 0;
    const interval = setInterval(() => {
      setLoadingMsg(loadingTexts[i % loadingTexts.length]);
      i++;
    }, 2000);

    try {
      const meta = calculateMetaphysics();
      const finalReport = await generateTalentReport(userInfo, tempScores, meta, lang, userQuestion);
      setReport(finalReport);
      setStep('result');
    } catch (error) {
      console.error(error);
      alert(lang === 'zh' ? '天机异常，请稍后再试。' : 'Heavenly error, please try again.');
      setStep('info');
    } finally {
      clearInterval(interval);
    }
  };

  const handleFeedbackSubmit = () => {
    if (feedbackRating === 0) return;
    setFeedbackSubmitted(true);
    // In a real app, you would send this to a server
    console.log('Feedback:', { rating: feedbackRating, comment: feedbackComment });
  };

  const renderWelcome = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-6">
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-amber-500/20 blur-3xl rounded-full"></div>
        <i className="fa-solid fa-yin-yang text-8xl text-amber-500 animate-spin-slow relative"></i>
      </div>
      <h1 className="text-4xl md:text-6xl font-bold chinese-font mb-4 text-amber-100">{t.welcomeTitle}</h1>
      <p className="text-slate-400 max-w-md mb-8">{t.welcomeSub}</p>
      <button 
        onClick={handleStart}
        className="px-8 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-full font-bold transition-all transform hover:scale-105 gold-glow"
      >
        {t.startBtn}
      </button>
    </div>
  );

  const renderInfo = () => (
    <div className="max-w-2xl mx-auto p-6 mt-4">
      <div className="glass p-8 rounded-3xl animate-fade-in shadow-2xl">
        <h2 className="text-2xl font-bold chinese-font mb-6 text-amber-200 text-center">{t.infoTitle}</h2>
        <form onSubmit={handleInfoSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm text-slate-400 mb-2 font-semibold">{t.nameLabel}</label>
              <input 
                type="text" 
                required
                placeholder={lang === 'zh' ? '输入名讳' : 'Enter name'}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all"
                value={userInfo.name}
                onChange={e => setUserInfo({...userInfo, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2 font-semibold">{t.genderLabel}</label>
              <div className="flex gap-4">
                {(['male', 'female'] as const).map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setUserInfo({...userInfo, gender: g})}
                    className={`flex-1 py-3 rounded-xl border transition-all font-bold ${
                      userInfo.gender === g 
                        ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' 
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-700/50'
                    }`}
                  >
                    {g === 'male' ? t.male : t.female}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-sm text-slate-400 font-semibold">{t.birthDate}</label>
            <input 
              type="date" 
              required
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 focus:border-amber-500 outline-none transition-all text-amber-100"
              value={userInfo.birthDate}
              onChange={e => setUserInfo({...userInfo, birthDate: e.target.value})}
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="block text-sm text-slate-400 font-semibold">{t.birthTime}</label>
              <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded uppercase tracking-widest">Shichen</span>
            </div>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {SHICHEN_DATA.map((shichen) => {
                const isSelected = userInfo.birthTime === (lang === 'zh' ? shichen.name : shichen.en);
                return (
                  <button
                    key={shichen.name}
                    type="button"
                    onClick={() => setUserInfo({...userInfo, birthTime: lang === 'zh' ? shichen.name : shichen.en})}
                    className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all group ${
                      isSelected 
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200 ring-1 ring-amber-500/50' 
                        : 'bg-slate-800/30 border-slate-700 text-slate-500 hover:border-slate-500'
                    }`}
                  >
                    <span className="text-xs font-bold chinese-font">{lang === 'zh' ? shichen.name : shichen.en}</span>
                    <span className="text-[8px] opacity-60 group-hover:opacity-100">{shichen.range}</span>
                  </button>
                );
              })}
            </div>
            <button
               type="button"
               onClick={() => setUserInfo({...userInfo, birthTime: lang === 'zh' ? '午时' : 'Wu'})}
               className="text-[10px] text-slate-500 hover:text-amber-400 transition-colors w-full text-center py-1"
            >
              {t.unknownTime}
            </button>
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold mt-4 transition-all transform hover:scale-[1.02] shadow-xl text-lg flex items-center justify-center gap-3"
          >
            <span>{t.intentNext}</span>
            <i className="fa-solid fa-arrow-right text-sm"></i>
          </button>
        </form>
      </div>
    </div>
  );

  const renderIntent = () => (
    <div className="max-w-md mx-auto p-6 mt-10">
      <div className="glass p-8 rounded-3xl">
        <h2 className="text-2xl font-bold chinese-font mb-2 text-amber-200">{t.intentTitle}</h2>
        <p className="text-sm text-slate-400 mb-6">{t.intentSub}</p>
        <form onSubmit={handleIntentSubmit} className="space-y-4">
          <div>
            <textarea 
              required
              rows={4}
              placeholder={t.intentPlaceholder}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:border-amber-500 outline-none resize-none"
              value={userQuestion}
              onChange={e => setUserQuestion(e.target.value)}
            />
          </div>
          <button 
            type="submit"
            className="w-full py-3 bg-amber-600 hover:bg-amber-500 rounded-xl font-bold mt-2 transition-colors"
          >
            {t.nextBtn}
          </button>
        </form>
      </div>
    </div>
  );

  const renderQuiz = () => {
    const q = QUIZ_QUESTIONS[currentQuestion];
    const progress = ((currentQuestion + 1) / QUIZ_QUESTIONS.length) * 100;

    return (
      <div className="max-w-2xl mx-auto p-6 mt-10">
        <div className="mb-8">
          <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-amber-500 transition-all duration-500" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-right text-xs text-slate-500 mt-1">{t.progress} {currentQuestion + 1} / {QUIZ_QUESTIONS.length}</p>
        </div>
        <div className="glass p-8 rounded-3xl animate-fade-in">
          <h2 className="text-xl md:text-2xl mb-8 leading-relaxed">{lang === 'zh' ? q.zh : q.en}</h2>
          <div className="grid grid-cols-1 gap-4">
            {q.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleQuizAnswer(q.dimension, opt.score)}
                className="text-left px-6 py-4 bg-slate-800 hover:bg-indigo-900/40 border border-slate-700 hover:border-indigo-500 rounded-2xl transition-all"
              >
                {lang === 'zh' ? opt.zh : opt.en}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderResult = () => {
    if (!report) return null;
    return (
      <div className="max-w-5xl mx-auto p-6 pb-24 space-y-8 animate-fade-in">
        <header className="text-center">
          <h1 className="text-3xl font-bold chinese-font text-amber-400 mb-2">{t.resultTitle}</h1>
          <p className="text-slate-400">{userInfo.name} | {userInfo.gender === 'male' ? t.male : t.female}</p>
        </header>

        <section className="grid md:grid-cols-2 gap-8 items-start">
          <div className="glass p-6 rounded-3xl sticky top-24">
            <h3 className="text-lg font-semibold mb-4 text-indigo-300 flex items-center">
              <i className="fa-solid fa-chart-pie mr-2"></i> {t.radarTitle}
            </h3>
            <TalentRadar scores={report.scores} />
          </div>
          <div className="space-y-4">
            <div className="glass p-6 rounded-3xl">
              <h3 className="text-lg font-semibold mb-2 text-amber-300">{t.summaryTitle}</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{report.summary}</p>
            </div>
            
            <div className="glass p-6 rounded-3xl border-l-4 border-amber-500">
              <h3 className="text-lg font-semibold mb-2 text-amber-500 flex items-center">
                <i className="fa-solid fa-fire-flame-curved mr-2"></i> {t.passionTitle}
              </h3>
              <p className="text-slate-200 text-sm font-medium leading-relaxed">{report.passionDiscovery}</p>
            </div>

            <div className="flex gap-4">
              <div className="flex-1 glass p-4 rounded-2xl border-l-4 border-l-green-500">
                <p className="text-xs text-slate-400">{t.strengthsTitle}</p>
                <p className="text-sm font-bold text-green-400">{report.strengths[0]}</p>
              </div>
              <div className="flex-1 glass p-4 rounded-2xl border-l-4 border-l-red-500">
                <p className="text-xs text-slate-400">{t.weaknessesTitle}</p>
                <p className="text-sm font-bold text-red-400">{report.weaknesses[0]}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Expanded Zi Wei Dou Shu Section */}
        <section className="glass p-8 rounded-3xl border border-indigo-500/20 bg-indigo-950/10">
          <h3 className="text-2xl font-bold chinese-font text-indigo-300 mb-6 flex items-center">
            <i className="fa-solid fa-star-and-crescent mr-3"></i> {t.ziWeiTitle}
          </h3>
          <div className="space-y-8">
            <div className="p-6 bg-slate-900/60 rounded-2xl border border-indigo-500/10">
              <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-3">{t.zwDestiny}</h4>
              <p className="text-slate-200 text-base leading-relaxed mb-6">{report.metaphysicalDetail.ziWei.destinyPalace}</p>
              
              <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4">{t.zwStars}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.metaphysicalDetail.ziWei.majorStarDetails.map((star, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-indigo-500/30 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                          <i className={`fa-solid ${getStarIcon(star.name)} text-indigo-400`}></i>
                        </div>
                        <span className="text-lg font-bold text-indigo-300 chinese-font">{star.name}</span>
                      </div>
                      <i className="fa-solid fa-sparkles text-amber-500/40 text-xs"></i>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold">{t.zwEssence}</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{star.essence}</p>
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1 p-2 bg-green-500/5 rounded-lg border border-green-500/10">
                           <span className="text-[9px] text-green-500 uppercase font-bold">{t.zwBlessings}</span>
                           <p className="text-[11px] text-slate-300 leading-tight">{star.positiveTraits}</p>
                        </div>
                        <div className="flex-1 p-2 bg-red-500/5 rounded-lg border border-red-500/10">
                           <span className="text-[9px] text-red-400 uppercase font-bold">{t.zwCautions}</span>
                           <p className="text-[11px] text-slate-400 leading-tight">{star.challengingAspects}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 bg-slate-900/60 rounded-2xl border border-indigo-500/10">
                <h4 className="text-xs font-bold text-indigo-400 uppercase mb-2">{t.zwCareer}</h4>
                <p className="text-slate-300 text-sm leading-relaxed">{report.metaphysicalDetail.ziWei.careerImpact}</p>
              </div>
              <div className="p-5 bg-slate-900/60 rounded-2xl border border-indigo-500/10">
                <h4 className="text-xs font-bold text-indigo-400 uppercase mb-2">{t.zwPersonal}</h4>
                <p className="text-slate-300 text-sm leading-relaxed">{report.metaphysicalDetail.ziWei.personalLifeImpact}</p>
              </div>
            </div>
          </div>
        </section>

        {/* I Ching Section with Line-by-Line Commentary */}
        <section className="glass p-8 rounded-3xl border border-amber-500/20 bg-amber-950/5">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-shrink-0 flex flex-col items-center justify-center p-6 bg-slate-900/40 rounded-2xl border border-amber-500/10 min-w-[160px]">
                <div className="space-y-2 mb-4">
                  {report.iChing.lines.slice().reverse().map((line, i) => (
                    <div key={i} className="flex gap-1 justify-center w-24 h-3">
                      {line === 'yang' ? (
                        <div className="w-full h-full bg-amber-500 rounded-sm"></div>
                      ) : (
                        <>
                          <div className="w-[45%] h-full bg-amber-500/70 rounded-sm"></div>
                          <div className="w-[45%] h-full bg-amber-500/70 rounded-sm"></div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
                <h4 className="text-xl font-bold text-amber-400 chinese-font">{report.iChing.hexagramName}</h4>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold chinese-font text-amber-200 mb-4 flex items-center">
                  <i className="fa-solid fa-scroll mr-3 opacity-70"></i> {t.iChingTitle}
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-1">卦辞 / Judgment</p>
                    <p className="text-slate-200 italic leading-relaxed">{report.iChing.judgment}</p>
                  </div>
                  <div className="p-4 bg-amber-500/5 rounded-xl border border-amber-500/10">
                    <p className="text-xs text-amber-500 uppercase font-bold tracking-widest mb-2">天赋启示 / Talent Guidance</p>
                    <p className="text-sm text-slate-300 leading-relaxed">{report.iChing.talentAdvice}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 border-t border-amber-500/10 pt-6">
              <h4 className="text-sm font-bold text-amber-500 uppercase tracking-widest mb-4 flex items-center">
                <i className="fa-solid fa-list-check mr-2"></i> 爻辞解析 / Line-by-Line Meaning
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.iChing.lineCommentary.slice().reverse().map((comment, i) => {
                  const lineIndex = 6 - i;
                  const isYang = report.iChing.lines[lineIndex - 1] === 'yang';
                  return (
                    <div key={i} className="flex gap-4 items-start p-3 rounded-xl bg-slate-900/40 border border-slate-800">
                      <div className="flex flex-col items-center flex-shrink-0 w-8">
                         <span className="text-[10px] text-slate-500 font-bold mb-1">L{lineIndex}</span>
                         <div className="w-6 h-1 bg-amber-500 rounded-full mb-0.5"></div>
                         {!isYang && <div className="w-6 h-1 bg-amber-500 rounded-full"></div>}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed italic">
                        <span className="text-amber-500/70 font-bold mr-1">[{lineIndex}]</span>
                        {comment}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Feng Shui Synergy Section */}
        <section className="glass p-8 rounded-3xl border border-cyan-500/20">
          <h3 className="text-2xl font-bold chinese-font text-cyan-400 mb-6 flex items-center">
            <i className="fa-solid fa-house-chimney-window mr-3"></i> {t.fengShuiTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {report.fengShuiAdvice.map((advice, i) => (
              <div key={i} className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                   <div>
                    <p className="text-xs font-bold text-cyan-500 uppercase tracking-widest mb-1">{t.fsArea}</p>
                    <p className="text-lg font-bold text-white mb-0 chinese-font">{advice.area}</p>
                   </div>
                   <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
                      <i className={`fa-solid ${getElementIcon(advice.element)} text-cyan-400 text-lg`}></i>
                   </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">推荐调整 / Recommendation</p>
                    <p className="text-sm text-slate-200 leading-snug">{advice.recommendation}</p>
                  </div>
                  
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">开运色彩 / Auspicious Colors</p>
                    <div className="flex flex-wrap gap-2">
                      {advice.colors.map((color, idx) => (
                        <div key={idx} className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-md border border-slate-700">
                          <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: color.toLowerCase() }}></div>
                          <span className="text-[10px] text-slate-400">{color}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">推荐物品 / Suggested Objects</p>
                    <div className="flex flex-wrap gap-1.5">
                      {advice.suggestedObjects.map((obj, idx) => (
                        <span key={idx} className="text-[10px] bg-cyan-500/5 text-cyan-200/80 px-2 py-0.5 rounded border border-cyan-500/10">
                          {obj}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-slate-800">
                  <p className="text-[10px] text-cyan-500/50 uppercase font-bold mb-1">{t.fsBenefit}</p>
                  <p className="text-xs text-cyan-200/70 italic leading-tight">{advice.benefit}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="glass p-8 rounded-3xl mystic-gradient border-none shadow-2xl">
          <h3 className="text-xl font-bold mb-4 text-white flex items-center">
            <i className="fa-solid fa-compass mr-2 text-amber-400"></i> {t.careerTitle}
          </h3>
          <p className="text-indigo-100 leading-relaxed text-sm">{report.careerPath}</p>
        </div>

        <section className="space-y-4">
          <h3 className="text-2xl font-bold chinese-font text-amber-200 flex items-center px-2">
            <i className="fa-solid fa-calendar-check mr-3"></i> {t.actionPlanTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {report.actionPlan.map((step, i) => (
              <div key={i} className="glass p-4 rounded-2xl flex flex-col hover:border-amber-500/50 transition-colors">
                <span className="text-xs font-bold text-amber-500 mb-2 uppercase tracking-tighter">
                  {t.day}{i + 1}{t.daySuffix}
                </span>
                <p className="text-sm font-semibold text-slate-100 mb-2 leading-tight">{step.task}</p>
                <p className="text-[10px] text-slate-400 mt-auto pt-2 border-t border-slate-700 italic">{step.purpose}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Feedback Mechanism */}
        <section className="glass p-8 rounded-3xl border border-amber-500/10 mt-12 overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <i className="fa-solid fa-feather-pointed text-8xl"></i>
          </div>
          <h3 className="text-2xl font-bold chinese-font text-amber-200 mb-2 flex items-center">
             <i className="fa-solid fa-comment-dots mr-3 text-amber-500"></i> {t.feedbackTitle}
          </h3>
          <p className="text-slate-400 text-sm mb-6">{t.feedbackSub}</p>

          {feedbackSubmitted ? (
            <div className="flex flex-col items-center justify-center p-8 bg-amber-500/5 rounded-2xl animate-fade-in text-center">
              <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mb-4">
                <i className="fa-solid fa-check text-2xl text-amber-500"></i>
              </div>
              <p className="text-amber-100 font-bold chinese-font text-lg">{t.feedbackThanks}</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{t.feedbackRating}</label>
                <div className="flex gap-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setFeedbackRating(star)}
                      className={`text-3xl transition-all transform hover:scale-125 ${
                        star <= feedbackRating ? 'text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'text-slate-700'
                      }`}
                    >
                      <i className={`fa-solid fa-star`}></i>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">{t.feedbackComment}</label>
                <textarea
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder={lang === 'zh' ? '欢迎分享您的测算感悟...' : 'Share your experience...'}
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-300 focus:border-amber-500/50 outline-none resize-none"
                  rows={3}
                />
              </div>
              <button
                onClick={handleFeedbackSubmit}
                disabled={feedbackRating === 0}
                className={`px-8 py-3 rounded-xl font-bold transition-all ${
                  feedbackRating === 0 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-amber-600 hover:bg-amber-500 text-white gold-glow'
                }`}
              >
                {t.feedbackSubmit}
              </button>
            </div>
          )}
        </section>

        <div className="text-center pt-8">
          <button 
            onClick={() => {
              setCurrentQuestion(0);
              setStep('welcome');
            }}
            className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-full font-bold transition-all"
          >
            {t.restart}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-slate-950 text-slate-200">
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/10 blur-[120px] rounded-full"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/10 blur-[120px] rounded-full"></div>

      <nav className="p-6 flex justify-between items-center relative z-20">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/20">
            <i className="fa-solid fa-crown text-slate-900"></i>
          </div>
          <span className="text-xl font-bold tracking-tight">OMNI<span className="text-amber-500">TALENT</span></span>
        </div>
        <button 
          onClick={toggleLang}
          className="px-4 py-1.5 glass rounded-full text-xs font-bold hover:bg-white/10 transition-colors flex items-center"
        >
          <i className="fa-solid fa-globe mr-2 opacity-50"></i>
          {t.langToggle}
        </button>
      </nav>

      <main className="relative z-10">
        {step === 'welcome' && renderWelcome()}
        {step === 'info' && renderInfo()}
        {step === 'intent' && renderIntent()}
        {step === 'quiz' && renderQuiz()}
        {step === 'loading' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
            <div className="relative w-24 h-24 mb-6">
              <div className="absolute inset-0 border-4 border-amber-500/10 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-amber-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-xl chinese-font text-amber-200 animate-pulse">{loadingMsg}</p>
          </div>
        )}
        {step === 'result' && renderResult()}
      </main>

      <footer className="fixed bottom-0 w-full p-4 text-center text-[10px] text-slate-600 glass border-x-0 border-b-0 z-20">
        © 2024 OmniTalent | {lang === 'zh' ? '融合传统玄学、周易卜算与现代心理学' : 'Fusing Metaphysics, I Ching, & Modern Psychology'}
      </footer>
    </div>
  );
};

export default App;

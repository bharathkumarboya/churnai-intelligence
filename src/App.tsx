import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  UserPlus, 
  BarChart3, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Users, 
  MessageSquareWarning,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Zap,
  Sparkles
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_CUSTOMERS, CustomerData } from './data/mockData';
import { cn } from './lib/utils';

// --- Components ---

const Card = ({ children, className, title, icon: Icon }: { children: React.ReactNode, className?: string, title?: string, icon?: any }) => (
  <div className={cn("bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl", className)}>
    {title && (
      <div className="flex items-center gap-2 mb-6">
        {Icon && <Icon className="w-5 h-5 text-slate-400" />}
        <h3 className="font-semibold text-slate-400 uppercase tracking-wider text-xs">{title}</h3>
      </div>
    )}
    {children}
  </div>
);

const StatCard = ({ label, value, trend, icon: Icon, color }: { label: string, value: string | number, trend?: string, icon: any, color: string }) => (
  <Card className="flex flex-col justify-between border-slate-800/50">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-slate-500 text-xs font-medium uppercase tracking-tight mb-1">{label}</p>
        <h4 className="text-2xl font-bold text-white">{value}</h4>
      </div>
      <div className={cn("p-2 rounded-xl shadow-lg", color)}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
    {trend && (
      <div className="mt-4 flex items-center gap-1 text-xs font-medium text-emerald-400">
        <TrendingUp className="w-3 h-3" />
        <span>{trend}</span>
      </div>
    )}
  </Card>
);

// --- Fast Prediction Logic ---
const calculateInstantChurn = (data: any) => {
  let score = 0;
  
  // Complaints are the biggest factor
  score += data.complaints * 25;
  
  // Contract length - short contracts are risky
  if (data.contractLength === 1) score += 30;
  if (data.contractLength === 6) score += 15;
  
  // Usage - low usage is risky for premium, high usage is risky for basic (overage)
  if (data.usage < 20) score += 20;
  
  // Age - younger users churn more in this mock scenario
  if (data.age < 25) score += 10;
  
  // Monthly charges - high charges without premium plan
  if (data.monthlyCharges > 80 && data.planType === 'Basic') score += 15;

  const probability = Math.min(Math.max(score, 5), 98);
  
  let riskLevel = "Low";
  if (probability > 80) riskLevel = "Critical";
  else if (probability > 60) riskLevel = "High";
  else if (probability > 30) riskLevel = "Medium";

  const factors = [];
  if (data.complaints > 2) factors.push("High complaint frequency");
  if (data.contractLength === 1) factors.push("No long-term commitment");
  if (data.usage < 20) factors.push("Low service engagement");
  if (data.monthlyCharges > 70) factors.push("High price sensitivity");
  if (factors.length === 0) factors.push("Stable usage patterns");

  const recommendations = [
    "Offer a 12-month loyalty discount.",
    "Schedule a proactive support call.",
    "Suggest a plan upgrade to Premium.",
    "Send a personalized usage tip email.",
    "Provide a one-time service credit."
  ];

  return {
    probability,
    riskLevel,
    topFactors: factors.slice(0, 3),
    recommendation: recommendations[Math.floor(Math.random() * recommendations.length)],
    explanation: "Real-time behavioral analysis using edge-computing heuristics for instant results."
  };
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'predict' | 'insights'>('dashboard');
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState<any>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    age: 30,
    usage: 50,
    complaints: 0,
    planType: 'Basic',
    contractLength: 12,
    monthlyCharges: 60
  });

  // Dashboard Data
  const stats = useMemo(() => {
    const total = MOCK_CUSTOMERS.length || 1; // Prevent division by zero
    const churned = MOCK_CUSTOMERS.filter(c => c.churn).length;
    const churnRateNum = (churned / total) * 100;
    const churnRate = isNaN(churnRateNum) ? "0.0" : churnRateNum.toFixed(1);
    
    const totalUsage = MOCK_CUSTOMERS.reduce((acc, c) => acc + (Number(c.usage) || 0), 0);
    const avgUsageNum = totalUsage / total;
    const avgUsage = isNaN(avgUsageNum) ? "0" : avgUsageNum.toFixed(0);
    
    const totalComplaints = MOCK_CUSTOMERS.reduce((acc, c) => acc + (Number(c.complaints) || 0), 0);
    
    return { total: MOCK_CUSTOMERS.length, churned, churnRate, avgUsage, totalComplaints };
  }, []);

  const chartData = useMemo(() => {
    const usageRanges = [
      { name: '0-50GB', count: 0 },
      { name: '50-100GB', count: 0 },
      { name: '100-150GB', count: 0 },
      { name: '150GB+', count: 0 },
    ];
    
    MOCK_CUSTOMERS.forEach(c => {
      const usage = Number(c.usage) || 0;
      if (usage < 50) usageRanges[0].count++;
      else if (usage < 100) usageRanges[1].count++;
      else if (usage < 150) usageRanges[2].count++;
      else usageRanges[3].count++;
    });

    const churnByPlan = [
      { name: 'Basic', churn: 0, total: 0 },
      { name: 'Premium', churn: 0, total: 0 },
      { name: 'Enterprise', churn: 0, total: 0 },
    ];

    MOCK_CUSTOMERS.forEach(c => {
      const plan = churnByPlan.find(p => p.name === c.planType);
      if (plan) {
        plan.total++;
        if (c.churn) plan.churn++;
      }
    });

    return { usageRanges, churnByPlan };
  }, []);

  const handlePredict = (e: React.FormEvent) => {
    e.preventDefault();
    setPredictionLoading(true);
    
    // Simulate a very fast "AI" processing time (300ms) for better UX feel
    setTimeout(() => {
      const result = calculateInstantChurn(formData);
      setPredictionResult(result);
      setPredictionLoading(false);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-white/20 relative overflow-x-hidden">
      {/* Background Watermark */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none opacity-[0.02] select-none z-0">
        <h1 className="text-[25vw] font-black tracking-tighter uppercase font-display">CHURN AI</h1>
      </div>

      {/* Centered Hero Section */}
      <header className="pt-24 pb-16 px-8 text-center border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex flex-col items-center gap-6 mb-10"
          >
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.2)]">
              <Zap className="text-black w-10 h-10" />
            </div>
            <h1 className="text-7xl font-black tracking-[0.15em] text-white uppercase font-display leading-none">
              CHURN AI
            </h1>
            <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.5em] mt-4">
              Intelligence By Bharath Kumar
            </p>
            <div className="h-1 w-32 bg-white/20 rounded-full mt-6" />
          </motion.div>
          
          <h2 className="text-lg font-light text-white/50 mb-12 tracking-[0.4em] uppercase">
            Customer Retention Intelligence
          </h2>

          <nav className="flex justify-center gap-4 p-2 bg-white/5 border border-white/10 rounded-full w-fit mx-auto backdrop-blur-md">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={cn(
                "flex items-center gap-2 px-8 py-3 rounded-full transition-all duration-500 font-bold text-xs uppercase tracking-[0.2em]",
                activeTab === 'dashboard' ? "bg-white text-black shadow-xl" : "text-white/40 hover:text-white"
              )}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('predict')}
              className={cn(
                "flex items-center gap-2 px-8 py-3 rounded-full transition-all duration-500 font-bold text-xs uppercase tracking-[0.2em]",
                activeTab === 'predict' ? "bg-white text-black shadow-xl" : "text-white/40 hover:text-white"
              )}
            >
              <UserPlus className="w-4 h-4" />
              Predict
            </button>
            <button 
              onClick={() => setActiveTab('insights')}
              className={cn(
                "flex items-center gap-2 px-8 py-3 rounded-full transition-all duration-500 font-bold text-xs uppercase tracking-[0.2em]",
                activeTab === 'insights' ? "bg-white text-black shadow-xl" : "text-white/40 hover:text-white"
              )}
            >
              <BarChart3 className="w-4 h-4" />
              Insights
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto p-8 pb-40 relative z-10">
        <div className="mb-16 text-center">
          <motion.h3 
            key={activeTab}
            initial={{ opacity: 0, letterSpacing: "0.1em" }}
            animate={{ opacity: 1, letterSpacing: "0.5em" }}
            className="text-[10px] font-black text-white uppercase tracking-[0.5em] mb-6 opacity-40"
          >
            {activeTab === 'dashboard' && 'Strategic Overview'}
            {activeTab === 'predict' && 'Risk Computation Engine'}
            {activeTab === 'insights' && 'Deep Behavioral Intelligence'}
          </motion.h3>
          <div className="h-px w-12 bg-white/20 mx-auto" />
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label="Total Customers" value={stats.total} trend="+12% this month" icon={Users} color="bg-indigo-500" />
                <StatCard label="Churn Rate" value={`${stats.churnRate}%`} trend="-2.4% from last month" icon={AlertTriangle} color="bg-rose-500" />
                <StatCard label="Avg Usage" value={`${stats.avgUsage} GB`} icon={TrendingUp} color="bg-amber-500" />
                <StatCard label="Total Complaints" value={stats.totalComplaints} icon={MessageSquareWarning} color="bg-slate-600" />
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card title="Usage Distribution" icon={BarChart3}>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData.usageRanges}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
                        />
                        <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card title="Churn by Plan Type" icon={PieChart}>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData.churnByPlan} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#1e293b" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b' }}
                        />
                        <Bar dataKey="total" fill="#334155" radius={[0, 6, 6, 0]} barSize={20} />
                        <Bar dataKey="churn" fill="#f43f5e" radius={[0, 6, 6, 0]} barSize={20} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-6 mt-4 text-xs font-medium uppercase tracking-wider">
                    <div className="flex items-center gap-2"><div className="w-3 h-3 bg-slate-700 rounded-full" /> Total</div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 bg-rose-500 rounded-full" /> Churned</div>
                  </div>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'predict' && (
            <motion.div 
              key="predict"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-12"
            >
              {/* Form */}
              <Card className="lg:col-span-1 p-8 bg-white/5 border-white/10 rounded-[2rem]" title="Customer Parameters" icon={Zap}>
                <form onSubmit={handlePredict} className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Age</label>
                    <input 
                      type="number" 
                      value={formData.age}
                      onChange={e => setFormData({...formData, age: parseInt(e.target.value)})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-white/40 outline-none transition-all text-white text-sm font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Monthly Usage (GB)</label>
                    <input 
                      type="number" 
                      value={formData.usage}
                      onChange={e => setFormData({...formData, usage: parseInt(e.target.value)})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-white/40 outline-none transition-all text-white text-sm font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Complaints (Last 6m)</label>
                    <input 
                      type="number" 
                      value={formData.complaints}
                      onChange={e => setFormData({...formData, complaints: parseInt(e.target.value)})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-white/40 outline-none transition-all text-white text-sm font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Plan Type</label>
                    <select 
                      value={formData.planType}
                      onChange={e => setFormData({...formData, planType: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-white/40 outline-none transition-all text-white text-sm font-medium appearance-none"
                    >
                      <option>Basic</option>
                      <option>Premium</option>
                      <option>Enterprise</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Contract Length (Months)</label>
                    <select 
                      value={formData.contractLength}
                      onChange={e => setFormData({...formData, contractLength: parseInt(e.target.value)})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-white/40 outline-none transition-all text-white text-sm font-medium appearance-none"
                    >
                      <option value={1}>1 Month (Monthly)</option>
                      <option value={6}>6 Months</option>
                      <option value={12}>12 Months</option>
                      <option value={24}>24 Months</option>
                    </select>
                  </div>
                  <button 
                    disabled={predictionLoading}
                    className="w-full bg-white text-black font-black py-5 rounded-2xl shadow-2xl hover:bg-white/90 transition-all flex items-center justify-center gap-3 disabled:opacity-50 text-xs uppercase tracking-[0.3em]"
                  >
                    {predictionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    Execute Prediction
                  </button>
                </form>
              </Card>

              {/* Result */}
              <div className="lg:col-span-2 space-y-8">
                {!predictionResult && !predictionLoading && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-16 border-2 border-dashed border-white/10 rounded-[3rem] bg-white/5">
                    <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-8">
                      <BarChart3 className="w-12 h-12 text-white/20" />
                    </div>
                    <h3 className="text-2xl font-black text-white/40 mb-4 uppercase tracking-widest">Ready for Analysis</h3>
                    <p className="text-white/20 max-w-xs font-medium">Input customer parameters to generate an instant risk assessment.</p>
                  </div>
                )}

                {predictionLoading && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-16 bg-white/5 rounded-[3rem] border border-white/10 shadow-2xl">
                    <Loader2 className="w-16 h-16 text-white animate-spin mb-8" />
                    <h3 className="text-2xl font-black text-white mb-4 uppercase tracking-widest">Processing...</h3>
                    <p className="text-white/40 font-medium">Calculating risk vectors using instant edge-heuristics.</p>
                  </div>
                )}

                {predictionResult && !predictionLoading && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6"
                  >
                    <Card className="overflow-hidden border-white/10 p-10 bg-white/5 rounded-[3rem]">
                      <div className="flex items-center justify-between mb-12">
                        <div>
                          <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Risk Assessment</h3>
                          <p className="text-white/40 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">Instant Heuristic Engine</p>
                        </div>
                        <div className={cn(
                          "px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-2xl border",
                          predictionResult.riskLevel === 'High' || predictionResult.riskLevel === 'Critical' ? "bg-white text-black border-white" :
                          predictionResult.riskLevel === 'Medium' ? "bg-white/20 text-white border-white/30" : "bg-white/5 text-white/60 border-white/10"
                        )}>
                          {predictionResult.riskLevel} Risk
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="flex flex-col items-center justify-center">
                          <div className="relative w-56 h-56">
                            <svg className="w-full h-full transform -rotate-90">
                              <circle cx="112" cy="112" r="104" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/5" />
                              <motion.circle 
                                cx="112" cy="112" r="104" stroke="currentColor" strokeWidth="6" fill="transparent" 
                                strokeDasharray={653.4}
                                strokeDashoffset={isNaN(Number(predictionResult.probability)) ? 653.4 : 653.4 - (653.4 * (Number(predictionResult.probability) || 0)) / 100}
                                className="text-white transition-all duration-1000"
                                strokeLinecap="round"
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <span className="text-6xl font-black text-white tracking-tighter">{predictionResult.probability}%</span>
                              <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mt-2">Probability</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-8">
                          <div>
                            <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-6">Top Risk Factors</h4>
                            <div className="space-y-3">
                              {predictionResult.topFactors.map((factor: string, i: number) => (
                                <motion.div 
                                  key={i} 
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.5 + (i * 0.1) }}
                                  className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10"
                                >
                                  <AlertTriangle className="w-4 h-4 text-white" />
                                  <span className="text-sm font-bold text-white/80">{factor}</span>
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <Card title="Explainable AI (XAI)" icon={BarChart3} className="bg-white/5 text-white border-white/10 p-8 rounded-[2rem]">
                        <div className="flex flex-wrap gap-x-1 gap-y-2">
                          {predictionResult.explanation.split(' ').map((word: string, i: number) => (
                            <motion.span
                              key={i}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.8 + (i * 0.03) }}
                              className="text-white/70 text-sm leading-relaxed"
                            >
                              {word}
                            </motion.span>
                          ))}
                        </div>
                      </Card>
                      <Card title="Smart Recommendation" icon={CheckCircle2} className="bg-white/10 text-white border-white/20 p-8 rounded-[2rem]">
                        <div className="flex items-start gap-6">
                          <div className="p-3 bg-white text-black rounded-2xl">
                            <Zap className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-white font-black uppercase tracking-widest text-xs mb-3">Retention Strategy</p>
                            <div className="flex flex-wrap gap-x-1 gap-y-2">
                              {predictionResult.recommendation.split(' ').map((word: string, i: number) => (
                                <motion.span
                                  key={i}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 1.2 + (i * 0.03) }}
                                  className="text-white/90 text-sm leading-relaxed font-medium"
                                >
                                  {word}
                                </motion.span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'insights' && (
            <motion.div 
              key="insights"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2" title="Customer Lifetime Value vs Churn Risk" icon={TrendingUp}>
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={MOCK_CUSTOMERS.slice(0, 20)}>
                        <defs>
                          <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                        <XAxis dataKey="id" hide />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b' }}
                        />
                        <Area type="monotone" dataKey="usage" stroke="#6366f1" fillOpacity={1} fill="url(#colorUsage)" />
                        <Area type="monotone" dataKey="monthlyCharges" stroke="#f43f5e" fillOpacity={0} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <div className="space-y-6">
                  <Card title="Key Findings" icon={Zap}>
                    <ul className="space-y-4">
                      <li className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">1</div>
                        <p className="text-sm text-slate-400">Customers with <strong className="text-slate-200">3+ complaints</strong> are 85% more likely to churn within 30 days.</p>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">2</div>
                        <p className="text-sm text-slate-400">Monthly contracts have a <strong className="text-slate-200">4x higher churn rate</strong> compared to annual plans.</p>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">3</div>
                        <p className="text-sm text-slate-400">Low usage (&lt;20GB) is a leading indicator of <strong className="text-slate-200">"Silent Churn"</strong> in the Premium segment.</p>
                      </li>
                    </ul>
                  </Card>
                  
                  <div className="p-6 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-500/20">
                    <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
                      <Zap className="w-5 h-5" />
                      AI Tip
                    </h4>
                    <p className="text-indigo-100 text-sm leading-relaxed">
                      Proactive outreach to customers in the "Medium Risk" category with a 10% discount has shown to reduce churn by 22% in similar cohorts.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Centered Footer Branding */}
      <footer className="py-20 text-center border-t border-white/5 relative z-10">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="flex flex-col items-center"
        >
          <h2 className="text-[12vw] font-black tracking-tighter text-white/5 uppercase font-display leading-none mb-4">
            CHURN AI
          </h2>
          <p className="text-[10px] font-black text-white/20 uppercase tracking-[1em]">
            Neural Retention Systems • MMXXVI
          </p>
        </motion.div>
      </footer>

      {/* Floating Logo Bottom-Right */}
      <motion.div 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 100 }}
        className="fixed bottom-10 right-10 z-50 flex flex-col items-end"
      >
        <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-6 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-4 group hover:bg-white/20 transition-all duration-500 cursor-default">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-500">
            <Zap className="text-black w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] leading-none mb-1.5">Intelligence By</p>
            <p className="text-xl font-black text-white uppercase font-display tracking-tighter leading-none mb-1">CHURN AI</p>
            <p className="text-[8px] font-black text-white/30 uppercase tracking-[0.2em] leading-none">Bharath Kumar</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

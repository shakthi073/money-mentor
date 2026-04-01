import React, { useState, useEffect } from "react";
import "./App.css";
import { PieChart, Pie, Tooltip, Cell, ResponsiveContainer } from "recharts";
import { 
  Wallet, Target, TrendingUp, DollarSign, PlusCircle, 
  Flame, LayoutDashboard, Lightbulb, AlertTriangle, 
  CheckCircle, Info, PieChart as PieChartIcon 
} from "lucide-react";

import { calculateFIRE } from "./utils/fire";
import { generateInsights } from "./utils/advisor";
import AIChat from "./components/AIChat";
import FireAccelerator from "./components/FireAccelerator";
import DreamLifeEstimator from "./components/DreamLifeEstimator";

const COLORS = ['#38bdf8', '#818cf8', '#34d399', '#f472b6', '#fbbf24', '#f87171'];

function App() {
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");

  const [currentAge, setCurrentAge] = useState("");
  const [targetAge, setTargetAge] = useState("");
  const [lifestyle, setLifestyle] = useState("1"); 

  const [result, setResult] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("expenses");
    if (saved) {
      setExpenses(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  const incomeNum = Number(income) || 0;
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const savings = incomeNum - totalExpenses;
  const savingsRate = incomeNum > 0 ? (savings / incomeNum) * 100 : 0;

  const addExpense = () => {
    if (!amount || !category) return;
    const newExpense = {
      id: Date.now(),
      amount: Number(amount),
      category
    };
    setExpenses(prev => [...prev, newExpense]);
    setAmount("");
    setCategory("");
  };

  const generatePlan = () => {
    if (!income || !currentAge || !targetAge) {
      alert("Please fill out Income and Ages to generate a plan.");
      return;
    }

    const baseExpense = totalExpenses > 0 ? totalExpenses : incomeNum * 0.7;
    const lifestyleMultiplier = parseFloat(lifestyle);

    const fireData = calculateFIRE({
      currentAge,
      targetAge,
      baseExpense,
      yearlySavings: savings > 0 ? savings * 12 : 0,
      lifestyleMultiplier,
      expectedReturnRate: 12, // 12% equity return assumption
      inflationRate: 6       // 6% inflation assumption
    });

    if (fireData.error) {
      alert(fireData.error);
      return;
    }

    const insights = generateInsights({
      savingsRate,
      actualYearsToFire: fireData.actualYearsToFire,
      yearsToRetire: fireData.yearsToRetire,
      recommendedSIP: fireData.recommendedSIP,
      monthlySavings: savings
    });

    setResult({
      ...fireData,
      savingsRate: savingsRate.toFixed(1),
      insights
    });
  };

  const getChartData = () => {
    const dataMap = {};
    expenses.forEach(e => {
       if(!dataMap[e.category]) dataMap[e.category] = 0;
       dataMap[e.category] += e.amount;
    });
    return Object.keys(dataMap).map(k => ({ name: k, value: dataMap[k] }));
  };

  const expenseChartData = getChartData();

  const renderInsightIcon = (type) => {
    switch(type) {
      case 'warning': return <AlertTriangle className="insight-icon" size={20} color="#f59e0b" />;
      case 'success': return <CheckCircle className="insight-icon" size={20} color="#10b981" />;
      case 'error': return <AlertTriangle className="insight-icon" size={20} color="#ef4444" />;
      case 'info': default: return <Info className="insight-icon" size={20} color="#38bdf8" />;
    }
  };

  return (
    <div className="container" style={{maxWidth: '1200px'}}>
      <header>
        <h1><Flame size={36} color="#38bdf8" /> Money Mentor</h1>
        <p style={{ color: '#94a3b8' }}>Your personal AI-driven path to Financial Independence</p>
      </header>

      <div className="dashboard-layout">
        <div className="dashboard-content">

      <div className="grid">
        <div className="card">
          <h2><Wallet size={24} /> Income Hub</h2>
          <div className="input-group">
            <label>Monthly Take-Home Income (₹)</label>
            <input
              type="number"
              placeholder="e.g. 100000"
              value={income}
              onChange={e => setIncome(e.target.value)}
            />
          </div>
          <div className="grid" style={{marginTop: '16px'}}>
            <div className="stat-box">
              <span className="stat-box-label">Monthly Savings</span>
              <span className="stat-box-value">₹{savings > 0 ? savings.toLocaleString() : 0}</span>
            </div>
            <div className="stat-box">
              <span className="stat-box-label">Savings Rate</span>
              <span className="stat-box-value">{savingsRate.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="card">
           <h2><DollarSign size={24} /> Add Expense</h2>
           <div className="grid">
             <div className="input-group">
               <label>Amount (₹)</label>
               <input
                 type="number"
                 placeholder="e.g. 5000"
                 value={amount}
                 onChange={e => setAmount(e.target.value)}
               />
             </div>
             <div className="input-group">
               <label>Category</label>
               <select
                 value={category}
                 onChange={e => setCategory(e.target.value)}
               >
                 <option value="">Select...</option>
                 <option value="Housing">Housing</option>
                 <option value="Food">Food</option>
                 <option value="Transport">Transport</option>
                 <option value="Shopping">Shopping</option>
                 <option value="Entertainment">Entertainment</option>
                 <option value="Utilities">Utilities</option>
               </select>
             </div>
           </div>
           <button onClick={addExpense}>
             <PlusCircle size={20} /> Record Expense
           </button>

           <div style={{marginTop: '20px'}}>
             <span className="stat-box-label">Total Current Expenses</span>
             <div style={{fontSize: '1.25rem', fontWeight: 'bold'}}>₹{totalExpenses.toLocaleString()}</div>
           </div>
        </div>
      </div>

      <div className="card">
        <h2><PieChartIcon size={24} /> Expense Breakdown</h2>
        {expenseChartData.length > 0 ? (
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={expenseChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={60}
                  paddingAngle={5}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {expenseChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value) => `₹${value.toLocaleString()}`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-state">
            <PieChartIcon size={48} />
            <p>No expenses logged yet. Add some to see your breakdown.</p>
          </div>
        )}
      </div>

      <div className="card">
        <h2><Target size={24} /> FIRE Calculator</h2>
        <div className="grid">
          <div className="input-group">
            <label>Current Age</label>
            <input
              type="number"
              placeholder="e.g. 25"
              value={currentAge}
              onChange={e => setCurrentAge(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Target Retirement Age</label>
            <input
              type="number"
              placeholder="e.g. 40"
              value={targetAge}
              onChange={e => setTargetAge(e.target.value)}
            />
          </div>
          <DreamLifeEstimator onMultiplierChange={setLifestyle} />
        </div>
        <button onClick={generatePlan}>
          <TrendingUp size={20} /> Generate Intelligence Plan
        </button>
      </div>

      {result && (
        <div className="card" style={{ border: '1px solid rgba(56, 189, 248, 0.3)' }}>
          <h2><LayoutDashboard size={24} /> Your FIRE Blueprint</h2>
          
          <div className="grid" style={{ marginBottom: '24px', marginTop: '16px' }}>
            <div className="stat-box" style={{ background: 'rgba(56, 189, 248, 0.1)' }}>
              <span className="stat-box-label">Target Corpus</span>
              <span className="stat-box-value">₹{result.fireAmountNeeded.toLocaleString()}</span>
              <span style={{fontSize: '0.75rem', color: '#38bdf8', marginTop: '4px'}}>*Includes 6% Annual Inflation</span>
            </div>
            <div className="stat-box" style={{ background: 'rgba(129, 140, 248, 0.1)' }}>
              <span className="stat-box-label">Est. Monthly Expense (Age {targetAge})</span>
              <span className="stat-box-value">₹{result.futureMonthlyExpense.toLocaleString()}</span>
              <span style={{fontSize: '0.75rem', color: '#818cf8', marginTop: '4px'}}>*With Dream Life Multiplier</span>
            </div>
            <div className="stat-box" style={{ background: 'rgba(52, 211, 153, 0.1)' }}>
              <span className="stat-box-label">Recommended Monthly SIP</span>
              <span className="stat-box-value">₹{result.recommendedSIP.toLocaleString()}</span>
            </div>
            <div className="stat-box" style={{ background: 'rgba(251, 191, 36, 0.1)' }}>
              <span className="stat-box-label">Projected FIRE Timeline</span>
              <span className="stat-box-value">
                {result.actualYearsToFire ? `${result.actualYearsToFire} years` : 'Unattainable'}
              </span>
            </div>
          </div>

          <h3 style={{display: 'flex', alignItems: 'center', gap: '8px'}}><Lightbulb size={20} /> AI Financial Insights</h3>
          <div style={{marginTop: '16px'}}>
            {result.insights.map((insight, idx) => (
              <div key={idx} className={`insight-item ${insight.type}`}>
                {renderInsightIcon(insight.type)}
                <div className="insight-text">{insight.message}</div>
              </div>
            ))}
          </div>

          <FireAccelerator 
            baseFireData={result}
            currentAge={currentAge}
            targetAge={targetAge}
            baseExpense={totalExpenses > 0 ? totalExpenses : incomeNum * 0.7}
            yearlySavings={savings > 0 ? savings * 12 : 0}
            lifestyleMultiplier={parseFloat(lifestyle)}
            expectedReturnRate={12}
            inflationRate={6}
          />
        </div>
      )}
      </div>

      <div className="dashboard-sidebar">
        <AIChat fireData={result} expenses={expenses} income={incomeNum} />
      </div>

    </div>
    </div>
  );
}

export default App;
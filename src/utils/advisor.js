export const generateInsights = ({
  savingsRate,
  actualYearsToFire,
  yearsToRetire,
  recommendedSIP,
  monthlySavings
}) => {
  const insights = [];

  if (savingsRate < 20) {
    insights.push({
      type: "error",
      message: "Priority Alert: Your savings rate is severely underperforming at under 20%. To achieve early retirement, you must ruthlessly cut discretionary spending immediately."
    });
  } else if (savingsRate >= 40) {
    insights.push({
      type: "success",
      message: "Excellent capital allocation. A savings rate over 40% demonstrates the extreme discipline required for rapid wealth accumulation."
    });
  } else {
    insights.push({
      type: "warning",
      message: "Your savings rate is acceptable for normal retirement, but inadequate for aggressive FIRE. We need to optimize your cash flow further."
    });
  }

  if (actualYearsToFire) {
    if (actualYearsToFire > yearsToRetire) {
      insights.push({
        type: "error",
        message: `Mathematics check: You are projected to miss your retirement target by ${Math.ceil(actualYearsToFire - yearsToRetire)} years. We must significantly increase your monthly SIP.`
      });
    } else {
      insights.push({
        type: "success",
        message: "Status: On Track. Your current trajectory secures financial independence ahead of schedule. Maintain extreme discipline."
      });
    }
  } else if (monthlySavings <= 0) {
    insights.push({
      type: "error",
      message: "Critical Failure: You are operating at a deficit or zero margin. You cannot achieve financial independence without surplus capital. Audit your expenses today."
    });
  }

  if (monthlySavings > 0 && monthlySavings < recommendedSIP) {
    insights.push({
      type: "info",
      message: `Consider increasing your monthly investments by ₹${Math.round(recommendedSIP - monthlySavings)} to securely hit your exact FIRE target.`
    });
  }

  return insights;
};

export const analyzeExpenses = (expenses, incomeNum) => {
  if (!expenses || expenses.length === 0 || !incomeNum) return null;
  
  const categories = {};
  expenses.forEach(e => {
    categories[e.category] = (categories[e.category] || 0) + e.amount;
  });

  const alerts = [];
  
  // Rule checks
  if (categories['Housing'] && categories['Housing'] > incomeNum * 0.3) {
    alerts.push(`Housing costs are ${(categories['Housing']/incomeNum*100).toFixed(1)}% of your income. The recommended max is 30%. Consider downsizing if it prevents you from investing.`);
  }
  
  const discretionary = (categories['Entertainment'] || 0) + (categories['Shopping'] || 0) + (categories['Food'] || 0); // Assuming Food > basic groceries
  if (discretionary > incomeNum * 0.3) {
    alerts.push(`You are spending ${(discretionary/incomeNum*100).toFixed(1)}% of your income on discretionary categories (Shopping, Entertainment, Food). Cutting this down will massively speed up your FIRE timeline.`);
  }

  return alerts.length > 0 ? alerts : ["Your expense ratios look mathematically sound compared to your income!"];
};

export const resolveChatQuery = (query, knowledgeBase, fireData, expensesAnalysis) => {
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes('sip')) return knowledgeBase.sip;
  if (lowerQuery.includes('index fund') || lowerQuery.includes('index') || lowerQuery.includes('invest')) return knowledgeBase.index_funds;
  if (lowerQuery.includes('fire')) return knowledgeBase.fire;
  if (lowerQuery.includes('50/30/20') || lowerQuery.includes('rule') || lowerQuery.includes('budget')) return knowledgeBase['50_30_20'];
  if (lowerQuery.includes('emergency')) return knowledgeBase.emergency_fund;
  if (lowerQuery.includes('compound')) return knowledgeBase.compound_interest;

  if (lowerQuery.includes('expense') || lowerQuery.includes('spending') || lowerQuery.includes('cut')) {
    if (!expensesAnalysis) return "Add your income and expenses first so I can analyze them!";
    return "Based on my analysis: " + expensesAnalysis.join(" ");
  }

  if (lowerQuery.includes('reduce') || lowerQuery.includes('faster') || lowerQuery.includes('accelerate')) {
    return "To reduce your FIRE timeline, you must increase your savings rate. Try using the FIRE Accelerator slider above to see how investing an extra ₹5000/month shaves years off your target!";
  }

  return "I am your Wealth Manager. Ask me targeted questions regarding your SIP allocations, Index Funds, the 50/30/20 strategy, or prompt me to analyze your current expense sheet for structural inefficiencies.";
};

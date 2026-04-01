import React, { useState, useEffect } from 'react';
import { calculateFIRE } from '../utils/fire';
import { TrendingDown, Zap } from 'lucide-react';

const FireAccelerator = ({ baseFireData, currentAge, targetAge, baseExpense, yearlySavings, lifestyleMultiplier, expectedReturnRate, inflationRate }) => {
  const [extraSIP, setExtraSIP] = useState(0);
  const [acceleratedData, setAcceleratedData] = useState(null);

  useEffect(() => {
    if (!baseFireData || !baseFireData.actualYearsToFire) return;

    if (extraSIP > 0) {
      const newSavings = yearlySavings + (extraSIP * 12);
      const newFireData = calculateFIRE({
        currentAge,
        targetAge,
        baseExpense,
        yearlySavings: newSavings,
        lifestyleMultiplier,
        expectedReturnRate,
        inflationRate
      });
      setAcceleratedData(newFireData);
    } else {
      setAcceleratedData(null);
    }
  }, [extraSIP, baseFireData, currentAge, targetAge, baseExpense, yearlySavings, lifestyleMultiplier, expectedReturnRate, inflationRate]);

  if (!baseFireData || !baseFireData.actualYearsToFire) return null;

  const originalYears = parseFloat(baseFireData.actualYearsToFire);
  const newYears = acceleratedData && acceleratedData.actualYearsToFire 
                   ? parseFloat(acceleratedData.actualYearsToFire) 
                   : originalYears;

  const yearsSaved = Math.max(0, originalYears - newYears).toFixed(1);

  return (
    <div style={{ padding: '20px', background: 'rgba(52, 211, 153, 0.05)', borderRadius: '12px', border: '1px solid rgba(52, 211, 153, 0.2)', marginTop: '20px' }}>
      <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>
        <Zap size={20} /> FIRE Accelerator
      </h3>
      
      <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '16px' }}>
        See how much faster you can retire by increasing your monthly investments.
      </p>

      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span>Extra Monthly SIP:</span>
          <span style={{ fontWeight: 'bold', color: '#34d399' }}>+₹{extraSIP.toLocaleString()}</span>
        </div>
        <input 
          type="range" 
          min="0" 
          max="50000" 
          step="1000" 
          value={extraSIP} 
          onChange={(e) => setExtraSIP(Number(e.target.value))}
          style={{ width: '100%', cursor: 'pointer', accentColor: '#34d399' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
          <span>₹0</span>
          <span>₹50,000</span>
        </div>
      </div>

      {extraSIP > 0 && (
        <div style={{ background: 'rgba(52, 211, 153, 0.1)', padding: '16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <TrendingDown size={32} color="#10b981" />
          <div>
            <div style={{ fontSize: '0.9rem', color: '#e2e8f0' }}>New FIRE Timeline</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#10b981' }}>
              {newYears} years <span style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 'normal' }}>(-{yearsSaved} years)</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
              By investing ₹{extraSIP.toLocaleString()} more, you literally buy back {yearsSaved} years of your life!
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FireAccelerator;

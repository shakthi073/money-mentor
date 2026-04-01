import React, { useState, useEffect } from 'react';
import { Plane, Home, Coffee } from 'lucide-react';

const DreamLifeEstimator = ({ onMultiplierChange }) => {
  const [location, setLocation] = useState(1);
  const [travel, setTravel] = useState(1);
  const [lifestyle, setLifestyle] = useState(1);

  useEffect(() => {
    const multiplier = parseFloat((location * travel * lifestyle).toFixed(2));
    onMultiplierChange(multiplier);
  }, [location, travel, lifestyle, onMultiplierChange]);

  return (
    <div style={{ padding: '16px', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '12px', border: '1px solid rgba(56, 189, 248, 0.2)', marginBottom: '16px', gridColumn: '1 / -1' }}>
      <h3 style={{ margin: '0 0 16px 0', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Coffee size={20} /> Design Your Dream Life
      </h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0', fontSize: '0.9rem', marginBottom: '8px' }}>
            <Home size={16} color="#94a3b8" /> Target Location
          </label>
          <select value={location} onChange={e => setLocation(Number(e.target.value))}>
            <option value="0.8">Low Cost / Rural (80% costs)</option>
            <option value="1">Standard Tier 2 City / Same Level</option>
            <option value="1.3">Major Metro (Tier 1) / HCOL (130% costs)</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0', fontSize: '0.9rem', marginBottom: '8px' }}>
            <Plane size={16} color="#94a3b8" /> Travel
          </label>
          <select value={travel} onChange={e => setTravel(Number(e.target.value))}>
            <option value="0.9">Minimal / Local Travel</option>
            <option value="1">Standard (1-2 trips/year)</option>
            <option value="1.2">Frequent International</option>
            <option value="1.5">Luxury Nomad</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0', fontSize: '0.9rem', marginBottom: '8px' }}>
            <Coffee size={16} color="#94a3b8" /> Living Standard
          </label>
          <select value={lifestyle} onChange={e => setLifestyle(Number(e.target.value))}>
            <option value="0.8">Lean FIRE (Strictly essentials, frugal)</option>
            <option value="1">Standard FIRE (Current habits)</option>
            <option value="1.3">Fat FIRE (Luxury, no budgeting)</option>
          </select>
        </div>

      </div>
      
      <div style={{ marginTop: '16px', fontSize: '0.85rem', color: '#fbbf24', fontStyle: 'italic', background: 'rgba(251, 191, 36, 0.1)', padding: '10px', borderRadius: '8px' }}>
        <strong>Impact:</strong> This customized retirement profile means you require <strong>{(location * travel * lifestyle).toFixed(2)}x</strong> the cost of your current baseline expenses to sustain your dream life.
      </div>
    </div>
  );
};

export default DreamLifeEstimator;

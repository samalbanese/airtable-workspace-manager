import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export function DemoBanner() {
  const { exitDemoMode } = useAppContext();
  const [isExiting, setIsExiting] = useState(false);

  const handleExit = async () => {
    setIsExiting(true);
    try {
      await exitDemoMode();
    } finally {
      setIsExiting(false);
    }
  };

  return (
    <div className="demo-strip">
      <strong>Cedar &amp; Pine Goods</strong>
      <span>You're viewing sample data from a fictional company.</span>
      <button onClick={handleExit} disabled={isExiting} className="disabled:opacity-50">
        {isExiting ? 'Exiting...' : 'Exit sample data'}
      </button>
    </div>
  );
}

export default DemoBanner;

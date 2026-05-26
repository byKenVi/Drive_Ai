import React, { useEffect, useState } from 'react';

export default function TopProgressBar({ progress }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (progress > 0 && progress < 100) {
      setVisible(true);
    } else if (progress >= 100) {
      // Keep bar visible briefly at 100% then hide
      const t = setTimeout(() => setVisible(false), 600);
      return () => clearTimeout(t);
    } else {
      setVisible(false);
    }
  }, [progress]);

  if (!visible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[200] h-[3px] bg-surface">
      <div
        className="h-full bg-accent transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

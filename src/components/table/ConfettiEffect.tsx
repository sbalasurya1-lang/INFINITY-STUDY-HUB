import React, { useEffect, useRef } from 'react';
import { triggerPartyPopperConfetti } from '../../utils/confettiAndSound';

export const ConfettiEffect: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      triggerPartyPopperConfetti(canvasRef.current);
    }
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50 w-full h-full"
    />
  );
};

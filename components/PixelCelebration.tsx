import React from 'react';

export const PixelCelebration: React.FC = () => {
  // Generate random positions for coins
  const coins = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100, // 0-100%
    delay: Math.random() * 2,  // 0-2s delay
    duration: 1 + Math.random() * 1.5, // 1-2.5s fall duration
  }));

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center overflow-hidden">
      {/* Celebration Image */}
      <div className="z-10 animate-bounce">
        <img 
          src="/images/celebration.png" 
          alt="大吉大利" 
          className="w-64 h-64 object-contain drop-shadow-[8px_8px_0_rgba(0,0,0,0.8)]"
        />
      </div>

      {/* Falling Coins */}
      {coins.map((coin) => (
        <div
          key={coin.id}
          className="absolute w-4 h-4 bg-yellow-400 border-2 border-black shadow-[2px_2px_0_0_rgba(0,0,0,0.5)]"
          style={{
            left: `${coin.left}%`,
            top: '-20px',
            animation: `pixel-fall ${coin.duration}s linear infinite`,
            animationDelay: `${coin.delay}s`,
          }}
        />
      ))}
      
      <style>{`
        @keyframes pixel-fall {
          0% {
            transform: translateY(-20px) rotate(0deg);
            opacity: 1;
          }
          80% {
             opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

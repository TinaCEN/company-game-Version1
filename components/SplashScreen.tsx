
import React from 'react';

interface Props {
  onStart: () => void;
}

export const SplashScreen: React.FC<Props> = ({ onStart }) => {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center relative overflow-hidden cursor-pointer" onClick={onStart}>
      
      {/* Background GIF */}
      <img 
        src="/images/splash_bg.gif" 
        alt="Splash Screen" 
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      {/* Start Button */}
      <div className="absolute bottom-16 animate-pulse z-20">
          <img 
            src="/images/start_btn.png" 
            alt="Press Start" 
            className="w-48 active:scale-95 transition-transform"
            onClick={(e) => { e.stopPropagation(); onStart(); }}
          />
      </div>

      <div className="absolute bottom-4 text-white/50 text-[10px] font-mono z-20">
          © 2024 WASTELAND INC.
      </div>
    </div>
  );
};

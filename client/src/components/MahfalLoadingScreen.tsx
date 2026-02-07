/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Mahfal Loading Screen - شاشة تحميل محفل
 * Elegant white background with animated logo
 * ═══════════════════════════════════════════════════════════════════════════════
 */

export function MahfalLoadingScreen() {
  return (
    <div className="fixed inset-0 bg-white flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-6">
        {/* Logo with elegant animation */}
        <div className="animate-pulse-slow">
          <img 
            src="/mahfal-logo.png" 
            alt="محفل" 
            className="h-32 w-auto animate-scale-fade"
          />
        </div>
        
        {/* Loading text */}
        <div className="text-center space-y-3">
          <p className="text-lg font-semibold text-[#7e001c] animate-fade-in">
            جاري التحميل...
          </p>
          <p className="text-sm text-gray-500 animate-fade-in-delay">
            محفل لتخطيط وإدارة المناسبات
          </p>
        </div>
        
        {/* Loading dots */}
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-[#7e001c] animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-3 h-3 rounded-full bg-[#7e001c] animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-3 h-3 rounded-full bg-[#7e001c] animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
      
      <style>{`
        @keyframes scale-fade {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.9;
          }
        }
        
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-scale-fade {
          animation: scale-fade 2s ease-in-out infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        
        .animate-fade-in-delay {
          animation: fade-in 0.6s ease-out 0.2s both;
        }
      `}</style>
    </div>
  );
}

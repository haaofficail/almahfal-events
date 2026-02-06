export default function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-mahfal-50 to-white">
      <div className="text-center space-y-4">
        <div className="relative w-16 h-16 mx-auto">
          <div className="absolute inset-0 border-4 border-mahfal-200 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-mahfal-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <p className="text-mahfal-600 font-arabic text-lg">جارٍ التحميل...</p>
      </div>
    </div>
  );
}

import { AlertTriangle } from "lucide-react";

const ErrorMessage = ({ message = "Something went wrong.", onRetry }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center bg-white border border-gray-200 rounded-2xl">
    <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
      <AlertTriangle className="w-7 h-7 text-red-500" strokeWidth={1.5} />
    </div>
    <h3 className="text-base font-semibold text-gray-700">Error</h3>
    <p className="text-sm text-gray-500 mt-1 max-w-sm">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="mt-4 px-4 py-2 text-sm font-medium bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition"
      >
        Retry
      </button>
    )}
  </div>
);

export default ErrorMessage;

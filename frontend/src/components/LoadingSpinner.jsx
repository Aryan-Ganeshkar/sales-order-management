import { Loader2 } from "lucide-react";

const LoadingSpinner = ({ label = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center py-16 text-gray-500">
    <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-3" strokeWidth={2} />
    <span className="text-sm">{label}</span>
  </div>
);

export default LoadingSpinner;

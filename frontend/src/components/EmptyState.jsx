import { Inbox } from "lucide-react";

const EmptyState = ({ title = "No records found", subtitle = "Try adjusting your search or filters." }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center bg-white border border-gray-200 rounded-2xl">
    <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
      <Inbox className="w-7 h-7 text-gray-400" strokeWidth={1.5} />
    </div>
    <h3 className="text-base font-semibold text-gray-700">{title}</h3>
    <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
  </div>
);

export default EmptyState;

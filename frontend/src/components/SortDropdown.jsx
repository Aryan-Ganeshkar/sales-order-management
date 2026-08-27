import { ArrowUpNarrowWide, ArrowDownWideNarrow } from "lucide-react";

const SORT_FIELDS = [
  { value: "createdAt", label: "Order Date" },
  { value: "customerName", label: "Customer Name" },
  { value: "totalAmount", label: "Total Amount" },
  { value: "status", label: "Status" },
];

const SortDropdown = ({ sortBy, order, onChange }) => {
  return (
    <div className="flex items-center gap-2">
      <select
        value={sortBy}
        onChange={(e) => onChange({ sortBy: e.target.value, order })}
        className="text-sm border border-gray-300 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
      >
        {SORT_FIELDS.map((f) => (
          <option key={f.value} value={f.value}>Sort: {f.label}</option>
        ))}
      </select>
      <button
        onClick={() => onChange({ sortBy, order: order === "asc" ? "desc" : "asc" })}
        title={order === "asc" ? "Ascending" : "Descending"}
        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
      >
        {order === "asc" ? (
          <ArrowUpNarrowWide className="w-4 h-4 text-gray-600" />
        ) : (
          <ArrowDownWideNarrow className="w-4 h-4 text-gray-600" />
        )}
      </button>
    </div>
  );
};

export default SortDropdown;

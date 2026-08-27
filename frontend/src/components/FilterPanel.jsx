const STATUS_OPTIONS = ["Pending", "Processing", "Completed", "Cancelled"];

/**
 * `filters` shape: { status, city, salesAgent, minAmount, maxAmount, dateFrom, dateTo }
 * `agents` is the list of sales agents fetched from /api/dashboard/agents
 */
const FilterPanel = ({ filters, onChange, onClear, agents = [] }) => {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
        <select
          value={filters.status || ""}
          onChange={(e) => set("status", e.target.value)}
          className="w-full text-sm border border-gray-300 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">City</label>
        <input
          type="text"
          value={filters.city || ""}
          onChange={(e) => set("city", e.target.value)}
          placeholder="e.g. Nagpur"
          className="w-full text-sm border border-gray-300 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Sales Agent</label>
        <select
          value={filters.salesAgent || ""}
          onChange={(e) => set("salesAgent", e.target.value)}
          className="w-full text-sm border border-gray-300 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All agents</option>
          {agents.map((a) => (
            <option key={a._id} value={a._id}>{a.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Min Amount</label>
          <input
            type="number"
            min="0"
            value={filters.minAmount || ""}
            onChange={(e) => set("minAmount", e.target.value)}
            className="w-full text-sm border border-gray-300 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Max Amount</label>
          <input
            type="number"
            min="0"
            value={filters.maxAmount || ""}
            onChange={(e) => set("maxAmount", e.target.value)}
            className="w-full text-sm border border-gray-300 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Date From</label>
        <input
          type="date"
          value={filters.dateFrom || ""}
          onChange={(e) => set("dateFrom", e.target.value)}
          className="w-full text-sm border border-gray-300 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Date To</label>
        <input
          type="date"
          value={filters.dateTo || ""}
          onChange={(e) => set("dateTo", e.target.value)}
          className="w-full text-sm border border-gray-300 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div className="flex items-end">
        <button
          onClick={onClear}
          className="w-full text-sm font-medium text-gray-600 border border-gray-300 rounded-lg px-3 py-2 hover:bg-gray-50 transition"
        >
          Clear Filters
        </button>
      </div>
    </div>
  );
};

export default FilterPanel;

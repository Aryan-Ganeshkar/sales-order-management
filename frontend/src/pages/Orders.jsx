import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, SlidersHorizontal } from "lucide-react";
import SearchBar from "../components/SearchBar";
import FilterPanel from "../components/FilterPanel";
import SortDropdown from "../components/SortDropdown";
import OrderTable from "../components/OrderTable";
import Pagination from "../components/Pagination";
import OrderDetails from "../components/OrderDetails";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import useDebounce from "../hooks/useDebounce";
import useOrders from "../hooks/useOrders";
import { fetchAgents } from "../services/resourceService";

const DEFAULT_FILTERS = {
  status: "",
  city: "",
  salesAgent: "",
  minAmount: "",
  maxAmount: "",
  dateFrom: "",
  dateTo: "",
};

const Orders = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState({ sortBy: "createdAt", order: "desc" });
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    fetchAgents().then(setAgents).catch(() => setAgents([]));
  }, []);

  // Reset to page 1 whenever search/filters/sort change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters, sort]);

  const queryParams = {
    search: debouncedSearch,
    ...filters,
    sortBy: sort.sortBy,
    order: sort.order,
    page,
    limit,
  };

  const { orders, pagination, loading, error, reload } = useOrders(queryParams);

  const handleClearFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Orders</h2>
          <p className="text-sm text-gray-500">Search, filter, sort and manage all sales orders</p>
        </div>
        <Link
          to="/orders/new"
          className="hidden sm:inline-flex items-center gap-1.5 bg-brand-600 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-600/20 transition"
        >
          <Plus className="w-4 h-4" /> Create Order
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} />
        <SortDropdown sortBy={sort.sortBy} order={sort.order} onChange={setSort} />
        <button
          onClick={() => setShowFilters((v) => !v)}
          className="inline-flex items-center gap-1.5 text-sm font-medium border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50 transition whitespace-nowrap"
        >
          <SlidersHorizontal className="w-4 h-4" />
          {showFilters ? "Hide Filters" : "Show Filters"}
        </button>
      </div>

      {showFilters && (
        <FilterPanel filters={filters} onChange={setFilters} onClear={handleClearFilters} agents={agents} />
      )}

      {loading && <LoadingSpinner label="Loading orders..." />}
      {error && !loading && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && orders.length === 0 && (
        <EmptyState title="No orders found" subtitle="Try adjusting your search or filters." />
      )}

      {!loading && !error && orders.length > 0 && (
        <>
          <OrderTable orders={orders} onViewDetails={setSelectedOrderId} />
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      {selectedOrderId && (
        <OrderDetails
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
          onStatusUpdated={reload}
        />
      )}
    </div>
  );
};

export default Orders;

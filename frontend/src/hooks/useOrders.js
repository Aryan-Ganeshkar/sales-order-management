import { useEffect, useState, useCallback } from "react";
import { fetchOrders } from "../services/orderService";

/**
 * Centralizes fetching the order list against the current search/filter/
 * sort/pagination state. Re-fetches whenever `params` changes.
 */
const useOrders = (params) => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchOrders(params);
      setOrders(result.data);
      setPagination(result.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params)]);

  useEffect(() => {
    load();
  }, [load]);

  return { orders, pagination, loading, error, reload: load };
};

export default useOrders;

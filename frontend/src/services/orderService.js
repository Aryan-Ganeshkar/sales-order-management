import api from "./api";

// Builds a clean query string, dropping empty/undefined values
const buildQuery = (params) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );
  return new URLSearchParams(clean).toString();
};

export const fetchOrders = async (params) => {
  const query = buildQuery(params);
  const { data } = await api.get(`/orders?${query}`);
  return data; // { success, data, pagination }
};

export const fetchOrderById = async (id) => {
  const { data } = await api.get(`/orders/${id}`);
  return data.data;
};

export const createOrder = async (payload) => {
  const { data } = await api.post("/orders", payload);
  return data.data;
};

export const updateOrderStatus = async (id, status) => {
  const { data } = await api.put(`/orders/${id}/status`, { status });
  return data.data;
};

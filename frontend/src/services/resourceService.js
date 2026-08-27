import api from "./api";

export const fetchCustomers = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const { data } = await api.get(`/customers?${query}`);
  return data.data;
};

export const fetchProducts = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const { data } = await api.get(`/products?${query}`);
  return data.data;
};

export const fetchAgents = async () => {
  const { data } = await api.get("/dashboard/agents");
  return data.data;
};

export const fetchDashboardSummary = async () => {
  const { data } = await api.get("/dashboard/summary");
  return data.data;
};

export const loginUser = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  return data.data;
};

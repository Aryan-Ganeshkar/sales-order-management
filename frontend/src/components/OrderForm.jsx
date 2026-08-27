import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";
import { fetchCustomers, fetchProducts, fetchAgents } from "../services/resourceService";
import { createOrder } from "../services/orderService";
import { formatCurrency } from "../utils/format";

const STATUS_OPTIONS = ["Pending", "Processing", "Completed", "Cancelled"];

const OrderForm = () => {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [agents, setAgents] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [agentId, setAgentId] = useState("");
  const [status, setStatus] = useState("Pending");
  const [rows, setRows] = useState([{ productId: "", quantity: 1 }]);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    const loadOptions = async () => {
      const [c, p, a] = await Promise.all([
        fetchCustomers({ limit: 200 }),
        fetchProducts({ limit: 200 }),
        fetchAgents(),
      ]);
      setCustomers(c);
      setProducts(p);
      setAgents(a);
    };
    loadOptions();
  }, []);

  const productById = (id) => products.find((p) => p._id === id);

  const addRow = () => setRows((r) => [...r, { productId: "", quantity: 1 }]);
  const removeRow = (idx) => setRows((r) => r.filter((_, i) => i !== idx));
  const updateRow = (idx, key, value) => {
    setRows((r) => r.map((row, i) => (i === idx ? { ...row, [key]: value } : row)));
  };

  const orderTotal = rows.reduce((sum, row) => {
    const product = productById(row.productId);
    if (!product) return sum;
    return sum + product.price * Number(row.quantity || 0);
  }, 0);

  const validate = () => {
    const newErrors = {};
    if (!customerId) newErrors.customer = "Please select a customer";
    if (!agentId) newErrors.agent = "Please select a sales agent";
    if (rows.length === 0) newErrors.items = "Add at least one product";
    rows.forEach((row, idx) => {
      if (!row.productId) newErrors[`product_${idx}`] = "Select a product";
      if (!row.quantity || Number(row.quantity) < 1) newErrors[`quantity_${idx}`] = "Qty must be at least 1";
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer: customerId,
        createdBy: agentId,
        status,
        items: rows.map((row) => ({ product: row.productId, quantity: Number(row.quantity) })),
      };
      const order = await createOrder(payload);
      toast.success("Order created successfully!");
      navigate("/orders", { state: { createdOrderId: order._id } });
    } catch (err) {
      const message = err.response?.data?.message || "Failed to create order";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 max-w-3xl space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Customer *</label>
          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 ${
              errors.customer ? "border-red-400" : "border-gray-300"
            }`}
          >
            <option value="">Select customer</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>{c.name} — {c.city}</option>
            ))}
          </select>
          {errors.customer && <p className="text-xs text-red-500 mt-1">{errors.customer}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sales Agent *</label>
          <select
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 ${
              errors.agent ? "border-red-400" : "border-gray-300"
            }`}
          >
            <option value="">Select sales agent</option>
            {agents.map((a) => (
              <option key={a._id} value={a._id}>{a.name}</option>
            ))}
          </select>
          {errors.agent && <p className="text-xs text-red-500 mt-1">{errors.agent}</p>}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">Products *</label>
          <button
            type="button"
            onClick={addRow}
            className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        <div className="space-y-2">
          {rows.map((row, idx) => {
            const product = productById(row.productId);
            const itemTotal = product ? product.price * Number(row.quantity || 0) : 0;
            return (
              <div key={idx} className="flex flex-col sm:flex-row gap-2 items-start sm:items-center bg-gray-50 rounded-lg p-3">
                <select
                  value={row.productId}
                  onChange={(e) => updateRow(idx, "productId", e.target.value)}
                  className={`flex-1 w-full sm:w-auto text-sm border rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                    errors[`product_${idx}`] ? "border-red-400" : "border-gray-300"
                  }`}
                >
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>{p.name} ({formatCurrency(p.price)})</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={row.quantity}
                  onChange={(e) => updateRow(idx, "quantity", e.target.value)}
                  className={`w-full sm:w-24 text-sm border rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                    errors[`quantity_${idx}`] ? "border-red-400" : "border-gray-300"
                  }`}
                  placeholder="Qty"
                />
                <span className="text-sm font-medium text-gray-700 w-28 text-right">{formatCurrency(itemTotal)}</span>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    className="flex items-center gap-1 text-red-500 hover:text-red-600 text-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Order Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full sm:w-48 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between border-t border-gray-200 pt-4">
        <div>
          <p className="text-xs text-gray-400">Order Total</p>
          <p className="text-xl font-bold text-gray-800">{formatCurrency(orderTotal)}</p>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 disabled:opacity-60 transition"
        >
          {submitting ? "Creating Order..." : "Create Order"}
        </button>
      </div>

      {submitError && <p className="text-sm text-red-500">{submitError}</p>}
    </form>
  );
};

export default OrderForm;

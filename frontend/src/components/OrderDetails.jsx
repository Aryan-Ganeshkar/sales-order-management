import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import StatusBadge from "./StatusBadge";
import LoadingSpinner from "./LoadingSpinner";
import ErrorMessage from "./ErrorMessage";
import { fetchOrderById, updateOrderStatus } from "../services/orderService";
import { formatCurrency, formatDate } from "../utils/format";

const STATUS_OPTIONS = ["Pending", "Processing", "Completed", "Cancelled"];

const OrderDetails = ({ orderId, onClose, onStatusUpdated }) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOrderById(orderId);
      setOrder(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load order details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const handleStatusChange = async () => {
    if (!confirmStatus) return;
    setUpdating(true);
    try {
      const updated = await updateOrderStatus(orderId, confirmStatus);
      setOrder((prev) => ({ ...prev, status: updated.status }));
      onStatusUpdated?.();
      toast.success(`Order status updated to ${updated.status}`);
    } catch (err) {
      const message = err.response?.data?.message || "Failed to update status";
      setError(message);
      toast.error(message);
    } finally {
      setUpdating(false);
      setConfirmStatus(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl sm:rounded-2xl rounded-t-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-lg font-semibold text-gray-800">Order Details</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-5">
          {loading && <LoadingSpinner label="Loading order details..." />}
          {error && !loading && <ErrorMessage message={error} onRetry={load} />}

          {order && !loading && !error && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs uppercase text-gray-400 font-medium mb-1">Customer</p>
                  <p className="font-semibold text-gray-800">{order.customer?.name}</p>
                  <p className="text-sm text-gray-500">{order.customer?.email}</p>
                  <p className="text-sm text-gray-500">{order.customer?.phone}</p>
                  <p className="text-sm text-gray-500">{order.customer?.city}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs uppercase text-gray-400 font-medium mb-1">Order Info</p>
                  <p className="text-sm text-gray-600">Sales Agent: <span className="font-medium text-gray-800">{order.createdBy?.name}</span></p>
                  <p className="text-sm text-gray-600">Order Date: <span className="font-medium text-gray-800">{formatDate(order.createdAt)}</span></p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm text-gray-600">Status:</span>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs uppercase text-gray-400 font-medium mb-2">Products</p>
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium text-gray-600">Product</th>
                        <th className="text-center px-3 py-2 font-medium text-gray-600">Qty</th>
                        <th className="text-right px-3 py-2 font-medium text-gray-600">Price</th>
                        <th className="text-right px-3 py-2 font-medium text-gray-600">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {order.items?.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2 text-gray-700">{item.productName}</td>
                          <td className="px-3 py-2 text-center text-gray-500">{item.quantity}</td>
                          <td className="px-3 py-2 text-right text-gray-500">{formatCurrency(item.price)}</td>
                          <td className="px-3 py-2 text-right font-medium text-gray-800">
                            {formatCurrency(item.price * item.quantity)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-end mt-3">
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Order Total</p>
                    <p className="text-xl font-bold text-gray-800">{formatCurrency(order.totalAmount)}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <p className="text-xs uppercase text-gray-400 font-medium mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      disabled={s === order.status || updating}
                      onClick={() => setConfirmStatus(s)}
                      className={`text-xs font-medium px-3 py-1.5 rounded-full border transition ${
                        s === order.status
                          ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                          : "border-brand-300 text-brand-700 hover:bg-brand-50"
                      }`}
                    >
                      Mark as {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Confirmation before an important action, per requirement #16 */}
        {confirmStatus && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-[60]">
            <div className="bg-white rounded-xl p-5 max-w-sm w-full">
              <h3 className="font-semibold text-gray-800 mb-2">Confirm Status Change</h3>
              <p className="text-sm text-gray-500 mb-4">
                Change order status to <span className="font-medium">{confirmStatus}</span>? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setConfirmStatus(null)}
                  className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStatusChange}
                  disabled={updating}
                  className="px-3 py-1.5 text-sm rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {updating ? "Updating..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderDetails;

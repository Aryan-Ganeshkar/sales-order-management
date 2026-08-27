import { Eye } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatCurrency, formatDate } from "../utils/format";

const OrderTable = ({ orders, onViewDetails }) => {
  return (
    <div className="overflow-x-auto border border-gray-200 rounded-2xl bg-white shadow-sm">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-4 py-3 text-left font-semibold text-gray-600">Order ID</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600">Customer</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden md:table-cell">City</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden lg:table-cell">Sales Agent</th>
            <th className="px-4 py-3 text-right font-semibold text-gray-600">Total</th>
            <th className="px-4 py-3 text-center font-semibold text-gray-600 hidden sm:table-cell">Items</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden md:table-cell">Date</th>
            <th className="px-4 py-3 text-right font-semibold text-gray-600">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {orders.map((order) => (
            <tr key={order.orderId} className="hover:bg-gray-50 transition">
              <td className="px-4 py-3 font-mono text-xs text-gray-500 truncate-cell">
                {order.orderId.slice(-8)}
              </td>
              <td className="px-4 py-3 font-medium text-gray-800">{order.customerName}</td>
              <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{order.customerCity}</td>
              <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">{order.salesAgent}</td>
              <td className="px-4 py-3 text-right font-semibold text-gray-800">
                {formatCurrency(order.totalAmount)}
              </td>
              <td className="px-4 py-3 text-center text-gray-500 hidden sm:table-cell">{order.itemCount}</td>
              <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
              <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{formatDate(order.orderDate)}</td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onViewDetails(order.orderId)}
                  className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 font-medium"
                >
                  <Eye className="w-4 h-4" /> View Details
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OrderTable;

import OrderForm from "../components/OrderForm";

const CreateOrder = () => {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Create Order</h2>
        <p className="text-sm text-gray-500">Add a new sales order</p>
      </div>
      <OrderForm />
    </div>
  );
};

export default CreateOrder;

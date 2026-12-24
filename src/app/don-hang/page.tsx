import { OrderLookupForm } from "./lookup-form";
import { RecentOrders } from "./recent-orders";

export default function CustomerOrdersPage() {
  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Đơn của tôi
        </h1>
      </div>
      <RecentOrders />
      <OrderLookupForm />
    </div>
  );
}

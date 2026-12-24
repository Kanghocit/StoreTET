import { OrderLookupForm } from "./lookup-form";

export default function CustomerOrdersPage() {
  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Đơn của tôi
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Nhập mã đơn và số điện thoại để xem trạng thái.
        </p>
      </div>
      <OrderLookupForm />
    </div>
  );
}

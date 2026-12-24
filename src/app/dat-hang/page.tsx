import { CheckoutForm } from "./checkout-form";

export default function CheckoutPage() {
  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Đặt hàng
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Kiểm tra giỏ, nhập thông tin rồi chọn nhận tại shop hoặc ship tận nhà.
        </p>
      </div>
      <CheckoutForm />
    </div>
  );
}

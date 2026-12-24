import { CheckoutForm } from "./checkout-form";
import { getShopSettings } from "@/lib/shop-settings";

export default async function CheckoutPage() {
  const settings = await getShopSettings();

  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Đặt hàng
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Nhận tại shop thì tạo đơn luôn. Ship tận nhà cần tên, số điện thoại và địa chỉ.
        </p>
      </div>
      <CheckoutForm
        shopLat={settings.shopLat}
        shopLng={settings.shopLng}
        freeDeliveryKm={settings.freeDeliveryKm}
        overDistanceFee={settings.overDistanceFee}
      />
    </div>
  );
}

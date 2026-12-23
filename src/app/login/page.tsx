import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Đăng nhập</h1>
        <p className="text-sm text-muted-foreground">
          Đăng nhập để xác nhận đơn và quản lý sản phẩm.
        </p>
      </div>

      <div className="mt-5">
        <LoginForm nextUrl={params.next} />
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Admin quản lý mặt hàng. Nhân viên xem và xác nhận đơn.
      </p>
    </div>
  );
}

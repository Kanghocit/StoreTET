"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import save from "react-useanimations/lib/save";
import loading from "react-useanimations/lib/loading";
import checkCircle from "react-useanimations/lib/checkCircle";
import trash2 from "react-useanimations/lib/trash2";
import { RefreshAfterSubmit } from "./refresh-after-submit";
import { SearchableSelect } from "./searchable-select";
import { ImageField } from "./image-field";
import { AnimatedActionIcon } from "./animated-action-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Category = { id: string; name: string };
type Unit = { id: string; name: string };

export type ProductRow = {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  categoryId?: string;
  categoryName?: string | null;
  unitId?: string;
  unitName?: string | null;
};

function SaveSubmitButton({ saved }: { saved: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full" disabled={pending || saved}>
      {pending ? (
        <AnimatedActionIcon animation={loading} loop autoplay interaction="loop" />
      ) : saved ? (
        <AnimatedActionIcon
          animation={checkCircle}
          autoplay
          loop={false}
          interaction="click-replay"
        />
      ) : (
        <AnimatedActionIcon animation={save} interaction="click-replay" />
      )}
      {pending ? "Đang lưu..." : saved ? "Đã lưu" : "Lưu thay đổi"}
    </Button>
  );
}

function CloseAfterSave({
  saved,
  onClose,
}: {
  saved: boolean;
  onClose: () => void;
}) {
  const { pending } = useFormStatus();
  const router = useRouter();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!saved || pending) return;
    const timer = window.setTimeout(() => {
      onCloseRef.current();
      router.refresh();
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [saved, pending, router]);

  return null;
}

function DeleteSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant="destructive"
      className="w-full"
      disabled={pending}
    >
      {pending ? (
        <AnimatedActionIcon animation={loading} loop autoplay interaction="loop" />
      ) : (
        <AnimatedActionIcon animation={trash2} interaction="hover" />
      )}
      {pending ? "Đang xóa..." : "Xóa sản phẩm"}
    </Button>
  );
}

export function ProductDetailDialog({
  product,
  categories,
  units,
  open,
  justSaved = false,
  onSaved,
  onOpenChange,
  updateProductAction,
  deleteProductAction,
}: {
  product: ProductRow | null;
  categories: Category[];
  units: Unit[];
  open: boolean;
  justSaved?: boolean;
  onSaved?: () => void;
  onOpenChange: (open: boolean) => void;
  updateProductAction: (formData: FormData) => void | Promise<void>;
  deleteProductAction: (formData: FormData) => void | Promise<void>;
}) {
  const [saved, setSaved] = useState(justSaved);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const updateFormId = product ? `update-product-${product.id}` : undefined;

  useEffect(() => {
    setSaved(justSaved);
    setConfirmDelete(false);
  }, [product?.id, open, justSaved]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {product ? (
          <>
            <DialogHeader>
              <DialogTitle>
                {confirmDelete ? "Xác nhận xóa" : "Chi tiết sản phẩm"}
              </DialogTitle>
              <DialogDescription>
                {confirmDelete
                  ? `Xóa sản phẩm "${product.name}"? Thao tác này không hoàn tác được.`
                  : saved
                    ? "Đã lưu thay đổi."
                    : "Sửa thông tin sản phẩm ngay trong hộp thoại này."}
              </DialogDescription>
            </DialogHeader>

            {confirmDelete ? (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => setConfirmDelete(false)}
                >
                  Hủy
                </Button>
                <form action={deleteProductAction}>
                  <RefreshAfterSubmit onComplete={() => onOpenChange(false)} />
                  <input type="hidden" name="id" value={product.id} />
                  <DeleteSubmitButton />
                </form>
              </div>
            ) : (
              <>
                <form
                  id={updateFormId}
                  key={product.id}
                  action={updateProductAction}
                  className="grid gap-3"
                  onSubmit={() => {
                    if (product) onSaved?.();
                  }}
                >
                  <RefreshAfterSubmit
                    refresh={false}
                    onComplete={() => {
                      setSaved(true);
                      onSaved?.();
                    }}
                  />
                  <CloseAfterSave
                    saved={saved}
                    onClose={() => onOpenChange(false)}
                  />
                  <input type="hidden" name="id" value={product.id} />
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium">Ảnh</span>
                    <ImageField currentUrl={product.imageUrl} size={48} />
                  </label>
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium">Tên sản phẩm</span>
                    <Input name="name" defaultValue={product.name} required />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid min-w-0 gap-1.5 text-sm">
                      <span className="font-medium">Loại</span>
                      <SearchableSelect
                        name="categoryId"
                        options={categories}
                        defaultValue={product.categoryId ?? ""}
                        placeholder="Chưa phân loại"
                        className="w-full"
                      />
                    </label>
                    <label className="grid min-w-0 gap-1.5 text-sm">
                      <span className="font-medium">Đơn vị</span>
                      <SearchableSelect
                        name="unitId"
                        options={units}
                        defaultValue={product.unitId ?? ""}
                        placeholder="--"
                        className="w-full"
                      />
                    </label>
                  </div>
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-medium">Đơn giá (nghìn)</span>
                    <Input
                      name="price"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      defaultValue={product.price / 1000}
                      required
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <SaveSubmitButton saved={saved} />
                    <Button
                      type="button"
                      variant="destructive"
                      className="w-full"
                      disabled={saved}
                      onClick={() => setConfirmDelete(true)}
                    >
                      <AnimatedActionIcon animation={trash2} interaction="hover" />
                      Xóa sản phẩm
                    </Button>
                  </div>
                </form>
              </>
            )}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

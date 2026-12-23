"use client";

import UseAnimations from "react-useanimations";
import visibility from "react-useanimations/lib/visibility";
import { Button } from "@/components/ui/button";

export function ProductViewButton({
  productName,
  onClick,
}: {
  productName: string;
  onClick: () => void;
}) {
  return (
    <UseAnimations
      animation={visibility}
      size={20}
      interaction="click-toggle"
      active={false}
      onClick={onClick}
      render={(eventProps, animationProps) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Xem chi tiết ${productName}`}
          {...eventProps}
        >
          <span className="inline-flex" {...animationProps} />
        </Button>
      )}
    />
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function TruncatedName({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [truncated, setTruncated] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const check = () => {
      setTruncated(el.scrollWidth > el.clientWidth + 1);
    };

    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

  useEffect(() => {
    if (!truncated) setOpen(false);
  }, [truncated]);

  function show() {
    if (truncated) setOpen(true);
  }

  function hide() {
    setOpen(false);
  }

  return (
    <Tooltip open={truncated && open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <span
          ref={ref}
          className={cn(
            "block min-w-0 truncate",
            truncated && "cursor-help",
            className,
          )}
          tabIndex={truncated ? 0 : undefined}
          onPointerEnter={show}
          onPointerLeave={hide}
          onFocus={show}
          onBlur={hide}
          onClick={() => {
            if (!truncated) return;
            if (window.matchMedia("(hover: none)").matches) {
              setOpen((value) => !value);
            }
          }}
        >
          {text}
        </span>
      </TooltipTrigger>
      {truncated ? (
        <TooltipContent side="top" className="max-w-72">
          {text}
        </TooltipContent>
      ) : null}
    </Tooltip>
  );
}

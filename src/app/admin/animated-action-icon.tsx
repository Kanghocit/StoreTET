"use client";

import UseAnimations from "react-useanimations";
import type { Animation } from "react-useanimations";

export function AnimatedActionIcon({
  animation,
  size = 18,
  loop,
  autoplay,
  interaction,
}: {
  animation: Animation;
  size?: number;
  loop?: boolean;
  autoplay?: boolean;
  interaction?: "loop" | "click-replay" | "hover";
}) {
  return (
    <UseAnimations
      animation={animation}
      size={size}
      loop={loop}
      autoplay={autoplay}
      interaction={interaction}
      className="inline-flex"
    />
  );
}

"use client";

import type { Variants } from "framer-motion";
import {
  LazyMotion,
  domMin,
  m,
  useAnimation,
  useReducedMotion,
} from "framer-motion";
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  type HTMLAttributes,
} from "react";
export interface ChevronRightIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface ChevronRightIconProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  | "color"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
> {
  size?: number;
  duration?: number;
  isAnimated?: boolean;
  color?: string;
}

// forwardRef is needed: React 18 doesn't pass `ref` as a prop.
const ChevronRightIcon = forwardRef<ChevronRightIconHandle, ChevronRightIconProps>(function ChevronRightIcon({
  onMouseEnter,
  onMouseLeave,
  className,
  size = 24,
  duration = 1,
  isAnimated = true,
  color,
  ...props
}, ref) {
  const controls = useAnimation();
  const reduced = useReducedMotion();
  const isControlled = useRef(false);

  useImperativeHandle(ref, () => {
    isControlled.current = true;
    return {
      startAnimation: () =>
        reduced ? controls.start("normal") : controls.start("animate"),
      stopAnimation: () => controls.start("normal"),
    };
  });

  const handleEnter = useCallback(
    (e?: React.MouseEvent<HTMLSpanElement>) => {
      if (!isAnimated || reduced) return;
      if (!isControlled.current) controls.start("animate");
      else onMouseEnter?.(e as React.MouseEvent<HTMLSpanElement>);
    },
    [controls, reduced, isAnimated, onMouseEnter],
  );

  const handleLeave = useCallback(
    (e?: React.MouseEvent<HTMLSpanElement>) => {
      if (!isControlled.current) controls.start("normal");
      else onMouseLeave?.(e as React.MouseEvent<HTMLSpanElement>);
    },
    [controls, onMouseLeave],
  );

  const arrowVariants: Variants = {
    normal: { x: 0, opacity: 1 },
    animate: {
      x: [0, -1.5, 4, 0],
      transition: {
        duration: 1 * duration,
        ease: "easeInOut",
        times: [0, 0.2, 0.55, 1],
      },
    },
  };

  const trailVariants: Variants = {
    normal: { x: 0, opacity: 0 },
    animate: {
      x: [0, 9],
      opacity: [0, 0.45, 0],
      transition: {
        duration: 1 * duration,
        ease: "easeOut",
        delay: 0.08 * duration,
      },
    },
  };

  return (
    <LazyMotion features={domMin} strict>
      <m.span
        className={className}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        {...props}
        style={{ display: "block", color, ...props.style }}
      >
        <m.svg
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={controls}
          initial="normal"
        >
          <m.path
            d="m9 18 6-6-6-6"
            variants={trailVariants}
            stroke="currentColor"
          />
          <m.path d="m9 18 6-6-6-6" variants={arrowVariants} />
        </m.svg>
      </m.span>
    </LazyMotion>
  );
});

export { ChevronRightIcon };

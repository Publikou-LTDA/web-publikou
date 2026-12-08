import { useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react"

/** Light spring: the layer trails the scroll a little and settles into place instead of sticking to the wheel. */
const WEIGHT = { stiffness: 140, damping: 28, mass: 0.5 }

/**
 * Scroll-linked value for parallax layers (desktop; phones use the CSS scroll timelines in index.css).
 * Maps `progress` from `input` to `output` through a spring, so movement has weight and decelerates.
 * With the system's reduce-motion setting on, the layer stays still at `rest` (default: the first output).
 */
export function useParallax(progress: MotionValue<number>, input: number[], output: number[], rest = output[0]): MotionValue<number> {
  const reduced = useReducedMotion()
  const smooth = useSpring(useTransform(progress, input, output), WEIGHT)
  const still = useMotionValue(rest)
  return reduced ? still : smooth
}

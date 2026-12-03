"use client"

import { motion } from "motion/react"

type IlluProps = { className?: string }

const loop = (duration: number, extra: object = {}) => ({ duration, repeat: Infinity, ease: "easeInOut" as const, ...extra })

/** Documents with a magnifier passing over them: "we read the PNCP for you". */
export function IlluSearch({ className }: IlluProps) {
  return (
    <svg viewBox="0 0 260 170" className={className} aria-hidden>
      <motion.g animate={{ y: [0, -4, 0] }} transition={loop(5)}>
        <rect x="34" y="26" width="112" height="128" rx="16" fill="var(--card)" stroke="var(--primary-line)" strokeWidth="2" transform="rotate(-8 90 90)" />
        <rect x="72" y="14" width="124" height="142" rx="16" fill="var(--background)" stroke="var(--border)" strokeWidth="2" />
        <rect x="90" y="34" width="54" height="10" rx="5" fill="var(--primary)" />
        {[56, 72, 88, 104, 120].map((y, i) => (
          <rect key={y} x="90" y={y} width={[86, 70, 80, 60, 74][i]} height="7" rx="3.5" fill="var(--primary-line)" />
        ))}
        <motion.rect x="90" y="88" height="7" rx="3.5" fill="var(--sky)" animate={{ width: [0, 80, 80, 0] }} transition={loop(4, { times: [0, 0.35, 0.8, 1] })} />
      </motion.g>
      <motion.g animate={{ x: [0, 46, 10, 0], y: [0, 18, 34, 0] }} transition={loop(6)}>
        <circle cx="170" cy="70" r="30" fill="var(--primary-soft)" fillOpacity="0.75" stroke="var(--primary)" strokeWidth="8" />
        <rect x="190" y="92" width="12" height="40" rx="6" fill="var(--primary)" transform="rotate(-42 196 112)" />
        <circle cx="160" cy="60" r="7" fill="#fff" fillOpacity="0.8" />
      </motion.g>
      <motion.circle cx="232" cy="28" r="6" fill="var(--sky)" animate={{ scale: [0.6, 1.2, 0.6] }} transition={loop(2.4)} />
    </svg>
  )
}

/** A city hall with a waving flag, a coin and an approved document: "who buys". */
export function IlluBuilding({ className }: IlluProps) {
  return (
    <svg viewBox="0 0 260 170" className={className} aria-hidden>
      <ellipse cx="128" cy="156" rx="96" ry="8" fill="var(--primary-soft)" />
      <polygon points="56,62 128,26 200,62" fill="var(--primary)" />
      <rect x="62" y="62" width="132" height="10" rx="3" fill="var(--primary-ink)" />
      {[74, 102, 130, 158].map((x) => (
        <rect key={x} x={x} y="78" width="16" height="66" rx="4" fill="var(--primary-line)" />
      ))}
      <rect x="56" y="144" width="144" height="10" rx="3" fill="var(--primary-mid)" />
      <rect x="127" y="4" width="3" height="26" fill="var(--primary-ink)" />
      <motion.path d="M130 6 h26 l-6 7 l6 7 h-26 z" fill="var(--sky)" style={{ originX: "130px" }} animate={{ skewY: [0, -6, 0, 5, 0] }} transition={loop(2.6)} />
      <motion.g animate={{ y: [0, -10, 0] }} transition={loop(3.2)}>
        <circle cx="222" cy="64" r="18" fill="var(--background)" stroke="var(--primary)" strokeWidth="3" />
        <text x="222" y="70" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--primary)" fontFamily="var(--font-outfit)">
          R$
        </text>
      </motion.g>
      <motion.g animate={{ y: [0, 8, 0], rotate: [0, -6, 0] }} transition={loop(4)}>
        <rect x="18" y="74" width="34" height="42" rx="7" fill="var(--background)" stroke="var(--primary-line)" strokeWidth="2.5" />
        <rect x="25" y="84" width="20" height="4" rx="2" fill="var(--primary-line)" />
        <rect x="25" y="93" width="14" height="4" rx="2" fill="var(--primary-line)" />
        <circle cx="44" cy="108" r="8" fill="var(--success)" />
        <path d="M40.5 108 l2.5 2.5 l4.5-5" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
      </motion.g>
    </svg>
  )
}

/** An arrow hitting the target followed by a check: "the right match". */
export function IlluTarget({ className }: IlluProps) {
  return (
    <svg viewBox="0 0 260 170" className={className} aria-hidden>
      {[58, 42, 26, 10].map((r, i) => (
        <circle key={r} cx="150" cy="86" r={r} fill={i % 2 ? "var(--background)" : "var(--primary-soft)"} stroke="var(--primary-line)" strokeWidth="2" />
      ))}
      <circle cx="150" cy="86" r="6" fill="var(--primary)" />
      <motion.g animate={{ x: [-110, 0, 0, -110], opacity: [0, 1, 1, 0] }} transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.3, 0.85, 1], ease: "easeOut" }}>
        <line x1="60" y1="86" x2="146" y2="86" stroke="var(--primary-ink)" strokeWidth="5" strokeLinecap="round" />
        <polygon points="146,78 160,86 146,94" fill="var(--primary-ink)" />
        <path d="M60 86 l-12 -10 M60 86 l-12 10" stroke="var(--sky)" strokeWidth="5" strokeLinecap="round" />
      </motion.g>
      <motion.g style={{ originX: "214px", originY: "40px" }} animate={{ scale: [0, 0, 1, 1, 0] }} transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.3, 0.42, 0.85, 1] }}>
        <circle cx="214" cy="40" r="17" fill="var(--success)" />
        <path d="M206 40 l5 5 l10 -10" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </svg>
  )
}

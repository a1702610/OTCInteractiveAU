import { motion } from 'framer-motion'
import { tokens } from '../theme.js'

export function ProgressBar({ current, total, color = tokens.darkBlue, height = 6 }) {
  const pct = total > 0 ? (current / total) * 100 : 0
  return (
    <div
      style={{
        width: '100%',
        height,
        backgroundColor: tokens.limestone,
        borderRadius: height,
        overflow: 'hidden',
      }}
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <motion.div
        style={{ height: '100%', backgroundColor: color, borderRadius: height }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      />
    </div>
  )
}

import { motion } from 'framer-motion'
import { tokens } from '../theme.js'

export function ProgressBar({ current, total, color = tokens.darkBlue, height = 6, label = 'Progress' }) {
  const pct = total > 0 ? (current / total) * 100 : 0
  return (
    <div
      style={{
        width: '100%',
        height,
        // White track with a Text-muted hairline: the extent reads at >= 3:1 on page grey
        backgroundColor: tokens.white,
        border: `1px solid ${tokens.textMuted}`,
        boxSizing: 'content-box',
        borderRadius: height,
        overflow: 'hidden',
      }}
      role="progressbar"
      aria-label={label}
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

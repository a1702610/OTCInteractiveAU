import { motion, AnimatePresence } from 'framer-motion'
import { tokens } from '../theme.js'

export function ScoreFloat({ delta, id }) {
  return (
    <AnimatePresence>
      {delta !== null && delta !== undefined && (
        <motion.div
          key={id}
          initial={{ opacity: 1, y: 0, scale: 1 }}
          animate={{ opacity: 0, y: -48, scale: 1.2 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            pointerEvents: 'none',
            fontWeight: 700,
            fontSize: 22,
            fontFamily: tokens.fontHeadline,
            color: tokens.darkBlue,
            zIndex: 100,
            userSelect: 'none',
          }}
        >
          {delta > 0 ? `+${delta}` : delta}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

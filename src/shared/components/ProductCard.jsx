import { motion } from 'framer-motion'
import { ZoomIn } from 'lucide-react'
import { ImageWithFallback } from '../utils/imageUtils.jsx'
import { tokens } from '../theme.js'
import '../ui.css'

export function ProductCard({ product, onClick, isSelected, isDisabled, size = 'md', onZoom }) {
  const dim = size === 'xl' ? 180 : size === 'sm' ? 80 : size === 'lg' ? 140 : 110
  const fontSize = size === 'xl' ? 13 : size === 'lg' ? 12 : 11

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      <motion.button
        whileHover={isDisabled ? {} : { y: -4 }}
        whileTap={isDisabled ? {} : { scale: 0.97 }}
        type="button"
        className="otc-product"
        onClick={isDisabled ? undefined : onClick}
        aria-pressed={isSelected}
        aria-label={product.name}
        style={{
          width: dim,
          background: 'transparent',
          border: 'none',
          borderRadius: tokens.radius,
          padding: 8,
          cursor: isDisabled ? 'default' : 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          opacity: isDisabled ? 0.45 : 1,
          transition: 'opacity 0.2s',
        }}
      >
        {/* Multiply drops the photo's white background so it sits on the Limestone shelf */}
        <ImageWithFallback
          productId={product.id}
          side="front"
          alt={product.name}
          style={{ width: dim - 16, height: dim - 16, borderRadius: 0, mixBlendMode: 'multiply' }}
        />
        <span
          style={{
            fontFamily: tokens.fontBody,
            fontSize,
            fontWeight: 600,
            color: tokens.text,
            textAlign: 'center',
            lineHeight: 1.2,
            maxWidth: dim - 16,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {product.name}
        </span>
      </motion.button>

      {/* Zoom button — sibling of card button to avoid invalid nested button HTML */}
      {onZoom && (
        <button
          onClick={(e) => { e.stopPropagation(); onZoom(product) }}
          type="button"
          className="otc-icon-btn otc-hit"
          aria-label={`View ${product.name} details`}
          title="View details"
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            width: 24,
            height: 24,
            borderRadius: '50%',
            border: 'none',
            background: tokens.darkBlue,
            color: tokens.white,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
          }}
        >
          <ZoomIn size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

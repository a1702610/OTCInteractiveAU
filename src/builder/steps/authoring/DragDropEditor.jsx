import React from 'react'
import { Trash2, Plus, Move } from 'lucide-react'
import { tokens } from '../../../shared/theme.js'
import { ddCategoryColor } from '../../../shared/brand.js'
import { Button, IconButton, TypeChip } from '../../ui.jsx'
import { card, field, fieldSm, label as labelStyle } from '../../uiStyles.js'

// Brand swatches for category colours. Limestone gets a Dark Blue border.
const SWATCHES = [
  { name: 'Dark Blue', value: tokens.darkBlue },
  { name: 'Purple', value: tokens.purple },
  { name: 'Bright Blue', value: tokens.brightBlue },
  { name: 'Limestone', value: tokens.limestone },
]

const DEFAULT_CATEGORY_COLOR = tokens.darkBlue

const smallLabel = { fontFamily: tokens.fontHeadline, fontSize: 16, fontWeight: 700, color: tokens.text, margin: '0 0 8px' }

export function DragDropEditor({ question, onUpdate, onDelete, allProducts = [] }) {
  const shelfProducts = allProducts

  function addCategory() {
    const newCat = {
      id: `cat-${Date.now()}`,
      label: '',
      color: DEFAULT_CATEGORY_COLOR,
    }
    onUpdate({ categories: [...question.categories, newCat] })
  }

  function updateCategory(catId, updates) {
    onUpdate({
      categories: question.categories.map((c) => c.id === catId ? { ...c, ...updates } : c),
    })
  }

  function removeCategory(catId) {
    onUpdate({
      categories: question.categories.filter((c) => c.id !== catId),
      productAssignments: question.productAssignments.map((a) =>
        a.categoryId === catId ? { ...a, categoryId: null } : a
      ),
    })
  }

  function toggleProduct(productId) {
    const exists = question.productAssignments.find((a) => a.productId === productId)
    if (exists) {
      onUpdate({ productAssignments: question.productAssignments.filter((a) => a.productId !== productId) })
    } else {
      onUpdate({ productAssignments: [...question.productAssignments, { productId, categoryId: null }] })
    }
  }

  function assignProduct(productId, categoryId) {
    onUpdate({
      productAssignments: question.productAssignments.map((a) =>
        a.productId === productId ? { ...a, categoryId: categoryId === 'null' ? null : categoryId } : a
      ),
    })
  }

  return (
    <div style={{ ...card, padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <TypeChip icon={Move}>Drag & drop</TypeChip>
        <IconButton label="Delete question" onClick={onDelete}>
          <Trash2 size={16} />
        </IconButton>
      </div>

      <label htmlFor={`in-${question.id}`} style={labelStyle}>Instruction</label>
      <textarea
        id={`in-${question.id}`}
        value={question.instruction}
        onChange={(e) => onUpdate({ instruction: e.target.value })}
        placeholder="Instruction (e.g. Drag each product to the correct category)"
        rows={2}
        style={{ ...field, fontSize: 14, resize: 'vertical', marginBottom: 12 }}
      />

      {/* Categories */}
      <p style={smallLabel}>Categories (2–4)</p>
      {question.categories.map((cat) => (
        <div key={cat.id} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="color"
            value={ddCategoryColor(cat)}
            onChange={(e) => updateCategory(cat.id, { color: e.target.value })}
            style={{ width: 32, height: 32, padding: 0, border: `1px solid ${tokens.darkBlue}`, borderRadius: tokens.radius, cursor: 'pointer', background: tokens.white }}
            aria-label="Category colour"
          />
          <div role="group" aria-label="Brand colour swatches" style={{ display: 'flex', gap: 8 }}>
            {SWATCHES.map((sw) => {
              const selected = ddCategoryColor(cat).toLowerCase() === sw.value.toLowerCase()
              return (
                <button
                  key={sw.value}
                  type="button"
                  className="otc-hit"
                  title={sw.name}
                  aria-label={`${sw.name} swatch`}
                  aria-pressed={selected}
                  onClick={() => updateCategory(cat.id, { color: sw.value })}
                  style={{
                    width: 24, height: 24, padding: 0, cursor: 'pointer',
                    background: sw.value,
                    borderRadius: tokens.radius,
                    border: sw.value === tokens.limestone ? `1px solid ${tokens.darkBlue}` : '1px solid transparent',
                    // Selected = ring via box-shadow; the outline is left to :focus-visible
                    boxShadow: selected ? `0 0 0 2px ${tokens.white}, 0 0 0 4px ${tokens.brightBlue}` : 'none',
                  }}
                />
              )
            })}
          </div>
          <input
            type="text"
            value={cat.label}
            onChange={(e) => updateCategory(cat.id, { label: e.target.value })}
            placeholder="Category name"
            aria-label="Category name"
            style={{ ...fieldSm, flex: 1, width: 'auto', minWidth: 140 }}
          />
          <IconButton label="Remove category" onClick={() => removeCategory(cat.id)}>
            <Trash2 size={14} />
          </IconButton>
        </div>
      ))}
      {question.categories.length < 4 && (
        <Button variant="secondary" size="sm" onClick={addCategory} style={{ marginBottom: 12 }}>
          <Plus size={14} aria-hidden="true" /> Add category
        </Button>
      )}

      {/* Product selection + assignment */}
      <p style={{ ...smallLabel, margin: '8px 0 8px' }}>Products in this question</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {shelfProducts.map((product) => {
          const assignment = question.productAssignments.find((a) => a.productId === product.id)
          const isIncluded = !!assignment
          return (
            <div key={product.id} style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 32 }}>
              <label htmlFor={`dd-${question.id}-${product.id}`} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 32, fontSize: 13, color: tokens.text, cursor: 'pointer', marginRight: 6 }}>
                <input
                  type="checkbox"
                  checked={isIncluded}
                  onChange={() => toggleProduct(product.id)}
                  id={`dd-${question.id}-${product.id}`}
                  style={{ flexShrink: 0, width: 18, height: 18, margin: 0, accentColor: tokens.darkBlue }}
                />
                {product.name}
              </label>
              {isIncluded && (
                <select
                  value={assignment.categoryId ?? 'null'}
                  onChange={(e) => assignProduct(product.id, e.target.value)}
                  style={{ ...fieldSm, width: 'auto', padding: '3px 8px', fontSize: 13, cursor: 'pointer' }}
                  aria-label={`Assign ${product.name} to category`}
                >
                  <option value="null">Distractor</option>
                  {question.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.label || '(unnamed)'}</option>
                  ))}
                </select>
              )}
            </div>
          )
        })}
      </div>

      <label htmlFor={`ex-${question.id}`} style={{ ...labelStyle, marginTop: 12 }}>
        Explanation <span style={{ fontWeight: 500, color: tokens.textMuted }}>(optional)</span>
      </label>
      <textarea
        id={`ex-${question.id}`}
        value={question.explanation}
        onChange={(e) => onUpdate({ explanation: e.target.value })}
        placeholder="Explanation…"
        rows={2}
        style={{ ...field, fontSize: 14, resize: 'vertical' }}
      />
    </div>
  )
}

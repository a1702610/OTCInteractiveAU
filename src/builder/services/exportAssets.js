export function collectAssets(manifest, key, visited = new Set()) {
  if (visited.has(key)) return []
  visited.add(key)
  const entry = manifest[key]
  if (!entry) return []
  const files = [entry.file, ...(entry.css || []), ...(entry.assets || [])]
  for (const importKey of (entry.imports || [])) {
    files.push(...collectAssets(manifest, importKey, visited))
  }
  return files.filter(Boolean)
}

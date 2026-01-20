export function parseJsonArray<T = string>(value?: string | null): T[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function stringifyJsonArray(value?: unknown): string {
  if (!value) return JSON.stringify([])
  if (Array.isArray(value)) return JSON.stringify(value)
  return JSON.stringify([value])
}

export function withParsedArrays<T extends { tags?: string; images?: string }>(
  item: T
): Omit<T, 'tags' | 'images'> & { tags: string[]; images: string[] } {
  // @ts-expect-error widening
  return {
    ...item,
    tags: parseJsonArray(item.tags),
    images: parseJsonArray(item.images),
  }
}


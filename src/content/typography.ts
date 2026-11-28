/**
 * French typography: a no-break space before ":", ";", "?" and "!", so these signs never start a
 * line. Applied to every string of a content object (functions and non-string values are kept).
 */
export function frenchSpacing<T>(value: T): T {
  if (typeof value === 'string') return value.replace(/ ([:;?!])/g, '\u00a0$1') as T
  if (Array.isArray(value)) return value.map((item: unknown) => frenchSpacing(item)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, frenchSpacing(item)]),
    ) as T
  }
  return value
}

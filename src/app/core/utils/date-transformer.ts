/**
 * Converts Java LocalDateTime array format to JavaScript Date
 * Array format: [year, month, day, hour, minute, second, nanosecond]
 * Month in array is 1-indexed (1-12), but JavaScript Date expects 0-indexed
 */
export function convertDateArrayToDate(dateArray: any): Date | null {
  if (!Array.isArray(dateArray) || dateArray.length < 6) {
    return null;
  }

  const [year, month, day, hour, minute, second] = dateArray;
  // Month is 1-indexed in the array, but Date constructor expects 0-indexed
  return new Date(year, month - 1, day, hour, minute, second);
}

/**
 * Converts Java LocalDateTime array format to ISO string
 */
export function convertDateArrayToString(dateArray: any): string | null {
  const date = convertDateArrayToDate(dateArray);
  return date ? date.toISOString() : null;
}

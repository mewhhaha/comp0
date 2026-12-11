export type ByteRange = { start: number; end: number };

/**
 * Reads a single `Range: bytes=…` header against a file of `size` bytes. Returns null when the
 * whole file should be sent, which includes forms HTTP lets a server ignore, such as several
 * ranges at once. `end` is inclusive, as it is in HTTP.
 */
export function parseByteRange(
  header: string | null,
  size: number,
): ByteRange | "unsatisfiable" | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? "");
  if (!match) return null;
  const [, first = "", last = ""] = match;
  if (first === "" && last === "") return null;
  // "-500" asks for the last 500 bytes.
  if (first === "") {
    if (Number(last) === 0 || size === 0) return "unsatisfiable";
    return { start: Math.max(0, size - Number(last)), end: size - 1 };
  }
  const start = Number(first);
  if (last !== "" && Number(last) < start) return null;
  if (start >= size) return "unsatisfiable";
  let end = size - 1;
  if (last !== "") end = Math.min(end, Number(last));
  return { start, end };
}

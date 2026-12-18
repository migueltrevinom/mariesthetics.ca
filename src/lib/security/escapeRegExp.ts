/** Escapes special RegExp metacharacters from untrusted search input to prevent ReDoS. */
export function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

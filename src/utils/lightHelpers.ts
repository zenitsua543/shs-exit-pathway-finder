export function toggleSavedProgramId(
  currentIds: readonly string[],
  programId: string,
  maxItems = 8,
): string[] {
  if (currentIds.includes(programId)) {
    return currentIds.filter((id) => id !== programId);
  }
  const next = [programId, ...currentIds];
  return next.slice(0, maxItems);
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (!text || typeof document === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

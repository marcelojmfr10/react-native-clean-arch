// Un texto opcional vacío equivale a no tener valor.
export function normalizedOptionalText(text: string | undefined): string | undefined {
  return text?.trim() || undefined;
}

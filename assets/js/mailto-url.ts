export type FormField = { label: string; value: string };

export function mailtoUrl(address: string, subject: string, fields: FormField[]): string {
  const body = fields.map(({ label, value }) => `${label}: ${value}`).join("\r\n");
  return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

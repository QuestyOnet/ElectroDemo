export function charge(
  name: string,
  phone: string,
  nameValid: boolean,
  phoneValid: boolean,
  ready: boolean,
  active: string,
): number {
  const parts = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.replace(/[^\p{L}]/gu, ""));
  const n =
    parts.length && active !== "name" && nameValid
      ? 50
      : parts.reduce((s, w) => s + (25 * w.length) / (w.length + 4), 0);
  const digits = phone.replace(/^\+7/, "").replace(/\D/g, "");
  const p = phoneValid ? 50 : 5 * Math.min(10, digits.length);
  return n + p === 0
    ? 0
    : ready && n === 50 && p === 50
      ? 100
      : Math.min(99, Math.round(n + p));
}

export function validPhone(phone: string) {
  return /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(phone);
}

export function formatPhone(input: string) {
  const raw = input.trim().replace(/\D/g, "");
  const digits = (input.trim().startsWith("+7")
    ? raw.slice(1)
    : raw.replace(/^[78](?=\d{10}$)/, "")
  ).slice(0, 10);
  return (
    "+7" +
    (digits.length ? " (" + digits.slice(0, 3) : "") +
    (digits.length > 3 ? ") " + digits.slice(3, 6) : "") +
    (digits.length > 6 ? "-" + digits.slice(6, 8) : "") +
    (digits.length > 8 ? "-" + digits.slice(8) : "")
  );
}

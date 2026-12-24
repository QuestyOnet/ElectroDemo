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
  const d = phone.replace(/\D/g, "");
  const p =
    d.length && active !== "tel" && phoneValid
      ? 50
      : 50 * Math.min(1, d.length / (isRussian(phone) ? 11 : 15));
  return n + p === 0
    ? 0
    : ready && n === 50 && p === 50
      ? 100
      : Math.min(99, Math.round(n + p));
}

function isRussian(phone: string) {
  return /^(\+?7|8)/.test(phone.trim());
}

export function validPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return (
    /^\+?[\d() -]+$/.test(phone) &&
    (isRussian(phone) ? digits.length === 11 : /^\d{10,15}$/.test(digits))
  );
}

export function formatPhone(input: string) {
  const digits = input.replace(/\D/g, "");
  if (
    !isRussian(input) ||
    !/^\+?[\d() -]+$/.test(input.trim()) ||
    digits.length > 11
  )
    return input;
  const prefix = digits[0] === "7" ? "+7" : "8";
  return (
    prefix +
    (digits.length > 1 ? " (" + digits.slice(1, 4) : "") +
    (digits.length > 4 ? ") " + digits.slice(4, 7) : "") +
    (digits.length > 7 ? "-" + digits.slice(7, 9) : "") +
    (digits.length > 9 ? "-" + digits.slice(9) : "")
  );
}

export const timeZone = "America/Toronto";
const calendar = new Intl.DateTimeFormat("en-CA", {
  timeZone, year: "numeric", month: "2-digit", day: "2-digit",
});

// Calendar dates already represent a day. Only instants need conversion.
export function torontoDay(value) {
  if (!value || /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? calendar.format(date) : "";
}

export function displayDate(value, locale, options) {
  const instant = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value + "T12:00Z" : value;
  return new Date(instant).toLocaleDateString(locale, { ...options, timeZone });
}

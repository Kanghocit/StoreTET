export const VN_TIME_ZONE = "Asia/Ho_Chi_Minh";

export function formatVnDateTime(value: Date | string | number) {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleString("vi-VN", { timeZone: VN_TIME_ZONE });
}

export function vnCalendarParts(value: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: VN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);

  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";

  return { year, month, day, ymd: `${year}${month}${day}` };
}

export function vnYear(value: Date = new Date()) {
  return vnCalendarParts(value).year;
}

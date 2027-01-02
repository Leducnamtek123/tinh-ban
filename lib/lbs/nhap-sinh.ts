import { branches, cities, doubleHour } from "./systems";
export function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
}
export function extractBirth(raw: string) {
  const text = raw.normalize("NFC").trim().replace(/\s+/g, " ");
  const normalized = plain(text);
  const date = normalized.match(
    /\b(\d{1,2})(?:\s*[/.-]\s*| thang )(\d{1,2})(?:\s*[/.-]\s*| nam )(\d{4})\b/,
  );
  const name = text
    .match(
      /(?:^|\b)(?:họ và tên|tên(?: là)?)[ :]+([\p{L} ]+?)(?=,|\.| sinh | giới tính|$)/iu,
    )?.[1]
    .trim();
  const description = plain(text.replace(name || "", ""));
  const genderText = description
    .replace(/\bnam dinh\b/g, "")
    .replace(/\bnam \d{4}\b/g, "")
    .replace(/\b(?:viet|quang|ha|phia) nam\b/g, "");
  const gender = (genderText.match(/\bgioi tinh\s*:?\s*(nam|nu)\b/) ||
    genderText.match(/\b(nam|nu)\b/))?.[1] as "nam" | "nu" | undefined;
  const calendar: "lunar" | "solar" | undefined =
    /\bam(?: lich)?\b|\bnhuan\b/.test(description)
      ? "lunar"
      : /\bduong(?: lich)?\b/.test(description)
        ? "solar"
        : undefined;
  const time = normalized.match(
    /\b([01]?\d|2[0-3])\s*(?:h|gio|:)\s*([0-5]?\d)?(?:\s*phut)?\s*(sang|chieu|toi|trua)?\b/,
  );
  const branch = text.match(/(?:giờ|canh)\s+(\p{L}+)/iu)?.[1];
  const index = branches.findIndex(
    (v) => v.toLowerCase() === branch?.toLowerCase(),
  );
  let clock = "";
  if (time) {
    let hour = Number(time[1]);
    if (hour === 12 && ["sang", "toi"].includes(time[3])) hour = 0;
    else if (hour < 12 && ["chieu", "toi", "trua"].includes(time[3]))
      hour += 12;
    clock =
      String(hour).padStart(2, "0") + ":" + (time[2] || "00").padStart(2, "0");
  }
  const location = text
    .match(
      /(?:tại|nơi sinh|sinh ở|sinh tại)[: ]+([^,;.]+?)(?=\s+(?:lúc|vào|ngày|giờ|sinh|\d{1,2}[h:/])|[,;.]|$)/iu,
    )?.[1]
    .trim();
  const city = Object.keys(cities).find((v) => {
    const key = plain(v).replace("tp. ", "");
    return new RegExp("\\b" + key + "\\b").test(description);
  });
  const place = city || location;
  const unknown = /chua (?:biet|ro) gio|khong (?:nho|biet) gio/.test(
    normalized,
  );
  const hour = clock ? doubleHour(clock) : index;
  const fields = {
    tên: name,
    "ngày sinh": date,
    lịch: calendar,
    "giới tính": gender,
    giờ: hour >= 0 || unknown,
    "nơi sinh": place,
  };
  const list = (present: boolean) =>
    Object.entries(fields)
      .filter(([, v]) => Boolean(v) === present)
      .map(([k]) => k)
      .join(", ");
  return {
    name,
    date,
    gender,
    calendar,
    clock,
    ziPeriod:
      index === 0 && /(?:giờ|canh)\s+tý\s+(?:muộn|cuối ngày)/iu.test(text)
        ? ("late" as const)
        : index === 0 && /(?:giờ|canh)\s+tý\s+(?:sớm|đầu ngày)/iu.test(text)
          ? ("early" as const)
          : ("unknown" as const),
    hour,
    place,
    unknown,
    leap: normalized.includes("nhuan"),
    message:
      (list(true) ? "Đã nhận " + list(true) + ". " : "") +
      (list(false)
        ? "Kiểm tra hoặc bổ sung " + list(false) + "."
        : "Hãy kiểm tra lại trước khi lập."),
  };
}

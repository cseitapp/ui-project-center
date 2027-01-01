// Dates of files on the file server. The API passes on the FTP listing's raw text, which comes in
// three shapes: Unix "Jan 05 10:23" (this year) or "Jan 05 2025", DOS "01-05-25 10:23AM", and ISO
// from MLSD. ftpDate reads all three; anything else keeps its raw text and sorts last.
import { fileExt } from "./fileIcon";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

const pad = (n: number) => String(n).padStart(2, "0");

export interface FtpDate {
  time: number | null;
  text: string;
}

const unixDate = (raw: string, now: Date): Date | null => {
  const m = raw.match(/^([A-Za-z]{3})\s+(\d{1,2})\s+(?:(\d{4})|(\d{1,2}):(\d{2}))$/);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1]!.toLowerCase());
  if (month < 0) return null;
  const day = Number(m[2]);
  if (m[3]) return new Date(Number(m[3]), month, day);
  // No year: this year, unless that lands in the future, then last year
  const d = new Date(now.getFullYear(), month, day, Number(m[4]), Number(m[5]));
  if (d.getTime() > now.getTime() + 86400000) d.setFullYear(d.getFullYear() - 1);
  return d;
};

const dosDate = (raw: string): Date | null => {
  const m = raw.match(/^(\d{2})-(\d{2})-(\d{2}|\d{4})\s+(\d{1,2}):(\d{2})\s*([AP]M)?$/i);
  if (!m) return null;
  let year = Number(m[3]);
  if (year < 100) year += year < 70 ? 2000 : 1900;
  let hour = Number(m[4]);
  if (m[6]) hour = (hour % 12) + (m[6].toUpperCase() == "PM" ? 12 : 0);
  return new Date(year, Number(m[1]) - 1, Number(m[2]), hour, Number(m[5]));
};

export const ftpDate = (raw: string | null | undefined, now = new Date()): FtpDate => {
  const text = (raw ?? "").trim().replace(/\s+/g, " ");
  if (!text) return { time: null, text: "" };
  let d = unixDate(text, now) ?? dosDate(text);
  if (!d && /^\d{4}-\d{2}-\d{2}/.test(text)) {
    const iso = new Date(text);
    if (!isNaN(iso.getTime())) d = iso;
  }
  if (!d || isNaN(d.getTime())) return { time: null, text };
  return { time: d.getTime(), text: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` };
};

// Newest first; files whose date cannot be read go last, by name
export const sortNewestFirst = <T extends { name: string; rawModifiedAt?: string }>(files: T[], now = new Date()) =>
  [...files].sort((a, b) => {
    const ta = ftpDate(a.rawModifiedAt, now).time;
    const tb = ftpDate(b.rawModifiedAt, now).time;
    if (ta != null && tb != null && ta != tb) return tb - ta;
    if (ta == null && tb != null) return 1;
    if (tb == null && ta != null) return -1;
    return a.name.localeCompare(b.name);
  });

export const isPdf = (name: string) => fileExt(name) == "pdf";

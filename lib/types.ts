export type Source = { title: string; publisher: string; locator: string; url: string };
export type Ref = Source & { n: number; date: string; tier: string };
export type Verdict = "Held up" | "Partly" | "Missed" | "Can’t tell" | "Too vague" | "Open";
export type Grade = "Hit" | "Partial" | "Miss" | "Open";
export type Prediction = {
  id: string; year: number; n: number; quote: string; authors: Grade; check: Verdict; topic: string; short: string;
  finding: string; page: number; gradePage: number | null; due: string; uncertain: string | null; sources: Source[];
};
export type Slide = { page: number; to: number; heading: string };
export type Segment = { name: string; count: number; slides: Slide[]; summary: string[] };
export type Year = {
  year: number; title: string; standfirst: string;
  report: { issued: string; authors: string; pages: number; pdf: string; summaryPage: number | null };
  sections: { heading: string; paragraphs: string[] }[];
  dates: { date: string; text: string; ref: number }[];
  numbers: { value: string; what: string; ref: number }[];
  refs: Ref[]; segments: Segment[];
};
export type Visual = {
  id: string; type: string; width: number; height: number; story_section: string; title: string; caption: string; alt: string;
  label: string; credit: string; license: string; license_url: string | null; changes?: string; poster?: string;
  sources: { label: string; url: string }[]; file: string;
};
export type Entry = {
  page: number; slideTitle: string; heading: string; quote: string; evidence: string[]; after: string | null; caution: string;
  chart: string | null; refs: (Source & { key: string })[];
};
export type Commentary = {
  summary: { name: string; rows: { theirs: string; ours: string; slide: number | null; sources: Source[] }[] }[];
  missing: { heading: string; text: string; slide: number | null }[];
  segments: { name: string; intro: string; entries: Entry[] }[];
};

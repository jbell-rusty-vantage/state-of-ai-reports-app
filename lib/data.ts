import "server-only";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import type { Commentary, Prediction, Visual, Year } from "./types";

// Every page is built once from the JSON in content/, so nothing here runs when someone visits.
const file = (n: string) => join(process.cwd(), "content", n);
const read = <T,>(n: string): T => JSON.parse(readFileSync(file(n), "utf8"));

export const YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
export const getYear = (y: number) => read<Year>(`${y}.json`);
export const predictions = read<Prediction[]>("predictions.json");
export const getCommentary = (y: number) => (existsSync(file(`${y}-commentary.json`)) ? read<Commentary>(`${y}-commentary.json`) : null);
export const getVisuals = (y: number) => (existsSync(file(`visuals-${y}.json`)) ? read<Visual[]>(`visuals-${y}.json`) : []);
export const longDate = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const shortDate = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

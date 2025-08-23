"use client";

import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

/**********************
 * TikTok Audit + Planner (no external icon deps)
 * - Fix: remove lucide-react components causing React #310 in some setups
 * - Replace with tiny inline <Icon/> to avoid version/import issues
 * - Keep features & existing tests (and add a few) intact
 **********************/

// Minimal inline icon set to avoid external dep issues
type IconName = "search" | "filter" | "upload" | "download" | "refresh" | "bar" | "image" | "copy" | "check";
function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  const paths = {
    search: (<g><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></g>),
    filter: (<g><line x1="4" y1="6" x2="20" y2="6" /><line x1="7" y1="12" x2="17" y2="12" /><line x1="10" y1="18" x2="14" y2="18" /></g>),
    upload: (<g><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></g>),
    download: (<g><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 13 12 18 17 13" /><line x1="12" y1="18" x2="12" y2="6" /></g>),
    refresh: (<g><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.5 9a9 9 0 0 1 14.1-3.4L23 10" /><path d="M20.5 15A9 9 0 0 1 6.4 18.4L1 14" /></g>),
    bar: (<g><rect x="3" y="11" width="4" height="10" /><rect x="10" y="6" width="4" height="15" /><rect x="17" y="2" width="4" height="19" /></g>),
    image: (<g><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10.5" r="1.5" /><path d="M21 19l-5.5-5.5L11 18l-3-3L3 19" /></g>),
    copy: (<g><rect x="9" y="9" width="13" height="13" rx="2" /><rect x="3" y="3" width="13" height="13" rx="2" /></g>),
    check: (<polyline points="20 6 9 17 4 12" />),
  };
  return (
    <svg viewBox="0 0 24 24" className={className} {...common}>
      {paths[name] || <circle cx="12" cy="12" r="10" />}
    </svg>
  );
}

// ====== Defaults (Planner) ======
const DEFAULT_PLAN = [
  { day: 1, type: "รีวิวของใช้หอ", topic: "ราวตากผ้าพับได้", script: "นี่คือ [ชื่อสินค้า] ที่ช่วยให้ชีวิตในหอของคุณง่ายขึ้นภายใน 10 วินาที", image: "", tag: "ไอเดีย" },
  { day: 2, type: "แชร์เทคนิค Affiliate", topic: "3 แอปตัดต่อคลิปเร็ว", script: "3 เทคนิคเริ่มทำ Affiliate ให้ได้ยอดขาย แม้ผู้ติดตามยังไม่ถึง 1,000", image: "", tag: "ไอเดีย" },
  { day: 3, type: "รีวิวของใช้ออฟฟิศ", topic: "หมอนรองเอว", script: "[ชื่อสินค้า] ตัวนี้ทำให้นั่งทำงานทั้งวันไม่เมื่อยหลัง", image: "", tag: "ไอเดีย" },
  { day: 4, type: "อัปเดตความคืบหน้า", topic: "Day 4: เริ่มจาก 0", script: "วันนี้ผู้ติดตามเพิ่มอีก [ตัวเลข]!", image: "", tag: "ไอเดีย" },
  { day: 5, type: "รีวิวของใช้หอ", topic: "โคมไฟมินิมอล", script: "เล็ก ประหยัดพื้นที่ แสงนุ่มตา", image: "", tag: "ไอเดีย" },
  { day: 6, type: "เทคนิคการเลือกสินค้า", topic: "วิธีเลือกสินค้าขายดี", script: "เช็คดีมานด์ + คีย์เวิร์ด + ราคาเทียบคู่แข่ง", image: "", tag: "ไอเดีย" },
  { day: 7, type: "รีวิวของใช้ออฟฟิศ", topic: "ที่วางโน้ตบุ๊กปรับระดับ", script: "ปรับองศาถูกต้อง ลดปวดคอ ทำงานนานสบาย", image: "", tag: "ไอเดีย" },
  { day: 8, type: "รีวิวของใช้หอ", topic: "หม้อไฟฟ้าพกพา", script: "ทำอาหารในหอได้เร็ว สะอาด ประหยัด", image: "", tag: "ไอเดีย" },
  { day: 9, type: "แชร์เทคนิค Affiliate", topic: "Hashtag ติด For You", script: "เลือก niche + ผสมกว้าง 1-2 คำ", image: "", tag: "ไอเดีย" },
  { day: 10, type: "รีวิวของใช้ออฟฟิศ", topic: "พัดลม USB", script: "เล็กแต่ลมแรง สายยาว เสียงเงียบ", image: "", tag: "ไอเดีย" },
  { day: 11, type: "อัปเดตความคืบหน้า", topic: "Day 11: สรุปสัปดาห์แรก", script: "ยอดวิว/แชร์/โปรไฟล์วิว เทียบเป้า", image: "", tag: "ไอเดีย" },
  { day: 12, type: "รีวิวของใช้หอ", topic: "กล่องเก็บของอเนกประสงค์", script: "แบ่งพื้นที่ห้องเล็กให้เป็นระบบ", image: "", tag: "ไอเดีย" },
  { day: 13, type: "เทคนิคการเลือกสินค้า", topic: "หาเทรนด์บน Shopee", script: "ใช้คำค้น + ดูรีวิว/ยอดสั่ง + ราคาเฉลี่ย", image: "", tag: "ไอเดีย" },
  { day: 14, type: "รีวิวของใช้ออฟฟิศ", topic: "ที่รองเมาส์เจล", script: "ลดเจ็บข้อมือจากการใช้เมาส์นานๆ", image: "", tag: "ไอเดีย" },
  { day: 15, type: "รีวิวของใช้หอ", topic: "ตะแกรงล้างผักพับได้", script: "เล็ก พับเก็บง่าย ใช้งานได้สารพัด", image: "", tag: "ไอเดีย" },
  { day: 16, type: "แชร์เทคนิค Affiliate", topic: "เขียน Caption ให้ขายได้", script: "Hook + ประโยชน์ + CTA + ลิงก์", image: "", tag: "ไอเดีย" },
  { day: 17, type: "รีวิวของใช้ออฟฟิศ", topic: "ชั้นวางเอกสาร", script: "โต๊ะโล่งขึ้นทันตา แยกเอกสารชัดเจน", image: "", tag: "ไอเดีย" },
  { day: 18, type: "อัปเดตความคืบหน้า", topic: "Day 18: เทียบคอนเทนต์", script: "รีวิว vs เทคนิค อะไรเวิร์กกว่า", image: "", tag: "ไอเดีย" },
  { day: 19, type: "รีวิวของใช้หอ", topic: "เครื่องกรองน้ำเล็ก", script: "น้ำสะอาดทุกวันในหอ", image: "", tag: "ไอเดีย" },
  { day: 20, type: "เทคนิคการเลือกสินค้า", topic: "ปลายเดือนขายอะไรดี", script: "ของจำเป็นราคาดี กดตะกร้าได้ง่าย", image: "", tag: "ไอเดีย" },
  { day: 21, type: "รีวิวของใช้ออฟฟิศ", topic: "โคมไฟปรับระดับ", script: "ทำงานกลางคืนสบายตา ไม่แสบตา", image: "", tag: "ไอเดีย" },
  { day: 22, type: "รีวิวของใช้หอ", topic: "โต๊ะพับเล็ก", script: "ใช้ทำงานหรือกินข้าว พับเก็บง่าย", image: "", tag: "ไอเดีย" },
  { day: 23, type: "แชร์เทคนิค Affiliate", topic: "เลือกเพลงให้ติด FYP", script: "เลือกจังหวะตรง niche + ไม่ติดลิขสิทธิ์", image: "", tag: "ไอเดีย" },
  { day: 24, type: "รีวิวของใช้ออฟฟิศ", topic: "พัดลมตั้งโต๊ะมินิ", script: "เล็ก พกง่าย ประหยัดไฟ", image: "", tag: "ไอเดีย" },
  { day: 25, type: "อัปเดตความคืบหน้า", topic: "Day 25: ช่วงพีค", script: "เน้นคอนเทนต์ที่แชร์สูง", image: "", tag: "ไอเดีย" },
  { day: 26, type: "รีวิวของใช้หอ", topic: "ไมโครเวฟเล็ก", script: "ขนาดกำลังดี เหมาะกับห้องเล็ก", image: "", tag: "ไอเดีย" },
  { day: 27, type: "เทคนิคการเลือกสินค้า", topic: "หน้าฝนขายอะไรดี", script: "ผ้าเช็ดตัวเร็วแห้ง/เครื่องลดความชื้น ฯลฯ", image: "", tag: "ไอเดีย" },
  { day: 28, type: "รีวิวของใช้ออฟฟิศ", topic: "เครื่องเพิ่มความชื้น", script: "อากาศสดชื่น ไม่คันคอ", image: "", tag: "ไอเดีย" },
  { day: 29, type: "รีวิวของใช้หอ", topic: "พรมปูพื้นเล็ก", script: "เพิ่มความนุ่มและความสวยให้ห้อง", image: "", tag: "ไอเดีย" },
  { day: 30, type: "แชร์เทคนิค Affiliate", topic: "อ่านยอดขายให้เป็น", script: "เลือกสินค้ากำไรจริง + ทำซ้ำ", image: "", tag: "ไอเดีย" },
];
const TYPES = Array.from(new Set(DEFAULT_PLAN.map((i) => i.type)));
type PlanItem = typeof DEFAULT_PLAN[number];

// Placeholder image (data URL)
const PLACEHOLDER =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>` +
      `<rect width='100%' height='100%' fill='#f4f4f5'/>` +
      `<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#9ca3af' font-family='sans-serif' font-size='20'>เพิ่มรูปสินค้าที่นี่</text>` +
    `</svg>`
  );

// Tag styles
const TAGS = {
  "ไอเดีย": "bg-sky-100 text-sky-800 border-sky-200",
  "ถ่ายแล้ว": "bg-amber-100 text-amber-800 border-amber-200",
  "กำลังตัด": "bg-purple-100 text-purple-800 border-purple-200",
  "อัปโหลดแล้ว": "bg-emerald-100 text-emerald-800 border-emerald-200",
};

/**********************
 * "Modules" (kept in one file)
 **********************/
// —— Storage module ——
const Storage = {
  KEYS: {
    PLAN: "tiktok_aff_plan_v1",
    AUDIT: "tiktok_aff_audit_v2",
    AUDIT_SHOTS: "tiktok_aff_audit_shots_v2",
    AUDIT_OCR: "tiktok_aff_audit_ocr_text_v1",
  },
  load<T>(key: string, fallback: T): T {
    try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
  },
  save<T>(key: string, value: T): void {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  },
};

// —— File I/O helpers ——
const FileIO = {
  readAsText(file, enc = "utf-8") {
    return new Promise((res) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result || ""));
      fr.readAsText(file, enc);
    });
  },
  readAsDataURL(file) {
    return new Promise((res) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result || ""));
      fr.readAsDataURL(file);
    });
  },
};

// —— Clipboard helpers ——
const canUseAsyncClipboard = (): boolean => {
  try { return typeof window !== "undefined" && window.isSecureContext && navigator && "clipboard" in navigator; } catch { return false; }
};
const legacyCopy = (text: string): boolean => {
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch { return false; }
};
const downloadAs = (text: string, name: string = "copy.txt"): void => {
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const safeCopy = async (text: string, filename?: string): Promise<"copied" | "downloaded"> => {
  if (canUseAsyncClipboard()) { try { await navigator.clipboard.writeText(text); return "copied"; } catch {} }
  if (legacyCopy(text)) return "copied";
  downloadAs(text, filename || "copy.txt");
  return "downloaded";
};
function CopyButton({ text, filename }: { text: string; filename?: string }) {
  const [status, setStatus] = useState("idle");
  return (
    <Button variant="outline" size="icon" className="h-8 w-8" title="คัดลอก" onClick={async () => {
      const r = await safeCopy(text, filename); setStatus(r); setTimeout(() => setStatus("idle"), 1200);
    }}>{status === "idle" ? <Icon name="copy" /> : <Icon name="check" />}</Button>
  );
}

// —— Numbers/Audit parsing module ——
const Numbers = {
  parseToken(tok: unknown): number | null {
    if (!tok) return null;
    let s = String(tok).trim().replace(/[\,\s]/g, "");
    const isPercent = /%$/.test(s);
    s = s.replace(/%$/, "");
    const m = s.match(/^(-?\d+(?:[.,]\d+)?)([kKmM])?$/);
    let num;
    if (m) {
      num = parseFloat(m[1].replace(/,/g, "."));
      const unit = m[2] ? m[2].toUpperCase() : "";
      if (unit === "K") num *= 1e3; else if (unit === "M") num *= 1e6;
    } else if (/^-?\d+(?:[.,]\d+)?$/.test(s)) {
      num = parseFloat(s.replace(/,/g, "."));
    } else return null;
    return isPercent ? num : Math.round(num);
  },
};

const Extractor = {
  findValueByKeys(text: string, keys: string[], expectPercent: boolean) {
    const idx = keys
      .map((k) => {
        const re = new RegExp(`${k}[^\n\r\d%]*([\-\d.,\s]+%?)`, "i");
        const m = text.match(re); return m && m[1] ? m[1] : null;
      })
      .find(Boolean);
    if (!idx) return null;
    const n = Numbers.parseToken(idx);
    if (n == null) return null;
    return expectPercent ? parseFloat(String(n)) : Math.round(Number(n));
  },
  extractAuditFromText(text, base) {
    const keys = {
      views: ["views", "video views", "ยอดวิว", "วิว"],
      likes: ["likes", "ถูกใจ", "ไลก์"],
      comments: ["comments", "คอมเมนต์", "ความเห็น"],
      shares: ["shares", "แชร์"],
      fyp: ["for you", "for you %", "ฟอร์ยู", "ฟีด for you"],
      search: ["search", "ค้นหา", "seo"],
      profileViews: ["profile views", "โปรไฟล์วิว", "โปรไฟล์"],
    };
    const cleaned = text.replace(/\u202f/g, " ");
    const next = { ...base };
    const v = Extractor.findValueByKeys(cleaned, keys.views, false); if (v != null) next.views = v;
    const l = Extractor.findValueByKeys(cleaned, keys.likes, false); if (l != null) next.likes = l;
    const c = Extractor.findValueByKeys(cleaned, keys.comments, false); if (c != null) next.comments = c;
    const s = Extractor.findValueByKeys(cleaned, keys.shares, false); if (s != null) next.shares = s;
    const fy = Extractor.findValueByKeys(cleaned, keys.fyp, true); if (fy != null) next.fyp = fy;
    const se = Extractor.findValueByKeys(cleaned, keys.search, true); if (se != null) next.search = se;
    const pv = Extractor.findValueByKeys(cleaned, keys.profileViews, false); if (pv != null) next.profileViews = pv;
    return next;
  },
};

// —— CSV module ——
const CSV = {
  parse(text) {
    const rows = []; let row = []; let cur = ""; let inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQ) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else { inQ = false; } }
        else cur += c;
      } else {
        if (c === '"') inQ = true;
        else if (c === ',') { row.push(cur); cur = ""; }
        else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ""; }
        else if (c === '\r') { /* ignore */ }
        else cur += c;
      }
    }
    row.push(cur); rows.push(row);
    return rows.filter(r => r.length && !(r.length === 1 && r[0].trim() === ""));
  },
  exportPlanner(items) {
    const header = ["day", "type", "topic", "script", "tag", "image"];
    const rows = items.map((x) => [x.day, x.type, x.topic, String(x.script).replace(/\n/g, " "), x.tag, x.image]);
    return [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
  },
  sumAuditFields(rows) {
    if (!rows || !rows.length) return null;
    const header = rows[0];
    const lower = header.map((h) => String(h || "").trim().toLowerCase());
    const idx = (names) => { for (const n of names) { const i = lower.indexOf(String(n).toLowerCase()); if (i !== -1) return i; } return -1; };
    const ci = {
      views: idx(["video views", "views", "ยอดวิว", "view"]),
      profile: idx(["profile views", "โปรไฟล์วิว", "profile", "profileviews"]),
      likes: idx(["likes", "ถูกใจ", "ไลก์", "like"]),
      comments: idx(["comments", "คอมเมนต์", "ความเห็น", "comment"]),
      shares: idx(["shares", "แชร์", "share"]),
    };
    const out = { views: 0, profileViews: 0, likes: 0, comments: 0, shares: 0 };
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const v = ci.views >= 0 ? Numbers.parseToken(row[ci.views]) : null; if (v != null) out.views += Number(v);
      const pv = ci.profile >= 0 ? Numbers.parseToken(row[ci.profile]) : null; if (pv != null) out.profileViews += Number(pv);
      const l = ci.likes >= 0 ? Numbers.parseToken(row[ci.likes]) : null; if (l != null) out.likes += Number(l);
      const c = ci.comments >= 0 ? Numbers.parseToken(row[ci.comments]) : null; if (c != null) out.comments += Number(c);
      const s = ci.shares >= 0 ? Numbers.parseToken(row[ci.shares]) : null; if (s != null) out.shares += Number(s);
    }
    return out;
  },
  averagePercents(rows) {
    if (!rows || !rows.length) return {};
    const header = rows[0];
    const lower = header.map((h) => String(h || "").trim().toLowerCase());
    const idx = (names) => { for (const n of names) { const i = lower.indexOf(String(n).toLowerCase()); if (i !== -1) return i; } return -1; };
    const fypIdx = idx(["for you %", "for you", "fyp", "ฟอร์ยู", "ฟีด for you"]);
    const searchIdx = idx(["search %", "search", "ค้นหา", "seo"]);
    let fypSum = 0, fypN = 0, seSum = 0, seN = 0;
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r] || [];
      if (fypIdx >= 0) { const v = Numbers.parseToken(row[fypIdx]); if (typeof v === "number" && !Number.isNaN(v)) { fypSum += Number(v); fypN++; } }
      if (searchIdx >= 0) { const v = Numbers.parseToken(row[searchIdx]); if (typeof v === "number" && !Number.isNaN(v)) { seSum += Number(v); seN++; } }
    }
    const out = {};
    if (fypN) out.fyp = fypSum / fypN;
    if (seN) out.search = seSum / seN;
    return out;
  },
};

// —— Misc helpers ——
const Helpers = {
  headerIndex(header: any[], names: string[]) { const lower = header.map((h) => (h||"").toString().trim().toLowerCase()); for (const n of names) { const i = lower.indexOf(n.toLowerCase()); if (i !== -1) return i; } return -1; },
  parseDayFromName(name: string) { const m = String(name||"").match(/(?<!\d)([1-9]|[12]\d|30)(?!\d)/); return m ? Number(m[1]) : null; },
};

// —— Insights module (derived KPIs) ——
function useInsights(a) {
  const er = ((a.likes + a.comments + a.shares) / Math.max(1, a.views)) * 100;
  const sharePer1k = (a.shares / Math.max(1, a.views)) * 1000;
  const notes = []; const fixes = [];
  if (a.search < 10) fixes.push("Search ต่ำ <10% → เติม SEO: คีย์เวิร์ดใน caption/คำบนจอ/เสียง และทำ How-to ที่ค้นหากันบ่อย");
  if (a.fyp > 80) notes.push("For You แรง (>=80%) — รูปแบบคลิปปัจจุบันเวิร์ก ควรรักษาความถี่โพสต์");
  if (sharePer1k < 6) fixes.push("เพิ่มชวนแชร์: ใส่ before/after, สรุปชัดใน 3–5 วิ, ปักคอมเมนต์ลิงก์ของที่ใช้");
  if (er < 4) fixes.push("ER < 4% → เสริม Hook/Callout/Subtitle และ CTA ให้ชัด"); else notes.push("ER ดี >=4% — ต่อยอดทำซีรีส์/เพลย์ลิสต์");
  if ((a.profileViews / Math.max(1, a.views)) * 100 < 1.5) fixes.push("Profile CTR <1.5% → ปักคลิปแนะนำ + ลิงก์รวมสินค้าในบิโอให้เด่น");
  return { er, sharePer1k, notes, fixes };
}

// —— OCR (Shape Detection API) ——
async function detectTextFromImage(imgEl) {
  const Det = typeof window !== "undefined" ? (window.TextDetector || window.ShapeDetection?.TextDetector) : null;
  if (!Det) return "";
  try { const det = new Det(); const boxes = await det.detect(imgEl); const lines = (boxes || []).map((b) => b.rawValue || b.text || ""); return lines.join("\n"); }
  catch { return ""; }
}

/**********************
 * Hooks & utilities
 **********************/
function useDebouncedEffect(effect, deps, delay = 300) {
  useEffect(() => {
    const h = setTimeout(effect, delay);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, delay]);
}

/**********************
 * Self-checks & tests (kept / expanded)
 **********************/
function runSelfChecks() {
  console.assert(Array.isArray(DEFAULT_PLAN), "DEFAULT_PLAN should be array");
  console.assert(DEFAULT_PLAN.length === 30, `expect 30 items (got ${DEFAULT_PLAN.length})`);
  console.assert(TYPES.length > 0, "TYPES not empty");
  console.assert(PLACEHOLDER.startsWith("data:image/svg+xml"), "placeholder should be data url");
}
runSelfChecks();

// Keep function names for backward-compatibility of tests
const parseCSV = (text) => CSV.parse(text);
const sumAuditFieldsFromCSV = (rows) => CSV.sumAuditFields(rows);
const avgAuditPercentsFromCSV = (rows) => CSV.averagePercents(rows);
const parseNumberToken = (tok) => Numbers.parseToken(tok);
const findValueByKeys = (t, k, p) => Extractor.findValueByKeys(t, k, p);
const extractAuditFromText = (t, b) => Extractor.extractAuditFromText(t, b);
const headerIndex = (h, n) => Helpers.headerIndex(h, n);
const parseDayFromName = (n) => Helpers.parseDayFromName(n);

function runCSVTests() {
  const csv1 = "day,type,topic,script,tag\n1,รีวิว,หัวข้อ,สคริปต์,ไอเดีย";
  const rows1 = parseCSV(csv1);
  console.assert(rows1.length === 2 && rows1[1][0] === "1", "CSV parser basic");
  const csv2 = 'day,topic,script\n1,"หัวข้อ, มีคอมมา","บรรทัดแรก"';
  const rows2 = parseCSV(csv2);
  console.assert(rows2[1][1] === "หัวข้อ, มีคอมมา", "CSV quotes");
  const csv3 = 'day,script\n1,"บรรทัดแรก\nบรรทัดสอง"';
  const rows3 = parseCSV(csv3);
  console.assert(rows3[1][1].includes("บรรทัดสอง"), "CSV newline in quotes");
}
runCSVTests();

function runAuditCSVSumTests() {
  const csv = `Date,Video Views,Profile Views,Likes,Comments,Shares\nAugust 12,10545,195,317,9,25\nAugust 13,5175,104,142,2,9\nAugust 14,4389,89,147,3,21\nAugust 15,4639,95,155,6,5\nAugust 16,4641,111,160,3,14\nAugust 17,3319,69,87,3,11\nAugust 18,44777,432,2305,30,209`;
  const rows = parseCSV(csv);
  const sums = sumAuditFieldsFromCSV(rows);
  console.assert(sums.views === 77485 && sums.profileViews === 1095 && sums.likes === 3313 && sums.comments === 56 && sums.shares === 295, "audit sum from csv");
}
function runAuditCSVAvgTests() {
  const csv = `Date,For You %,Search %\nAug 12,90,2\nAug 13,80,1\nAug 14,100,3`;
  const rows = parseCSV(csv);
  const avg = avgAuditPercentsFromCSV(rows);
  console.assert(Math.abs(avg.fyp - 90) < 1e-9 && Math.abs(avg.search - 2) < 1e-9, "avg percents from csv");
}
runAuditCSVSumTests();
runAuditCSVAvgTests();

function runExtraNumberTests() {
  console.assert(parseNumberToken("1.5K") === 1500, "1.5K → 1500");
  console.assert(parseNumberToken("2M") === 2000000, "2M → 2000000");
  console.assert(Math.abs(parseNumberToken("12.5%") - 12.5) < 1e-9, "12.5% stays percent");
  console.assert(parseNumberToken("1\u202f234") === 1234, "thin space as thousands");
}
runExtraNumberTests();

const updateItemInPlanList = (list, day, patch) => list.map((p) => (p.day === day ? { ...p, ...patch } : p));
function runPlanUtilsTests() {
  const plan = [{ day: 1, topic: "A" }, { day: 2, topic: "B" }];
  const updated = updateItemInPlanList(plan, 1, { topic: "X" });
  console.assert(plan[0].topic === "A", "immutability (original unchanged)");
  console.assert(updated[0].topic === "X" && updated[1].topic === "B", "updateItemInPlanList works");
}
runPlanUtilsTests();
function runTypeUpdateTest() { const list = [{ day: 1, type: 'A' }]; const res = updateItemInPlanList(list, 1, { type: 'B' }); console.assert(res[0].type === 'B', 'type inline edit works'); }
runTypeUpdateTest();

function runHelperTests() {
  const h = ["วันที่", "ประเภท", "หัวข้อ"]; console.assert(headerIndex(h, ["day", "วัน", "วันที่"]) === 0, "headerIndex thai day");
  console.assert(parseDayFromName("day1.png") === 1, "parse day 1");
  console.assert(parseDayFromName("30-final.jpg") === 30, "parse day 30");
  console.assert(parseDayFromName("nodaya.jpg") == null, "parse day null");
}
runHelperTests();

/**********************
 * Subcomponents (split UI): AuditPanel & PlannerPanel
 **********************/
function AuditPanel({ audit, setAudit, auditShots, setAuditShots, ocrText, setOcrText }) {
  const { er, sharePer1k, notes, fixes } = useInsights(audit);
  const auditCsvRef = useRef(null);
  const auditShotsRef = useRef(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [showOCRBox, setShowOCRBox] = useState(false);
  const nf = useMemo(() => new Intl.NumberFormat("en-US"), []);

  const countBars = useMemo(() => {
    const data = [
      { label: "Video views", value: audit.views },
      { label: "Profile views", value: audit.profileViews },
      { label: "Likes", value: audit.likes },
      { label: "Comments", value: audit.comments },
      { label: "Shares", value: audit.shares },
    ];
    const max = Math.max(1, ...data.map((d) => d.value || 0));
    return { data, max };
  }, [audit]);

  const percentBars = useMemo(() => ([
    { label: "For You %", value: audit.fyp },
    { label: "Search %", value: audit.search },
    { label: "Profile CTR %", value: (audit.profileViews / Math.max(1, audit.views)) * 100 },
  ]), [audit]);

  const importAuditCSVText = useCallback((text) => {
    const rows = CSV.parse(text); if (!rows.length) return 0;
    const sums = CSV.sumAuditFields(rows) || {};
    const avgs = CSV.averagePercents(rows) || {};
    const next = { ...audit };
    if (sums.views) next.views = sums.views;
    if (sums.profileViews) next.profileViews = sums.profileViews;
    if (sums.likes) next.likes = sums.likes;
    if (sums.comments) next.comments = sums.comments;
    if (sums.shares) next.shares = sums.shares;
    if (typeof avgs.fyp === "number") next.fyp = avgs.fyp;
    if (typeof avgs.search === "number") next.search = avgs.search;
    setAudit(next);
    return rows.length - 1;
  }, [audit, setAudit]);

  const handleAuditCSVFile = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const text = await FileIO.readAsText(file, "utf-8");
    importAuditCSVText(text);
    e.target.value = "";
  };

  const exportAuditCSV = (a) => {
    const header = ["views", "likes", "comments", "shares", "fyp", "search", "profileViews"];
    const row = [a.views, a.likes, a.comments, a.shares, a.fyp, a.search, a.profileViews];
    const csv = `${header.join(",")}\n${row.join(",")}`;
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = "tiktok-audit.csv";
    document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleAuditShotsExtract = async (e) => {
    const files = e.target.files; if (!files?.length) return; setOcrBusy(true);
    const texts = []; const imagesDataUrls = [];
    for (const f of Array.from(files)) {
      const dataUrl = await FileIO.readAsDataURL(f);
      imagesDataUrls.push(dataUrl);
      const img = document.createElement("img");
      await new Promise((res) => { img.onload = res; img.onerror = res; img.src = dataUrl; });
      const t = await detectTextFromImage(img); if (t) texts.push(t);
    }
    setAuditShots((prev) => [...prev, ...imagesDataUrls]);
    if (texts.length) {
      const merged = texts.join("\n\n"); setOcrText((prev) => (prev ? prev + "\n\n" + merged : merged));
      setAudit(Extractor.extractAuditFromText(merged, audit));
    } else setShowOCRBox(true);
    setOcrBusy(false); e.target.value = "";
  };

  const applyOCRText = () => setAudit(Extractor.extractAuditFromText(ocrText || "", audit));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="rounded-2xl">
        <CardHeader className="pb-2"><CardTitle>ตัวเลขสัปดาห์ล่าสุด (เพิ่มจาก Screenshot / CSV)</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => auditCsvRef.current?.click()}>
              <Icon name="upload" className="mr-2 h-4 w-4" /> Import CSV (Audit)
            </Button>
            <input ref={auditCsvRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleAuditCSVFile} />

            <Button variant="outline" size="sm" onClick={() => auditShotsRef.current?.click()} disabled={ocrBusy}>
              <Icon name="upload" className="mr-2 h-4 w-4" /> {ocrBusy ? "กำลังอ่านรูป..." : "Extract from Screenshot(s)"}
            </Button>
            <input ref={auditShotsRef} type="file" accept="image/*" multiple className="hidden" onChange={handleAuditShotsExtract} />

            <Button variant="outline" size="sm" onClick={() => exportAuditCSV(audit)}>
              <Icon name="download" className="mr-2 h-4 w-4" /> Export CSV (Audit)
            </Button>

            <Button variant="ghost" size="sm" onClick={() => setShowOCRBox((v) => !v)}>
              {showOCRBox ? "ซ่อน OCR Text" : "เปิด OCR Text"}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-muted-foreground">Video views</label><Input type="number" value={audit.views} onChange={(e) => setAudit({ ...audit, views: Number(e.target.value) })} /></div>
            <div><label className="text-xs text-muted-foreground">Profile views</label><Input type="number" value={audit.profileViews} onChange={(e) => setAudit({ ...audit, profileViews: Number(e.target.value) })} /></div>
            <div><label className="text-xs text-muted-foreground">Likes</label><Input type="number" value={audit.likes} onChange={(e) => setAudit({ ...audit, likes: Number(e.target.value) })} /></div>
            <div><label className="text-xs text-muted-foreground">Comments</label><Input type="number" value={audit.comments} onChange={(e) => setAudit({ ...audit, comments: Number(e.target.value) })} /></div>
            <div><label className="text-xs text-muted-foreground">Shares</label><Input type="number" value={audit.shares} onChange={(e) => setAudit({ ...audit, shares: Number(e.target.value) })} /></div>
            <div><label className="text-xs text-muted-foreground">For You %</label><Input type="number" value={audit.fyp} onChange={(e) => setAudit({ ...audit, fyp: Number(e.target.value) })} /></div>
            <div><label className="text-xs text-muted-foreground">Search %</label><Input type="number" value={audit.search} onChange={(e) => setAudit({ ...audit, search: Number(e.target.value) })} /></div>
          </div>

          {showOCRBox && (
            <div className="space-y-2">
              <div className="text-xs text-muted-foreground">OCR Text / วางข้อความจากสกรีนช็อต แล้วกด Parse</div>
              <textarea className="w-full min-h-[120px] rounded-lg border p-2 text-sm" value={ocrText} onChange={(e) => setOcrText(e.target.value)} placeholder={`ตัวอย่าง:\nVideo Views 77,000\nLikes 3,300\nComments 56\nShares 294\nFor You 91.2%\nSearch 1.9%\nProfile Views 1,100`} />
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={applyOCRText}>Parse → ใส่ตัวเลขให้อัตโนมัติ</Button>
                <Button size="sm" variant="outline" onClick={() => setOcrText("")}>ล้างข้อความ</Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border p-3"><div className="text-xs text-muted-foreground">Engagement rate</div><div className="text-xl font-semibold">{er.toFixed(2)}%</div></div>
            <div className="rounded-2xl border p-3"><div className="text-xs text-muted-foreground">Shares / 1,000 views</div><div className="text-xl font-semibold">{sharePer1k.toFixed(1)}</div></div>
            <div className="rounded-2xl border p-3"><div className="text-xs text-muted-foreground">Profile CTR</div><div className="text-xl font-semibold">{((audit.profileViews / Math.max(1, audit.views)) * 100).toFixed(2)}%</div></div>
          </div>

          <div className="mt-3 space-y-4">
            <div>
              <div className="mb-2 text-xs font-medium text-muted-foreground">สรุปยอด (รวมจาก CSV)</div>
              <div className="space-y-2">
                {countBars.data.map((b, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-32 shrink-0 text-xs text-muted-foreground">{b.label}</div>
                    <div className="relative h-2 flex-1 rounded-full bg-slate-200">
                      <div className="absolute left-0 top-0 h-2 rounded-full bg-sky-500" style={{ width: `${(b.value / countBars.max) * 100}%` }} />
                    </div>
                    <div className="w-24 text-right text-xs text-muted-foreground">{nf.format(b.value || 0)}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-medium text-muted-foreground">เปอร์เซ็นต์ (เฉลี่ยธรรมดา)</div>
              <div className="space-y-2">
                {percentBars.map((b, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-32 shrink-0 text-xs text-muted-foreground">{b.label}</div>
                    <div className="relative h-2 flex-1 rounded-full bg-slate-200">
                      <div className="absolute left-0 top-0 h-2 rounded-full bg-emerald-500" style={{ width: `${Math.max(0, Math.min(100, b.value || 0))}%` }} />
                    </div>
                    <div className="w-24 text-right text-xs text-muted-foreground">{(b.value || 0).toFixed(1)}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader className="pb-2"><CardTitle>สรุปสิ่งที่เวิร์ก & ต้องแก้</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="mb-1 text-xs font-medium text-muted-foreground">สิ่งที่เวิร์ก</div>
            <ul className="list-disc space-y-1 pl-5 text-sm">{notes.length ? notes.map((n, i) => <li key={i}>{n}</li>) : <li>—</li>}</ul>
          </div>
          <div>
            <div className="mb-1 text-xs text-muted-foreground">สิ่งที่ต้องแก้/ทดลองทันที</div>
            <ul className="list-disc space-y-1 pl-5 text-sm">{fixes.length ? fixes.map((n, i) => <li key={i}>{n}</li>) : <li>—</li>}</ul>
          </div>
          <div className="rounded-2xl border p-3 text-xs text-muted-foreground">แนะนำ: ทำคลิป How-to + คีย์เวิร์ดเฉพาะทาง เพื่อดัน Search ให้ ≥ 10–15% และปักคอมเมนต์รวมลิงก์สินค้าที่ใช้</div>
        </CardContent>
      </Card>
    </div>
  );
}

function PlannerPanel({ plan, setPlan }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("ทั้งหมด");
  const [editing, setEditing] = useState<Record<number, string>>({}); // script
  const [imageEditing, setImageEditing] = useState<Record<number, string>>({});
  const [topicEditing, setTopicEditing] = useState<Record<number, string>>({});
  const [autosave, setAutosave] = useState(true);
  const [importDay, setImportDay] = useState(1);

  // Debounce writes to localStorage
  useDebouncedEffect(() => { if (autosave) Storage.save(Storage.KEYS.PLAN, plan); }, [plan, autosave], 350);

  useEffect(() => { setPlan(Storage.load(Storage.KEYS.PLAN, DEFAULT_PLAN)); }, [setPlan]);

  const filtered = useMemo(() => plan.filter((i: PlanItem) => {
    const matchQ = `${i.day} ${i.type} ${i.topic} ${i.script}`.toLowerCase().includes(q.toLowerCase());
    const matchType = type === "ทั้งหมด" ? true : i.type === type; return matchQ && matchType; }), [q, type, plan]);
  const progress = Math.round((filtered.length / plan.length) * 100);

  const updateScript = (day: number) => setPlan((prev) => updateItemInPlanList(prev, day, { script: editing[day] ?? prev.find((p) => p.day === day)?.script }));
  const updateImage  = (day: number) => setPlan((prev) => updateItemInPlanList(prev, day, { image: imageEditing[day] ?? prev.find((p) => p.day === day)?.image }));
  const updateTopic  = (day: number) => setPlan((prev) => updateItemInPlanList(prev, day, { topic: topicEditing[day] ?? prev.find((p) => p.day === day)?.topic }));
  const cycleTag = (day: number) => setPlan((prev) => prev.map((p) => { if (p.day !== day) return p; const keys = ["ไอเดีย", "ถ่ายแล้ว", "กำลังตัด", "อัปโหลดแล้ว"]; const i = keys.indexOf(p.tag); return { ...p, tag: keys[(i + 1) % keys.length] }; }));
  const resetAll = () => { setPlan(DEFAULT_PLAN); Storage.save(Storage.KEYS.PLAN, DEFAULT_PLAN); };

  const csvInputRef = useRef<HTMLInputElement | null>(null);
  const bulkImagesRef = useRef<HTMLInputElement | null>(null);
  const singleImageRef = useRef<HTMLInputElement | null>(null);

  function importCSVText(text) {
    const rows = CSV.parse(text); if (!rows.length) return 0; const header = rows[0];
    const idxDay = Helpers.headerIndex(header, ["day", "วัน", "วันที่", "d", "day#"]);
    const idxType = Helpers.headerIndex(header, ["type", "ประเภท"]);
    const idxTopic = Helpers.headerIndex(header, ["topic", "หัวข้อ", "title"]);
    const idxScript = Helpers.headerIndex(header, ["script", "สคริปต์", "caption", "description"]);
    const idxTag = Helpers.headerIndex(header, ["tag", "แท็ก", "status"]);
    const idxImage = Helpers.headerIndex(header, ["image", "รูป", "img", "ภาพ", "url"]);
    const updates = {};
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r]; const day = idxDay >= 0 ? Number(row[idxDay]) : NaN; if (!Number.isFinite(day) || day < 1 || day > 30) continue;
      updates[day] = { ...(idxType >= 0 ? { type: row[idxType] } : {}), ...(idxTopic >= 0 ? { topic: row[idxTopic] } : {}), ...(idxScript >= 0 ? { script: row[idxScript] } : {}), ...(idxTag >= 0 ? { tag: row[idxTag] } : {}), ...(idxImage >= 0 ? { image: row[idxImage] } : {}), };
    }
    setPlan((prev) => prev.map((p) => (updates[p.day] ? { ...p, ...updates[p.day] } : p))); return Object.keys(updates).length;
  }

  function handleCSVFile(e) {
    const file = e.target.files?.[0]; if (!file) return;
    FileIO.readAsText(file, "utf-8").then((text) => importCSVText(text));
    e.target.value = "";
  }

  function handleBulkImages(files) {
    const readers = Array.from(files).map((file) => FileIO.readAsDataURL(file).then((dataUrl) => ({ name: file.name, dataUrl })));
    Promise.all(readers).then((items) => {
      const updates = {}; const unassigned = [];
      for (const it of items) { const d = Helpers.parseDayFromName(it.name); if (d && d >= 1 && d <= 30) updates[d] = it.dataUrl; else unassigned.push(it.dataUrl); }
      for (const url of unassigned) { const target = filtered.find((f) => !updates[f.day]); if (target) updates[target.day] = url; }
      setPlan((prev) => prev.map((p) => (updates[p.day] ? { ...p, image: updates[p.day] } : p)));
    });
  }

  function handleSingleImage(e) {
    const file = e.target.files?.[0]; if (!file) return;
    FileIO.readAsDataURL(file).then((dataUrl) => setPlan((prev) => prev.map((p) => (p.day === importDay ? { ...p, image: dataUrl } : p))));
    e.target.value = "";
  }

  const nf = useMemo(() => new Intl.NumberFormat("en-US"), []);

  return (
    <>
      <Card className="rounded-2xl">
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
              <Icon name="search" className="h-4 w-4 shrink-0" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหาวันที่ / ประเภท / หัวข้อ / สคริปต์" className="border-0 shadow-none focus-visible:ring-0" />
            </div>
            <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
              <Icon name="filter" className="h-4 w-4 shrink-0" />
              <select value={type} onChange={(e) => setType(e.target.value)} className="w-full bg-transparent text-sm focus:outline-none">
                <option value="ทั้งหมด">ทั้งหมด</option>
                {TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl border p-3 text-center text-xs text-muted-foreground">แสดงผล {filtered.length} / {plan.length}</div>
              <Button variant="outline" size="sm" onClick={() => {
                const csv = CSV.exportPlanner(filtered);
                const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "tiktok-affiliate-plan.csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
              }}><Icon name="download" className="mr-2 h-4 w-4" /> Export CSV</Button>
              <Button variant="outline" size="sm" onClick={resetAll}><Icon name="refresh" className="mr-2 h-4 w-4" /> รีเซ็ตแผน</Button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => csvInputRef.current?.click()}>
              <Icon name="upload" className="mr-2 h-4 w-4" /> Import CSV
            </Button>
            <input ref={csvInputRef} type="file" accept=".csv,text/csv" onChange={handleCSVFile} className="hidden" />

            <Button variant="outline" size="sm" onClick={() => bulkImagesRef.current?.click()}>
              <Icon name="upload" className="mr-2 h-4 w-4" /> Import Images (หลายรูป)
            </Button>
            <input ref={bulkImagesRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { if (e.target.files?.length) handleBulkImages(e.target.files); e.target.value = ""; }} />

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Screenshot → Day</span>
              <Input type="number" min={1} max={30} value={importDay} onChange={(e) => setImportDay(Number(e.target.value))} className="h-9 w-20" />
              <Button variant="outline" size="sm" onClick={() => singleImageRef.current?.click()}>
                <Icon name="upload" className="mr-2 h-4 w-4" /> Import 1 รูป
              </Button>
              <input ref={singleImageRef} type="file" accept="image/*" className="hidden" onChange={handleSingleImage} />
            </div>
          </div>

          <div className="mt-4"><Progress value={progress} /><div className="mt-1 text-xs text-muted-foreground">ความคืบหน้าการกรอง: {progress}%</div></div>
          <label className="mt-3 inline-flex items-center gap-2 text-xs"><input type="checkbox" checked={autosave} onChange={(e) => setAutosave(e.target.checked)} /> Autosave</label>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <Card key={item.day} className="group rounded-2xl bg-white transition hover:shadow-md">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">Day {item.day} ·{" "}
                  <select
                    value={item.type}
                    onChange={(e) => setPlan((prev) => updateItemInPlanList(prev, item.day, { type: e.target.value }))}
                    className="ml-1 bg-transparent text-muted-foreground underline decoration-dotted focus:outline-none"
                    title="เปลี่ยนประเภทคอนเทนต์"
                  >
                    {!TYPES.includes(item.type) && <option value={item.type}>{item.type}</option>}
                    {TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
                  </select>
                </CardTitle>
                <Badge variant="secondary">{item.topic}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <button type="button" onClick={() => cycleTag(item.day)} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${TAGS[item.tag]}`} title="กดเพื่อเปลี่ยนสถานะ">
                  <span>สถานะ:</span><span>{item.tag}</span>
                </button>
                <CopyButton text={editing[item.day] ?? item.script} filename={`day-${item.day}-script.txt`} />
              </div>

              {/* หัวข้อ (แก้ไข) */}
              <div className="grid gap-2 sm:grid-cols-3">
                <Input placeholder="หัวข้อ / Topic" className="sm:col-span-2" value={topicEditing[item.day] ?? item.topic} onChange={(e) => setTopicEditing({ ...topicEditing, [item.day]: e.target.value })} />
                <Button size="sm" variant="secondary" onClick={() => updateTopic(item.day)}>บันทึกหัวข้อ</Button>
              </div>

              {/* รูป */}
              <div className="overflow-hidden rounded-xl border">
                <div className="aspect-[4/3] w-full bg-gray-50">
                  <img src={(imageEditing[item.day] ?? item.image) || PLACEHOLDER} alt={item.topic} className="h-full w-full object-cover" loading="lazy" onError={(e) => { e.currentTarget.src = PLACEHOLDER; }} />
                </div>
              </div>

              {/* อัปเดตรูปแต่ละการ์ด */}
              <div className="grid gap-2 sm:grid-cols-3">
                <input type="text" placeholder="วางลิงก์รูปภาพ (URL) หรือปล่อยว่างถ้าอัปโหลดไฟล์" className="sm:col-span-2 rounded-lg border p-2 text-sm" value={(() => { const v = imageEditing[item.day] ?? item.image ?? ""; return /^https?:\/\//.test(v) ? v : ""; })()} onChange={(e) => setImageEditing({ ...imageEditing, [item.day]: e.target.value })} />
                <label className="rounded-lg border p-2 text-sm flex items-center justify-center gap-2 cursor-pointer"><Icon name="image" className="h-4 w-4" /> เลือกไฟล์
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) { FileIO.readAsDataURL(file).then((dataUrl) => setImageEditing({ ...imageEditing, [item.day]: dataUrl })); } }} />
                </label>
                <div className="sm:col-span-3 flex items-center justify-end gap-2"><Button size="sm" variant="secondary" onClick={() => updateImage(item.day)}>บันทึกรูป</Button></div>
              </div>

              {/* สคริปต์ */}
              <textarea className="w-full resize-none rounded-lg border p-2 text-sm" value={editing[item.day] ?? item.script} onChange={(e) => setEditing({ ...editing, [item.day]: e.target.value })} rows={5} />
              <div className="flex items-center justify-between gap-2"><Button size="sm" onClick={() => updateScript(item.day)}>บันทึกสคริปต์</Button></div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

/**********************
 * Main Component
 **********************/
const DEFAULT_AUDIT = { views: 77000, likes: 3300, comments: 56, shares: 294, fyp: 91.2, search: 1.9, profileViews: 1100 };

function TikTokAuditPlanner() {
  const [tab, setTab] = useState("audit"); // "audit" | "planner"

  // Audit state (persisted)
  const [audit, setAudit] = useState(DEFAULT_AUDIT);
  const [auditShots, setAuditShots] = useState([]);
  const [ocrText, setOcrText] = useState("");

  // Planner state moved to parent to ensure rerenders propagate
  const [plan, setPlan] = useState(DEFAULT_PLAN);

  // Initial load
  useEffect(() => {
    setAudit(Storage.load(Storage.KEYS.AUDIT, DEFAULT_AUDIT));
    setAuditShots(Storage.load(Storage.KEYS.AUDIT_SHOTS, []));
    try { setOcrText(localStorage.getItem(Storage.KEYS.AUDIT_OCR) || ""); } catch { setOcrText(""); }
    setPlan(Storage.load(Storage.KEYS.PLAN, DEFAULT_PLAN));
  }, []);

  // Debounced saves
  useDebouncedEffect(() => Storage.save(Storage.KEYS.AUDIT, audit), [audit], 350);
  useDebouncedEffect(() => Storage.save(Storage.KEYS.AUDIT_SHOTS, auditShots), [auditShots], 350);
  useDebouncedEffect(() => { try { localStorage.setItem(Storage.KEYS.AUDIT_OCR, ocrText || ""); } catch {} }, [ocrText], 350);

  return (
    <div className="mx-auto max-w-6xl bg-white p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">📈 TikTok Audit + Content Planner</h1>
          <p className="mt-1 text-sm text-muted-foreground">วิเคราะห์จากสกรีนช็อต + วางแผนคอนเทนต์ 30 วัน พร้อม Import/Export CSV และใส่รูป</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant={tab === "audit" ? "default" : "outline"} onClick={() => setTab("audit")}>
            <Icon name="bar" className="mr-2 h-4 w-4" /> Audit
          </Button>
          <Button variant={tab === "planner" ? "default" : "outline"} onClick={() => setTab("planner")}>
            <Icon name="search" className="mr-2 h-4 w-4" /> Planner
          </Button>
        </div>
      </div>

      {tab === "audit" ? (
        <AuditPanel
          audit={audit}
          setAudit={setAudit}
          auditShots={auditShots}
          setAuditShots={setAuditShots}
          ocrText={ocrText}
          setOcrText={setOcrText}
        />
      ) : (
        <PlannerPanel plan={plan} setPlan={setPlan} />
      )}
    </div>
  );
}

export default TikTokAuditPlanner;

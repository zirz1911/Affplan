"use client";
import React, { useMemo, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Check, Copy, Search, Filter } from "lucide-react";

// -----------------------------
// DATA (30 วัน ครบถ้วน + รองรับรูปภาพต่อการ์ด)
// -----------------------------
const RAW_PLAN = [
  { day: 1, type: "รีวิวของใช้หอ", topic: "ราวตากผ้าพับได้", script: "นี่คือ [ชื่อสินค้า] ที่ช่วยให้ชีวิตในหอของคุณง่ายขึ้นภายใน 10 วินาที", image: "" },
  { day: 2, type: "แชร์เทคนิค Affiliate", topic: "3 แอปตัดต่อคลิปเร็ว", script: "3 เทคนิคเริ่มทำ Affiliate ให้ได้ยอดขาย แม้ผู้ติดตามยังไม่ถึง 1,000", image: "" },
  { day: 3, type: "รีวิวของใช้ออฟฟิศ", topic: "หมอนรองเอว", script: "[ชื่อสินค้า] ตัวนี้ทำให้นั่งทำงานทั้งวันไม่เมื่อยหลัง", image: "" },
  { day: 4, type: "อัปเดตความคืบหน้า", topic: "วันที่ 4 ของการเริ่ม", script: "วันที่ [X] ของการเริ่มจาก 0 → วันนี้ผู้ติดตามเพิ่มอีก [ตัวเลข]!", image: "" },
  { day: 5, type: "รีวิวของใช้หอ", topic: "โคมไฟมินิมอล", script: "[ชื่อสินค้า] ช่วยประหยัดพื้นที่ในหอได้ครึ่งหนึ่ง!", image: "" },
  { day: 6, type: "เทคนิคการเลือกสินค้า", topic: "วิธีเลือกสินค้าขายดี", script: "วิธีเลือกสินค้าที่ขายได้เรื่อยๆ สำหรับ Affiliate มือใหม่", image: "" },
  { day: 7, type: "รีวิวของใช้ออฟฟิศ", topic: "ที่วางโน้ตบุ๊กปรับระดับ", script: "[ชื่อสินค้า] ทำให้โต๊ะทำงานน่าใช้งานขึ้นเยอะ", image: "" },
  { day: 8, type: "รีวิวของใช้หอ", topic: "หม้อไฟฟ้าพกพา", script: "นี่คือ [ชื่อสินค้า] ที่ช่วยให้ทำอาหารง่ายขึ้นในหอพัก", image: "" },
  { day: 9, type: "แชร์เทคนิค Affiliate", topic: "การใช้ Hashtag ให้ติด For You", script: "เทคนิคการใช้ Hashtag ให้ถูกกลุ่มเป้าหมาย", image: "" },
  { day: 10, type: "รีวิวของใช้ออฟฟิศ", topic: "พัดลม USB", script: "[ชื่อสินค้า] เล็กแต่ลมแรง ช่วยคลายร้อนตอนทำงาน", image: "" },
  { day: 11, type: "อัปเดตความคืบหน้า", topic: "วันที่ 11 ของการเริ่ม", script: "วันที่ [X] ของการเริ่มจาก 0 → วันนี้ผู้ติดตามเพิ่มอีก [ตัวเลข]!", image: "" },
  { day: 12, type: "รีวิวของใช้หอ", topic: "กล่องเก็บของอเนกประสงค์", script: "[ชื่อสินค้า] ทำให้ห้องเล็กๆ ดูเป็นระเบียบขึ้นมาก", image: "" },
  { day: 13, type: "เทคนิคการเลือกสินค้า", topic: "วิธีดูเทรนด์สินค้าบน Shopee", script: "วิธีดูว่าของชิ้นไหนกำลังขายดีบน Shopee", image: "" },
  { day: 14, type: "รีวิวของใช้ออฟฟิศ", topic: "ที่รองเมาส์เจล", script: "[ชื่อสินค้า] ช่วยลดอาการเจ็บข้อมือจากการใช้เมาส์นานๆ", image: "" },
  { day: 15, type: "รีวิวของใช้หอ", topic: "ตะแกรงล้างผักพับได้", script: "[ชื่อสินค้า] เล็กแต่ใช้งานได้สารพัดในห้องครัว", image: "" },
  { day: 16, type: "แชร์เทคนิค Affiliate", topic: "วิธีเขียน Caption ให้ขายได้", script: "เทคนิคเขียน Caption ให้กระตุ้นยอดคลิก", image: "" },
  { day: 17, type: "รีวิวของใช้ออฟฟิศ", topic: "ชั้นวางเอกสาร", script: "[ชื่อสินค้า] ทำให้โต๊ะทำงานโล่งขึ้นทันตา", image: "" },
  { day: 18, type: "อัปเดตความคืบหน้า", topic: "วันที่ 18 ของการเริ่ม", script: "วันที่ [X] ของการเริ่มจาก 0 → วันนี้ผู้ติดตามเพิ่มอีก [ตัวเลข]!", image: "" },
  { day: 19, type: "รีวิวของใช้หอ", topic: "เครื่องกรองน้ำเล็ก", script: "[ชื่อสินค้า] ช่วยให้ดื่มน้ำสะอาดได้ทุกวันในหอ", image: "" },
  { day: 20, type: "เทคนิคการเลือกสินค้า", topic: "สินค้าที่เหมาะกับช่วงสิ้นเดือน", script: "ไอเดียสินค้าที่ขายดีในช่วงสิ้นเดือน", image: "" },
  { day: 21, type: "รีวิวของใช้ออฟฟิศ", topic: "โคมไฟปรับระดับ", script: "[ชื่อสินค้า] ช่วยให้ทำงานกลางคืนสบายตา", image: "" },
  { day: 22, type: "รีวิวของใช้หอ", topic: "โต๊ะพับเล็ก", script: "[ชื่อสินค้า] เหมาะกับห้องเล็กๆ ใช้ทำงานหรือกินข้าวก็ได้", image: "" },
  { day: 23, type: "แชร์เทคนิค Affiliate", topic: "การเลือกเพลงประกอบคลิป", script: "เพลงแบบไหนทำให้คลิปติด FYP ง่ายขึ้น", image: "" },
  { day: 24, type: "รีวิวของใช้ออฟฟิศ", topic: "พัดลมตั้งโต๊ะมินิ", script: "[ชื่อสินค้า] เล็ก พกง่าย และประหยัดไฟ", image: "" },
  { day: 25, type: "อัปเดตความคืบหน้า", topic: "วันที่ 25 ของการเริ่ม", script: "วันที่ [X] ของการเริ่มจาก 0 → วันนี้ผู้ติดตามเพิ่มอีก [ตัวเลข]!", image: "" },
  { day: 26, type: "รีวิวของใช้หอ", topic: "ไมโครเวฟเล็ก", script: "[ชื่อสินค้า] ขนาดกำลังดี เหมาะกับห้องเล็ก", image: "" },
  { day: 27, type: "เทคนิคการเลือกสินค้า", topic: "สินค้าที่ขายดีหน้าฝน", script: "ไอเดียสินค้าที่เหมาะกับหน้าฝน", image: "" },
  { day: 28, type: "รีวิวของใช้ออฟฟิศ", topic: "เครื่องเพิ่มความชื้น", script: "[ชื่อสินค้า] ทำให้อากาศสดชื่นขึ้นในห้องทำงาน", image: "" },
  { day: 29, type: "รีวิวของใช้หอ", topic: "พรมปูพื้นเล็ก", script: "[ชื่อสินค้า] เพิ่มความนุ่มและความสวยให้ห้อง", image: "" },
  { day: 30, type: "แชร์เทคนิค Affiliate", topic: "การวิเคราะห์ยอดขาย", script: "วิธีดูว่าสินค้าไหนทำกำไรจริง", image: "" },
];

const TYPES = Array.from(new Set(RAW_PLAN.map((i) => i.type)));
const PLACEHOLDER =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'>` +
      `<rect width='100%' height='100%' fill='#f4f4f5'/>` +
      `<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#9ca3af' font-family='sans-serif' font-size='20'>เพิ่มรูปสินค้าที่นี่</text>` +
    `</svg>`
  );

// -----------------------------
// SIMPLE SELF-CHECKS ("test cases")
// -----------------------------
function runSelfChecks() {
  console.assert(Array.isArray(RAW_PLAN), "RAW_PLAN should be an array");
  console.assert(RAW_PLAN.length === 30, `RAW_PLAN should have 30 items (got ${RAW_PLAN.length})`);
  const days = RAW_PLAN.map((d) => d.day);
  console.assert(new Set(days).size === 30, "Each day should be unique (1..30)");
  console.assert(Math.min(...days) === 1 && Math.max(...days) === 30, "Days should span 1..30");
  console.assert(TYPES.length > 0, "TYPES should not be empty");
  // extra tests
  console.assert(PLACEHOLDER.startsWith("data:image/svg+xml"), "PLACEHOLDER should be a data URL");
  console.assert(RAW_PLAN.every((x) => typeof x.script === "string" && x.script.length > 0), "Each item should have a non-empty script");
}
runSelfChecks();

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="outline"
      size="icon"
      className="h-8 w-8"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        } catch (err) {
          console.error("Clipboard write failed:", err);
        }
      }}
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
    </Button>
  );
}

export default function AffiliateTiktokPlan() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<string | "ทั้งหมด">("ทั้งหมด");
  const [plan, setPlan] = useState<typeof RAW_PLAN>(RAW_PLAN);
  const [editing, setEditing] = useState<{ [key: number]: string }>({});
  const [imageEditing, setImageEditing] = useState<{ [key: number]: string }>({});

  // Hydrate from localStorage after mount (client only bro)
  useEffect(() => {
    try {
      const saved =
        typeof window !== "undefined"
          ? window.localStorage.getItem("affiliatePlan")
          : null;
      if (saved) setPlan(JSON.parse(saved));
    } catch {
      // ignore errors
    }
  }, []);

  // Persist to localStorage whenever plan changes (client only)
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem("affiliatePlan", JSON.stringify(plan));
      }
    } catch {
      // ignore errors
    }
  }, [plan]);

  const filtered = useMemo(() => {
    return plan.filter((i) => {
      const matchQ = `${i.day} ${i.type} ${i.topic} ${i.script}`.toLowerCase().includes(q.toLowerCase());
      const matchType = type === "ทั้งหมด" ? true : i.type === type;
      return matchQ && matchType;
    });
  }, [q, type, plan]);

  const updateScript = (day: number) => {
    setPlan((prev) => prev.map((p) => (p.day === day ? { ...p, script: editing[day] || p.script } : p)));
  };

  const updateImage = (day: number) => {
    setPlan((prev) => prev.map((p) => (p.day === day ? { ...p, image: imageEditing[day] || p.image } : p)));
  };

  const progress = Math.round((filtered.length / plan.length) * 100);

  useEffect(() => {
    console.log("AffiliateTiktokPlan mounted. Items:", plan.length);
  }, []);

  return (
    <div className="mx-auto max-w-6xl bg-white p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">📊 แผนคอนเทนต์ TikTok Affiliate – 30 วัน</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            โฟกัส: ชาวหอ + ชาวออฟฟิศ · แกนเนื้อหา 3 แบบ — รีวิวสินค้า · เทคนิค · อัปเดตความคืบหน้า
          </p>
        </div>
      </div>

      {/* Controls */}
      <Card className="rounded-2xl">
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
              <Search className="h-4 w-4 shrink-0" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ค้นหาวันที่ / ประเภท / หัวข้อ / สคริปต์"
                className="border-0 shadow-none focus-visible:ring-0"
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
              <Filter className="h-4 w-4 shrink-0" />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none"
              >
                <option value="ทั้งหมด">ทั้งหมด</option>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl border p-3 text-center text-xs text-muted-foreground">
                แสดงผล {filtered.length} / {plan.length}
              </div>
              <div className="rounded-2xl border p-3 text-center text-xs text-muted-foreground col-span-2">
                เสาหลัก: รีวิว · เทคนิค · อัปเดต
              </div>
            </div>
          </div>
          <div className="mt-4">
            <Progress value={progress} />
            <div className="mt-1 text-xs text-muted-foreground">ความคืบหน้าการกรอง: {progress}%</div>
          </div>
        </CardContent>
      </Card>

      {/* Grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <Card key={item.day} className="group rounded-2xl bg-white transition hover:shadow-md">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">
                  Day {item.day} · <span className="font-normal text-muted-foreground">{item.type}</span>
                </CardTitle>
                <Badge variant="secondary">{item.topic}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* รูปภาพสินค้า */}
              <div className="overflow-hidden rounded-xl border">
                <div className="aspect-[4/3] w-full bg-gray-50">
                  <img
                    src={(imageEditing[item.day] ?? item.image) || PLACEHOLDER}
                    alt={item.topic}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = PLACEHOLDER;
                    }}
                  />
                </div>
              </div>

              {/* อัปเดตรูปด้วย URL หรือไฟล์ */}
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="url"
                  placeholder="วางลิงก์รูปภาพ (URL)"
                  className="sm:col-span-2 rounded-lg border p-2 text-sm"
                  value={imageEditing[item.day] ?? item.image ?? ""}
                  onChange={(e) => setImageEditing({ ...imageEditing, [item.day]: e.target.value })}
                />
                <input
                  type="file"
                  accept="image/*"
                  className="rounded-lg border p-2 text-sm"
                  onChange={(e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        const dataUrl = String(reader.result || "");
                        setImageEditing({ ...imageEditing, [item.day]: dataUrl });
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <div className="sm:col-span-3 flex items-center justify-end gap-2">
                  <Button size="sm" variant="secondary" onClick={() => updateImage(item.day)}>บันทึกรูป</Button>
                </div>
              </div>

              {/* สคริปต์ */}
              <textarea
                className="w-full resize-none rounded-lg border p-2 text-sm"
                value={editing[item.day] ?? item.script}
                onChange={(e) => setEditing({ ...editing, [item.day]: e.target.value })}
              />
              <div className="flex items-center justify-between gap-2">
                <Button size="sm" onClick={() => updateScript(item.day)}>บันทึกสคริปต์</Button>
                <CopyButton text={editing[item.day] ?? item.script} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}


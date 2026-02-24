// src/app/page.tsx
// หน้าหลักของเว็บ — แสดง title + upload bar
// ถ้ากดตรวจสอบแล้วจะซ่อน title แล้วโชว์ ResultView แทน
"use client";

import { useState } from "react";
import FileUpload from "@/components/FileUpload";

export default function HomePage() {
  // เก็บว่าตอนนี้อยู่หน้าผลลัพธ์หรือยัง
  const [isResult, setIsResult] = useState(false);

  // พื้นหลังขึ้นอยู่กับว่าอยู่หน้า upload หรือหน้าผลลัพธ์
  return (
    <div className={isResult ? "" : "relative min-h-screen flex flex-col items-center justify-center px-6 bg-white dark:bg-slate-950 overflow-hidden"}>

      {/* วงกลม gradient ตกแต่ง background — ซ่อนตอนดูผลลัพธ์ */}
      {!isResult && (
        <>
          {/* บน-กลาง: ฟ้า/ม่วง */}
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-950 dark:to-purple-950 opacity-60 blur-3xl" />
          {/* ล่าง-ขวา: slate/ฟ้า */}
          <div className="pointer-events-none absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-gradient-to-tl from-slate-100 to-blue-50 dark:from-slate-900 dark:to-blue-950 opacity-50 blur-3xl" />
          {/* ล่าง-ซ้าย: ม่วง/ชมพู */}
          <div className="pointer-events-none absolute bottom-0 left-0 w-[350px] h-[350px] rounded-full bg-gradient-to-tr from-purple-100 to-pink-50 dark:from-purple-950 dark:to-pink-950 opacity-50 blur-3xl" />
        </>
      )}
      {/* content อยู่บน blob (z-10) เพื่อกันถูกบัง — ซ่อนตอนดูผลลัพธ์ */}
      <div className={isResult ? "" : "relative z-10 w-full max-w-3xl flex flex-col items-center gap-8"}>

        {/* Title — ซ่อนตอนดูผลลัพธ์ */}
        {!isResult && (
          <div className="text-center space-y-4">


            <h1 className="text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
              CS Credit Checker
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              อัปโหลด Transcript เพื่อตรวจสอบหน่วยกิตของคุณ
            </p>
          </div>
        )}

        {/* FileUpload — always mounted */}
        <div className={isResult ? "" : "w-full"}>
          <FileUpload onResult={setIsResult} />
        </div>

        {/* Hint chips */}
        {!isResult && (
          <div className="flex flex-wrap justify-center gap-2">
            {['รองรับ PDF เท่านั้น', 'ขนาดไม่เกิน 10 MB', 'สาขาวิทยาการคอมพิวเตอร์'].map((label) => (
              <span
                key={label}
                className="text-xs px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900"
              >
                {label}
              </span>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

// src/components/ResultDisplay.tsx
'use client';

import { useState } from 'react';
import { TranscriptResult, CategoryStats } from '@/lib/mockData';

interface ResultDisplayProps {
  result: TranscriptResult;
  onReset: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const GRADE_COLOR: Record<string, string> = {
  'A': 'text-slate-900 dark:text-white font-bold',
  'B+': 'text-slate-700 dark:text-slate-200 font-semibold',
  'B': 'text-slate-700 dark:text-slate-200 font-semibold',
  'C+': 'text-slate-500 dark:text-slate-400',
  'C': 'text-slate-500 dark:text-slate-400',
  'D+': 'text-slate-400 dark:text-slate-500',
  'D': 'text-slate-400 dark:text-slate-500',
  'W': 'text-red-500',
  'G': 'text-slate-600 dark:text-slate-300',
};

function getCategoryStyle(status: CategoryStats['status']) {
  if (status === 'complete') return {
    stroke: '#22c55e',
    badge: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 border border-green-300 dark:border-green-700',
    card: 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700',
    pctText: 'text-green-600 dark:text-green-400',
    track: '#bbf7d0',
    trackDark: '#14532d',
  };
  if (status === 'in-progress') return {
    stroke: '#3b82f6',
    badge: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800',
    card: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700',
    pctText: 'text-slate-700 dark:text-slate-200',
    track: '#e2e8f0',
    trackDark: '#334155',
  };
  return {
    stroke: '#cbd5e1',
    badge: 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700',
    card: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700',
    pctText: 'text-slate-400 dark:text-slate-500',
    track: '#e2e8f0',
    trackDark: '#334155',
  };
}

function statusText(status: CategoryStats['status']) {
  if (status === 'complete') return 'ครบถ้วน';
  if (status === 'in-progress') return 'กำลังดำเนินการ';
  return 'ยังไม่ดำเนินการ';
}

// ─── Circular Progress ────────────────────────────────────────────────────────

function CircularProgress({ pct, status }: { pct: number; status: CategoryStats['status'] }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(pct, 100) / 100) * circ;
  const { stroke, pctText } = getCategoryStyle(status);

  return (
    <div className="relative w-16 h-16 flex-shrink-0">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        {/* track */}
        <circle
          cx="32" cy="32" r={r}
          fill="none"
          stroke={status === 'complete' ? '#bbf7d0' : '#e2e8f0'}
          strokeWidth="5"
          className={status === 'complete' ? 'dark:stroke-green-900' : 'dark:stroke-slate-700'}
        />
        {/* progress arc */}
        <circle
          cx="32" cy="32" r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.7s ease' }}
        />
      </svg>
      {/* ตัวเลข % ตรงกลาง */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-xs font-black leading-none ${pctText}`}>
          {Math.round(Math.min(pct, 100))}%
        </span>
      </div>
    </div>
  );
}

// ─── Category Card ────────────────────────────────────────────────────────────

function CategoryCard({ cat }: { cat: CategoryStats }) {
  const pct = (cat.completed / cat.required) * 100;
  const { badge, card } = getCategoryStyle(cat.status);

  return (
    <div className={`rounded-2xl border p-5 flex flex-col gap-4 ${card}`}>
      {/* หัวการ์ด */}
      <div className="flex items-start justify-between gap-2">
        <span className="text-base font-bold text-slate-800 dark:text-slate-100 leading-tight">
          {cat.name}
        </span>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap flex-shrink-0 ${badge}`}>
          {statusText(cat.status)}
        </span>
      </div>

      {/* วงกลม + ตัวเลข credits */}
      <div className="flex items-center gap-4">
        <CircularProgress pct={pct} status={cat.status} />
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-black text-slate-900 dark:text-white leading-none">
              {cat.completed}
            </span>
            <span className="text-slate-400 dark:text-slate-500 text-sm">/ {cat.required}</span>
          </div>
          <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">หน่วยกิต</div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ResultDisplay({ result, onReset }: ResultDisplayProps) {
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});

  const toggle = (name: string) =>
    setOpenCategories((prev) => ({ ...prev, [name]: !prev[name] }));

  const getCourses = (cat: string) =>
    result.completedCourses.filter((c) => c.category === cat);

  return (
    <div className="space-y-5">

      {/* ── Total Progress ─────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 px-6 py-5 flex items-center justify-between">
        <div>
          <div className="text-xs font-bold tracking-widest text-blue-500 uppercase mb-1">
            ความคืบหน้าทั้งหมด
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-7xl font-black text-slate-900 dark:text-white leading-none">
              {result.totalCredits}
            </span>
            <span className="text-xl text-slate-400 dark:text-slate-500 font-light">หน่วยกิต</span>
          </div>
        </div>
        <div className="text-right flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
            <span>(Computer Science)</span>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wide">เกรดเฉลี่ย</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{result.gpa.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* ── 3 Category Cards ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-4">
        {result.categories.map((cat) => (
          <CategoryCard key={cat.name} cat={cat} />
        ))}
      </div>

      {/* ── Course Details Accordion ───────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h10" />
          </svg>
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">รายละเอียดรายวิชา</h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {result.categories.map((cat) => {
            const isOpen = openCategories[cat.name] ?? false;
            const courses = getCourses(cat.name);
            const pct = Math.min((cat.completed / cat.required) * 100, 100);
            const { stroke } = getCategoryStyle(cat.status);

            return (
              <div key={cat.name}>
                {/* หัว accordion */}
                <button
                  onClick={() => toggle(cat.name)}
                  className="w-full px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus:outline-none"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <svg
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-90' : ''}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                        {cat.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-28 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, backgroundColor: stroke }}
                        />
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums w-20 text-right">
                        {cat.completed}/{cat.required} cr
                      </span>
                    </div>
                  </div>
                </button>

                {/* เนื้อหา accordion */}
                {isOpen && (
                  <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                    {courses.length === 0 ? (
                      <p className="px-12 py-4 text-sm text-slate-400 italic">
                        ยังไม่มีรายวิชาที่เรียนสำเร็จในหมวดนี้
                      </p>
                    ) : (
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 dark:border-slate-800">
                            <th className="text-left px-12 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide">รหัสวิชา</th>
                            <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide">ชื่อวิชา</th>
                            <th className="text-center px-4 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide">หน่วยกิต</th>
                            <th className="text-center px-5 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wide">เกรด</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {courses.map((course, i) => (
                            <tr key={i} className="hover:bg-white dark:hover:bg-slate-800 transition-colors">
                              <td className="px-12 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">{course.code}</td>
                              <td className="px-4 py-3 text-slate-800 dark:text-slate-200">{course.name}</td>
                              <td className="px-4 py-3 text-center text-slate-500 dark:text-slate-400">{course.credits}</td>
                              <td className={`px-5 py-3 text-center ${GRADE_COLOR[course.grade] ?? 'text-slate-400'}`}>
                                {course.grade}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {/* ── วิชาที่ยังขาด ───────────────────────────────────────────────────── */}
      {result.missingRequirements && result.missingRequirements.length > 0 && (
        <section>
          <div className="rounded-2xl border border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 overflow-hidden">

            {/* หัว: ชื่อ + badge จำนวน item */}
            <div className="px-6 py-4 border-b border-red-100 dark:border-red-900 flex items-center justify-between">
              <h2 className="text-base font-bold text-red-600 dark:text-red-400">
                รายวิชาที่ยังขาด
              </h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400">
                {result.missingRequirements.reduce((acc, g) => acc + g.items.length, 0)} รายการ
              </span>
            </div>

            {/* เนื้อหา: แต่ละ group แบบ Accordion */}
            <div className="divide-y divide-red-100 dark:divide-red-900/50">
              {result.missingRequirements.map((group, gi) => {
                const isOpen = openCategories[`missing_${group.groupName}`] ?? false;

                return (
                  <div key={gi}>
                    {/* หัว accordion */}
                    <button
                      onClick={() => toggle(`missing_${group.groupName}`)}
                      className="w-full px-6 py-4 hover:bg-red-50/50 dark:hover:bg-red-900/20 transition-colors focus:outline-none flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <svg
                          className={`w-4 h-4 text-red-400 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-90' : ''}`}
                          fill="none" stroke="currentColor" viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        <span className="text-sm font-bold uppercase tracking-widest text-slate-700 dark:text-slate-300">
                          {group.groupName}
                        </span>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400">
                        ขาด {group.items.length} รายการ
                      </span>
                    </button>

                    {/* รายการวิชาที่ขาด */}
                    {isOpen && (
                      <div className="px-6 pb-5 pt-1 space-y-2.5 border-t border-red-50 dark:border-red-900/30 bg-red-50/30 dark:bg-red-950/20">
                        {group.items.map((item, ii) => (
                          <div key={ii} className="flex items-start gap-3 mt-3">
                            {/* จุดแดง */}
                            <span className="mt-1.5 w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                            <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>
        </section>
      )}
    </div>
  );
}

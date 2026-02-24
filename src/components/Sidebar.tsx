'use client';

// src/components/Sidebar.tsx
// แถบด้านซ้าย มีคู่มือใช้งานและข้อมูลติดต่อ เปิด/ปิดแบบ accordion
import { useState } from 'react';

// ─── Config ── ข้อมูลที่แสดงใน sidebar (แก้ตรงนี้ได้เลย) ─────────────────

// ขั้นตอนการใช้งานสำหรับคู่มือ
const STEPS = [
    { step: '1', label: 'เตรียมไฟล์', desc: 'ดาวน์โหลด Transcript PDF จาก REG PSU' },
    { step: '2', label: 'อัปโหลด', desc: 'ลากไฟล์มาวาง หรือคลิกเพื่อเลือก' },
    { step: '3', label: 'ตรวจสอบ', desc: 'กดปุ่มตรวจสอบเพื่อดูผล' },
    { step: '4', label: 'ดูผลลัพธ์', desc: 'ระบบแสดงหน่วยกิตและวิชาที่ยังขาด' },
];

// ข้อมูลติดต่อ (icon เลือกได้: location, email, phone)
const CONTACT = [
    { icon: 'location', text: 'ภาควิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ ม.อ. หาดใหญ่' },
    { icon: 'email', text: 'cs@psu.ac.th' },
    { icon: 'phone', text: '074-288-028' },
];

// ลิงก์เว็บที่เกี่ยวข้อง
const LINKS = [
    { label: 'เช็คผลการเรียน (SIS PSU)', url: 'https://sis.psu.ac.th/home' },
    { label: 'หลักสูตรวิทยาการคอมพิวเตอร์', url: 'https://www.sci.psu.ac.th/academic-programs/bachelors-degree/bachelor-of-science-computer-science/' },
];

// ─── Icons ── SVG ไอคอน mini แบ่งตามชื่อ ────────────────────────────────────

const Icon = ({ name }: { name: string }) => {
    const cls = 'w-3.5 h-3.5 flex-shrink-0 text-slate-400';
    if (name === 'book') return (
        <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
    );
    if (name === 'phone') return (
        <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
    );
    if (name === 'location') return (
        <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    );
    if (name === 'email') return (
        <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    );
    if (name === 'link') return (
        <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
    );
    return null;
};

// ─── Sections ── กำหนด accordion แต่ละอัน (id, label, icon, content) ─────────

const SECTIONS = [
    {
        id: 'links',
        label: 'เว็บที่เกี่ยวข้อง',
        icon: 'link',
        content: (
            <ul className="space-y-3 pt-2 text-xs">
                {LINKS.map(({ label, url }) => (
                    <li key={label}>
                        <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 group">
                            <Icon name="link" />
                            <span className="text-slate-600 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-relaxed">{label}</span>
                        </a>
                    </li>
                ))}
            </ul>
        ),
    },
    {
        id: 'guide',
        label: 'คู่มือการใช้เว็บ',
        icon: 'book',
        content: (
            <ol className="space-y-3 pt-2">
                {STEPS.map(({ step, label, desc }) => (
                    <li key={step} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                            {step}
                        </div>
                        <div>
                            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">{label}</div>
                            <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">{desc}</div>
                        </div>
                    </li>
                ))}
            </ol>
        ),
    },
    {
        id: 'contact',
        label: 'ติดต่อเรา',
        icon: 'phone',
        content: (
            <ul className="space-y-2 pt-2 text-xs text-slate-500 dark:text-slate-400">
                {CONTACT.map(({ icon, text }) => (
                    <li key={text} className="flex items-start gap-2">
                        <Icon name={icon} />
                        <span>{text}</span>
                    </li>
                ))}
            </ul>
        ),
    },
];

// ─── Component ─────────────────────────────────────────────────────────────────

export default function Sidebar() {
    const [open, setOpen] = useState<string | null>(null); // เก็บว่า accordion ไหนเปิดอยู่
    const toggle = (id: string) => setOpen((prev) => (prev === id ? null : id));

    return (
        <aside className="w-64 h-screen bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col fixed left-0 top-0 z-10">

            {/* App name */}
            <div className="px-5 py-5 border-b border-slate-200 dark:border-slate-800">
                <div className="text-sm font-semibold text-slate-900 dark:text-white"><a href="">CS Credit Checker</a></div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">สาขาวิทยาการคอมพิวเตอร์</div>
            </div>

            {/* Accordion */}
            <div className="flex-1 overflow-y-auto">
                {SECTIONS.map(({ id, label, icon, content }) => (
                    <div key={id} className="border-b border-slate-200 dark:border-slate-800">
                        <button
                            onClick={() => toggle(id)}
                            className="w-full flex items-center justify-between px-5 py-3.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            <span className="flex items-center gap-2">
                                <Icon name={icon} />
                                {label}
                            </span>
                            <svg
                                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${open === id ? 'rotate-180' : ''}`}
                                fill="none" stroke="currentColor" viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                        {open === id && <div className="px-5 pb-4">{content}</div>}
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-400 dark:text-slate-500">Prince of Songkla University</div>
                <div className="text-xs text-slate-300 dark:text-slate-600 mt-0.5">Faculty of Science</div>
            </div>

        </aside>
    );
}

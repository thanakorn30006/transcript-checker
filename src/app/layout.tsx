// src/app/layout.tsx
// layout หลักของทั้งเว็บ — ครอบทุกหน้า
// โครงสร้าง: Sidebar ซ้าย | content ขวา | ThemeToggle ลอยมุมบนขวา
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Sidebar';
import ThemeToggle from '@/components/ThemeToggle';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CS Credit Checker',
  description: 'ตรวจสอบหน่วยกิตวิชาเอกวิทยาการคอมพิวเตอร์',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body className={`${inter.className} bg-white dark:bg-slate-950`}>
        <div className="flex">
          {/* Sidebar ความกว้าง 64 (w-64) fixed ซ้ายมือ */}
          <Sidebar />
          {/* main content เลื่อนขวาด้วย ml-64 ให้พ้น sidebar */}
          <main className="flex-1 ml-64 min-h-screen bg-white dark:bg-slate-950">
            {children}
          </main>
        </div>
        {/* ปุ่ม toggle dark/light mode ลอยมุมบนขวา */}
        <ThemeToggle />
      </body>
    </html>
  );
}

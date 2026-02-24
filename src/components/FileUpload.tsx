// src/components/FileUpload.tsx
// คอมโพเนนต์หลักสำหรับอัปโหลดไฟล์ Transcript PDF
'use client';

import { useState, useRef } from 'react';
import ResultDisplay from '@/components/ResultDisplay';
import { mockResult } from '@/lib/mockData'; // TODO: เปลี่ยนเป็น API จริงตอน backend พร้อม

// ─── Types ────────────────────────────────────────────────────────────────────

interface FileUploadProps {
  onResult?: (show: boolean) => void; // callback บอก page.tsx ว่าตอนนี้อยู่หน้าผลลัพธ์มั้ย
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function FileUpload({ onResult }: FileUploadProps) {
  // state เก็บไฟล์ที่เลือก, URL preview, สถานะ drag, และว่าโชว์ผลลัพธ์มั้ย
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null); // ref สำหรับ input file ที่ซ่อนไว้

  // รับไฟล์เข้ามา ตรวจสอบว่าเป็น PDF ก่อน แล้วค่อย set state
  const acceptFile = (f: File) => {
    if (f.type !== 'application/pdf') {
      alert('กรุณาเลือกไฟล์ PDF เท่านั้น');
      return;
    }
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f)); // สร้าง URL ชั่วคราวสำหรับ preview
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) acceptFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) acceptFile(f);
  };

  // รีเซ็ตทุกอย่างกลับเป็นค่าเริ่มต้น และ revoke URL ที่สร้างไว้ด้วย (กัน memory leak)
  const handleCancel = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setShowResult(false);
    onResult?.(false);
  };

  // กดปุ่มตรวจสอบ → บอก page.tsx ให้ซ่อน title แล้วโชว์ผลลัพธ์
  const handleAnalyze = () => {
    setShowResult(true);
    onResult?.(true);
  };

  // ถ้ากดตรวจสอบแล้ว → แสดงหน้าผลลัพธ์
  if (showResult && file && previewUrl) {
    return <ResultView file={file} previewUrl={previewUrl} onReset={handleCancel} />;
  }

  // ยังไม่ได้กดตรวจสอบ → แสดงหน้าอัปโหลด
  return (
    <div className="w-full">
      {/* input จริงๆ ซ่อนไว้ ใช้ ref เปิดผ่านปุ่มหรือ div แทน */}
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      {!file ? (
        // ยังไม่มีไฟล์ → แสดง drop zone
        <DropZone
          isDragging={isDragging}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        />
      ) : (
        // มีไฟล์แล้ว → แสดง preview + ปุ่มตรวจสอบ
        <FilePreview
          file={file}
          previewUrl={previewUrl}
          onCancel={handleCancel}
          onAnalyze={handleAnalyze}
        />
      )}
    </div>
  );
}

// ─── DropZone ─────────────────────────────────────────────────────────────────
// กล่องลากวางไฟล์ / กดเพื่อเลือกไฟล์

function DropZone({ isDragging, onDragOver, onDragLeave, onDrop, onClick }: {
  isDragging: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onClick: () => void;
}) {
  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={onClick}
      className={`
        w-full flex items-center gap-5 px-7 py-6 rounded-2xl
        border-2 cursor-pointer transition-all duration-200
        ${isDragging
          ? 'border-slate-800 dark:border-white bg-slate-50 dark:bg-slate-800 scale-[1.01]'
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-50/50 dark:hover:bg-slate-800/50'
        }
      `}
    >
      {/* ไอคอน paperclip */}
      <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
        <svg className="w-6 h-6 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
        </svg>
      </div>

      {/* ข้อความบอกว่าทำอะไร */}
      <div className="flex-1">
        <div className="text-slate-700 dark:text-slate-200 font-semibold text-base">
          {isDragging ? 'วางไฟล์ที่นี่...' : 'แนบไฟล์ Transcript (PDF)'}
        </div>
        <div className="text-sm text-slate-400 dark:text-slate-500 mt-1">
          คลิกเพื่อเลือก หรือลากมาวาง
        </div>
      </div>

      {/* ปุ่มลูกศรขึ้น */}
      <div className="w-11 h-11 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center flex-shrink-0">
        <svg className="w-5 h-5 text-white dark:text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </div>
    </div>
  );
}

// ─── FilePreview ──────────────────────────────────────────────────────────────
// แสดงไฟล์ที่เลือก + preview PDF + ปุ่มตรวจสอบ

function FilePreview({ file, previewUrl, onCancel, onAnalyze }: {
  file: File;
  previewUrl: string | null;
  onCancel: () => void;
  onAnalyze: () => void;
}) {
  return (
    <div className="w-full rounded-2xl border-2 border-slate-800 dark:border-white bg-white dark:bg-slate-900 shadow-sm overflow-hidden">

      {/* แถวข้อมูลไฟล์ + ปุ่มลบ */}
      <div className="flex items-center gap-4 px-5 py-4">
        <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-white dark:text-slate-900" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{file.name}</div>
          <div className="text-xs text-slate-400 dark:text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB · PDF</div>
        </div>
        {/* ปุ่ม X สำหรับยกเลิกการเลือกไฟล์ */}
        <button
          onClick={onCancel}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* iframe preview PDF ความสูง 55% ของหน้าจอ */}
      {previewUrl && (
        <div className="border-t border-slate-100 dark:border-slate-700" style={{ height: '55vh' }}>
          <iframe
            src={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=1`}
            className="w-full h-full"
            title="PDF Preview"
          />
        </div>
      )}

      {/* แถวด้านล่าง มีปุ่มตรวจสอบ */}
      <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 flex justify-end">
        <button
          onClick={onAnalyze}
          className="flex items-center gap-2 px-5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium rounded-xl hover:bg-slate-700 dark:hover:bg-slate-100 transition-colors"
        >
          ตรวจสอบ
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// ─── ResultView ───────────────────────────────────────────────────────────────
// หน้าผลลัพธ์ แสดง PDF preview ซ้าย + ผลการตรวจสอบขวา

function ResultView({ file, previewUrl, onReset }: {
  file: File;
  previewUrl: string;
  onReset: () => void;
}) {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <div className="max-w-5xl mx-auto px-6 pt-12 pb-10">
        {/* layout 2 คอลัมน์: PDF ซ้าย | ผลลัพธ์ขวา */}
        <div className="grid grid-cols-1 lg:grid-cols-[360px,1fr] gap-8">

          {/* ซ้าย: PDF preview + ปุ่มอัปโหลดใหม่ */}
          <div className="space-y-3">
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
              {/* แถบชื่อไฟล์ */}
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
                <svg className="w-4 h-4 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">{file.name}</span>
              </div>
              {/* PDF iframe สูง 420px */}
              <div style={{ height: '420px' }}>
                <iframe
                  src={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=1`}
                  className="w-full h-full"
                  title="PDF Preview"
                />
              </div>
            </div>
            <button
              onClick={onReset}
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              อัปโหลดไฟล์ใหม่
            </button>
          </div>

          {/* ขวา: ผลการตรวจสอบ */}
          <ResultDisplay result={mockResult} onReset={onReset} />

        </div>
      </div>
    </div>
  );
}

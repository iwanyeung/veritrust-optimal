'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { classifyDocument, ClassificationResult } from '@/lib/ai/documentClassifier';

interface DragDropUploadProps {
  onUpload: (files: Array<{ file: File; classification: ClassificationResult }>) => void;
  multiple?: boolean;
  acceptedTypes?: string[];
  maxSize?: number; // bytes
}

export function DragDropUpload({
  onUpload,
  multiple = true,
  acceptedTypes = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
  maxSize = 10 * 1024 * 1024, // 10MB
}: DragDropUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      handleFiles(Array.from(files));
    }
  };

  const handleFiles = async (files: File[]) => {
    const validFiles: File[] = [];
    const errors: string[] = [];

    // 验证文件
    files.forEach((file) => {
      // 检查文件类型
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!acceptedTypes.includes(fileExtension)) {
        errors.push(`${file.name}: Invalid file type. Accepted: ${acceptedTypes.join(', ')}`);
        return;
      }

      // 检查文件大小
      if (file.size > maxSize) {
        errors.push(`${file.name}: File size exceeds ${(maxSize / 1024 / 1024).toFixed(0)}MB`);
        return;
      }

      validFiles.push(file);
    });

    // 显示错误
    if (errors.length > 0) {
      alert(errors.join('\n'));
    }

    if (validFiles.length === 0) return;

    // 模拟上传进度
    const progress: Record<string, number> = {};
    validFiles.forEach((file) => {
      progress[file.name] = 0;
    });
    setUploadProgress(progress);

    // 模拟上传过程并分类
    const uploadPromises = validFiles.map(async (file) => {
      // 模拟上传进度
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 50));
        setUploadProgress((prev) => ({ ...prev, [file.name]: i }));
      }

      // AI分类
      const classification = classifyDocument(
        file.name,
        file.type,
        file.size
      );

      return { file, classification };
    });

    const results = await Promise.all(uploadPromises);
    setUploadProgress({});
    onUpload(results);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="mb-6">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`
          rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors
          ${
            isDragging
              ? 'border-primary bg-primary/10'
              : 'border-[#334155] bg-[#1E293B]/50 hover:border-primary hover:bg-primary/5'
          }
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="hidden"
        />
        <div className="flex flex-col items-center justify-center">
          <span className="material-symbols-outlined text-5xl text-primary mb-2">
            cloud_upload
          </span>
          <p className="mt-2 font-semibold text-white">Drag & Drop Upload Zone</p>
          <p className="mt-1 text-sm text-[#94A3B8]">
            or{' '}
            <button className="font-medium text-primary underline" onClick={(e) => e.stopPropagation()}>
              browse your files
            </button>{' '}
            to upload
          </p>
          {Object.keys(uploadProgress).length > 0 && (
            <div className="mt-4 w-full max-w-md space-y-2">
              {Object.entries(uploadProgress).map(([fileName, progress]) => (
                <div key={fileName} className="text-left">
                  <div className="flex justify-between text-xs text-text-secondary mb-1">
                    <span className="truncate">{fileName}</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-[#334155] rounded-full h-1.5">
                    <div
                      className="bg-primary h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


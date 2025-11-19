import { useState } from 'react';
import type { Route } from './+types/upload';
import { uploadFile } from '~/lib/api';

export function meta({}: Route.MetaArgs) {
  return [
    { title: '上传文档 - EasyRAG' },
    { name: 'description', content: 'Upload documents to knowledge base' },
  ];
}

export default function Upload() {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    success: boolean;
    message: string;
    file_path?: string;
    file_size_mb?: number;
  } | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await handleUpload(files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await handleUpload(files[0]);
    }
  };

  const handleUpload = async (file: File) => {
    // 验证文件大小（20MB = 20 * 1024 * 1024 bytes）
    const maxSize = 20 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadResult({
        success: false,
        message: `文件过大: ${(file.size / 1024 / 1024).toFixed(2)}MB. 最大允许 20MB`,
      });
      return;
    }

    // 验证文件类型
    const allowedExtensions = ['.pdf', '.docx', '.xlsx', '.pptx', '.txt', '.md'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedExtensions.includes(fileExtension)) {
      setUploadResult({
        success: false,
        message: `不支持的文件类型: ${fileExtension}. 支持的类型: ${allowedExtensions.join(', ')}`,
      });
      return;
    }

    setIsUploading(true);
    setUploadResult(null);

    try {
      const result = await uploadFile(file);
      setUploadResult(result);
    } catch (error) {
      setUploadResult({
        success: false,
        message: error instanceof Error ? error.message : '上传失败',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-semibold">上传文档到知识库</h1>
          <a
            href="/chat"
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors"
          >
            返回对话
          </a>
        </div>
      </header>

      {/* Content */}
      <div className="px-6 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Upload Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              border-2 border-dashed rounded-2xl p-12 text-center transition-colors
              ${
                isDragging
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-gray-600 bg-gray-800'
              }
            `}
          >
            <div className="text-6xl mb-4">📁</div>
            <h2 className="text-xl font-semibold mb-2">
              {isDragging ? '松开上传文件' : '拖拽文件到这里上传'}
            </h2>
            <p className="text-gray-400 mb-6">
              支持 PDF、Word、Excel、PowerPoint、文本、Markdown 格式
            </p>

            <label className="inline-block">
              <input
                type="file"
                accept=".pdf,.docx,.xlsx,.pptx,.txt,.md"
                onChange={handleFileSelect}
                disabled={isUploading}
                className="hidden"
              />
              <span className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg font-medium cursor-pointer inline-block transition-colors">
                {isUploading ? '上传中...' : '选择文件'}
              </span>
            </label>
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="mt-8 bg-gray-800 rounded-xl p-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-gray-300">正在处理文件...</span>
              </div>
              <div className="mt-4 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 animate-pulse w-full"></div>
              </div>
            </div>
          )}

          {/* Upload Result */}
          {uploadResult && (
            <div
              className={`
                mt-8 rounded-xl p-6
                ${
                  uploadResult.success
                    ? 'bg-green-900/30 border border-green-700/50'
                    : 'bg-red-900/30 border border-red-700/50'
                }
              `}
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">
                  {uploadResult.success ? '✅' : '❌'}
                </div>
                <div className="flex-1">
                  <h3
                    className={`font-semibold mb-2 ${
                      uploadResult.success ? 'text-green-300' : 'text-red-300'
                    }`}
                  >
                    {uploadResult.success ? '上传成功！' : '上传失败'}
                  </h3>
                  <p className="text-gray-300 text-sm mb-3">
                    {uploadResult.message}
                  </p>
                  {uploadResult.file_path && (
                    <p className="text-xs text-gray-400 mb-1">
                      文件路径: {uploadResult.file_path}
                    </p>
                  )}
                  {uploadResult.file_size_mb && (
                    <p className="text-xs text-gray-400">
                      文件大小: {uploadResult.file_size_mb.toFixed(2)} MB
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="mt-12 bg-gray-800 rounded-xl p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <span>ℹ️</span>
              <span>使用说明</span>
            </h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>支持的文件格式：PDF (.pdf)、Word (.docx)、Excel (.xlsx)、PowerPoint (.pptx)、文本 (.txt)、Markdown (.md)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>上传后文件会自动解析并添加到知识库</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>在对话中可以询问关于上传文档的问题</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>单个文件大小限制：最大 20MB</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

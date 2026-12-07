'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DocumentViewer } from '@/components/ui/DocumentViewer';

interface MaterialViewerClientProps {
  title: string;
  fileUrl: string;
  materialId: string;
  archivePath: string;
  metadata: {
    subject?: string;
    semester?: string;
    university?: string;
    year?: string;
    category?: string;
  };
}

export function MaterialViewerClient({
  title,
  fileUrl,
  materialId,
  archivePath,
  metadata,
}: MaterialViewerClientProps) {
  const [isOpen, setIsOpen] = useState(true);
  const router = useRouter();

  const handleClose = () => {
    setIsOpen(false);
    router.push(archivePath);
  };

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center rounded-lg bg-[#0B1020] px-4 py-2 text-sm font-medium text-white hover:bg-[#1F2433] transition-colors"
        >
          Open Document Viewer
        </button>
        <a
          href={'/api/preview?url=' + encodeURIComponent(fileUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
        >
          Open Original PDF
        </a>
      </div>

      <DocumentViewer
        isOpen={isOpen}
        onClose={handleClose}
        title={title}
        fileUrl={fileUrl}
        materialId={materialId}
        metadata={metadata}
      />
    </>
  );
}

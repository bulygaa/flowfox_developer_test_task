'use client';

import { useState } from 'react';
import Image from 'next/image';

interface Headline {
  id: string;
  text: string;
}

interface ImageItem {
  id: string;
  imageUrl: string;
  prompt: string;
}

interface Creative {
  id: string;
  headlineId: string;
  imageId: string;
  headline: Headline;
  image: ImageItem;
}

interface CreativesGalleryProps {
  creatives: Creative[];
  onDelete: (creativeId: string) => Promise<void>;
}

export default function CreativesGallery({ creatives, onDelete }: CreativesGalleryProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (creativeId: string) => {
    if (!confirm('Are you sure you want to delete this creative pair?')) {
      return;
    }

    setDeletingId(creativeId);
    try {
      await onDelete(creativeId);
    } catch (error) {
      console.error('Failed to delete creative:', error)
      alert('Failed to delete creative. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  if (creatives.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No creatives yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Pair headlines with images to create your first creative.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {creatives.map((creative) => (
        <div
          key={creative.id}
          className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="relative aspect-video bg-gray-100">
            <Image
              src={creative.image.imageUrl}
              alt={creative.image.prompt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="p-4">
            <p className="text-sm text-gray-900 mb-3">{creative.headline.text}</p>
            <button
              onClick={() => handleDelete(creative.id)}
              disabled={deletingId === creative.id}
              className="w-full bg-red-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {deletingId === creative.id ? 'Deleting...' : 'Delete Creative'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}


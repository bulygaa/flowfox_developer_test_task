'use client';

import { useState, useEffect } from 'react';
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
}

interface PairingInterfaceProps {
  campaignId: string;
  headlines: Headline[];
  images: ImageItem[];
  creatives: Creative[];
  generatingImagesCount?: number;
  onPair: (headlineId: string, imageId: string) => Promise<void>;
}

export default function PairingInterface({
  campaignId,
  headlines,
  images,
  creatives,
  generatingImagesCount = 0,
  onPair,
}: PairingInterfaceProps) {
  const [selectedHeadline, setSelectedHeadline] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isPairing, setIsPairing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate placeholder count - show all requested if generating
  const placeholderCount = generatingImagesCount > 0 ? Math.max(0, generatingImagesCount - images.length) : 0;
  
  // Debug log - only log when generating
  useEffect(() => {
    if (generatingImagesCount > 0) {
      console.log('PairingInterface - Generating:', { 
        generatingImagesCount, 
        imagesLength: images.length, 
        placeholderCount 
      });
    }
  }, [generatingImagesCount, images.length, placeholderCount]);

  // Get paired IDs (ensure creatives is always an array)
  const safeCreatives = creatives || [];
  const pairedHeadlineIds = new Set(safeCreatives.map(c => c.headlineId));
  const pairedImageIds = new Set(safeCreatives.map(c => c.imageId));

  const handlePair = async () => {
    if (!selectedHeadline || !selectedImage) {
      setError('Please select both a headline and an image');
      return;
    }

    setIsPairing(true);
    setError(null);

    try {
      await onPair(selectedHeadline, selectedImage);
      setSelectedHeadline(null);
      setSelectedImage(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create pair');
    } finally {
      setIsPairing(false);
    }
  };

  const isAlreadyPaired = (headlineId: string, imageId: string) => {
    return safeCreatives.some(
      c => c.headlineId === headlineId && c.imageId === imageId
    );
  };

  if (headlines.length === 0 && images.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Generate headlines and images to start pairing.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Headlines Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Headlines</h3>
          {headlines.length === 0 ? (
            <p className="text-sm text-gray-500">No headlines generated yet.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {headlines.map((headline) => {
                const isSelected = selectedHeadline === headline.id;
                const isPaired = pairedHeadlineIds.has(headline.id);
                
                return (
                  <div
                    key={headline.id}
                    onClick={() => {
                      setSelectedHeadline(headline.id);
                      setError(null);
                    }}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${isPaired ? 'opacity-75' : ''}`}
                  >
                    <p className="text-sm text-gray-900">{headline.text}</p>
                    {isPaired && (
                      <span className="text-xs text-gray-500 mt-1 block">Paired</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Images Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Images</h3>
          {images.length === 0 && generatingImagesCount === 0 && placeholderCount === 0 ? (
            <p className="text-sm text-gray-500">No images generated yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
              {/* Display existing images */}
              {images.map((image, index) => {
                const isSelected = selectedImage === image.id;
                const isPaired = pairedImageIds.has(image.id);
                const alreadyPaired = selectedHeadline
                  ? isAlreadyPaired(selectedHeadline, image.id)
                  : false;

                const handleImageClick = () => {
                  if (alreadyPaired) {
                    setError('This image is already paired with the selected headline');
                    return;
                  }
                  setSelectedImage(image.id);
                  setError(null);
                };

                return (
                  <div
                    key={image.id}
                    onClick={handleImageClick}
                    className={`relative aspect-video border rounded-lg overflow-hidden cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-500 ring-2 ring-blue-200'
                        : alreadyPaired
                        ? 'border-gray-300 opacity-50 cursor-not-allowed'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${isPaired ? 'opacity-75' : ''}`}
                  >
                    <Image
                      src={image.imageUrl}
                      alt={image.prompt}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover"
                      unoptimized
                    />
                    {alreadyPaired && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                        <span className="text-white text-xs">Already Paired</span>
                      </div>
                    )}
                  </div>
                );
              })}
              
              {/* Display placeholder skeletons for images being generated */}
              {placeholderCount > 0 && Array.from({ length: placeholderCount }).map((_, index) => (
                <div
                  key={`placeholder-${index}`}
                  className="relative aspect-video border-2 border-dashed border-purple-300 rounded-lg overflow-hidden bg-gradient-to-br from-purple-50 to-gray-100"
                >
                  {/* Animated shimmer effect */}
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_2s_infinite]" />
                  
                  {/* Loading spinner in center */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center z-10">
                      <div className="relative">
                        <svg
                          className="mx-auto h-12 w-12 text-purple-500 animate-spin"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          />
                        </svg>
                      </div>
                      <p className="mt-3 text-xs font-medium text-purple-600">Generating image...</p>
                      <p className="mt-1 text-xs text-gray-400">{index + 1} of {placeholderCount}</p>
                    </div>
                  </div>
                  
                  {/* Pulsing background pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjx3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pair Button */}
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={handlePair}
          disabled={
            !selectedHeadline || 
            !selectedImage || 
            isPairing ||
            (selectedHeadline !== null && selectedImage !== null && isAlreadyPaired(selectedHeadline, selectedImage))
          }
          className="bg-green-600 text-white py-2 px-6 rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPairing ? 'Pairing...' : 'Create Creative Pair'}
        </button>
        {(!selectedHeadline || !selectedImage) && (
          <p className="text-xs text-gray-500">
            {!selectedHeadline && !selectedImage
              ? 'Select a headline and an image to create a pair'
              : !selectedHeadline
              ? 'Select a headline'
              : 'Select an image'}
          </p>
        )}
        {selectedHeadline && selectedImage && isAlreadyPaired(selectedHeadline, selectedImage) && (
          <p className="text-xs text-orange-600">
            This headline and image are already paired
          </p>
        )}
      </div>

    </div>
  );
}


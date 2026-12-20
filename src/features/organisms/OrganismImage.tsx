import React, { useEffect, useState } from 'react';
import { ExternalLink, Eye, EyeOff, Image as ImageIcon, Maximize2, X } from 'lucide-react';
import {
  fetchOrganismImage,
  type OrganismImageResult,
} from '../../services/imageService';
import type { EvolutionaryNodeData } from '../../types/organism.types';

interface OrganismImageProps {
  organism: EvolutionaryNodeData;
}

export const OrganismImage: React.FC<OrganismImageProps> = ({ organism }) => {
  const [showImage, setShowImage] = useState(true);
  const [fetched, setFetched] = useState<{
    organismId: string;
    data: OrganismImageResult | null;
  } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const loading = showImage && fetched?.organismId !== organism.id;
  const imageData = fetched?.organismId === organism.id ? fetched.data : null;

  useEffect(() => {
    if (!showImage) return;
    const controller = new AbortController();

    fetchOrganismImage(organism, controller.signal).then((res) => {
      if (!controller.signal.aborted) {
        setFetched({ organismId: organism.id, data: res });
      }
    });

    return () => controller.abort();
  }, [organism, showImage]);

  const commonsSearchUrl = `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(
    organism.scientificName
  )}`;

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          <ImageIcon className="h-3.5 w-3.5" />
          Reference Image
        </h3>
        <button
          type="button"
          onClick={() => setShowImage((v) => !v)}
          className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          {showImage ? (
            <>
              <EyeOff className="h-3 w-3" />
              Hide
            </>
          ) : (
            <>
              <Eye className="h-3 w-3" />
              Show Image
            </>
          )}
        </button>
      </div>

      {showImage && (
        <>
          {loading ? (
            <div className="h-44 w-full animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/80" />
          ) : imageData ? (
            <div className="group overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="relative bg-slate-100 dark:bg-slate-950/60">
                <img
                  src={imageData.thumbnailUrl}
                  alt={organism.scientificName}
                  onClick={() => setLightboxOpen(true)}
                  className="h-44 w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between border-t border-slate-200/80 bg-slate-50/90 px-3 py-1.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-400">
                <span className="truncate">{imageData.sourceLabel}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    title="View full image"
                    className="rounded-md p-1 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <Maximize2 className="h-3 w-3" />
                  </button>
                  <a
                    href={imageData.pageUrl}
                    target="_blank"
                    rel="noreferrer"
                    title="Open Wikipedia article"
                    className="rounded-md p-1 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-200 px-3 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span>No preview image available</span>
              <a
                href={commonsSearchUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-sky-600 hover:underline dark:text-sky-400"
              >
                Search Commons <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && imageData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
              <div className="min-w-0">
                <div
                  className={`truncate text-sm font-semibold text-white ${
                    organism.nodeType === 'species' ? 'italic' : ''
                  }`}
                >
                  {organism.scientificName}
                </div>
                {organism.commonName && (
                  <div className="text-xs text-slate-400">
                    {organism.commonName}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex max-h-[75vh] items-center justify-center bg-black/50 p-2">
              <img
                src={imageData.originalUrl}
                alt={organism.scientificName}
                className="max-h-[70vh] w-auto rounded-lg object-contain"
              />
            </div>
            <div className="flex items-center justify-between border-t border-slate-800 px-4 py-2 text-xs text-slate-400">
              <span>Source: {imageData.sourceLabel}</span>
              <a
                href={imageData.pageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-sky-400 hover:underline"
              >
                Open source page <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

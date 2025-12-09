'use client';

import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function OutreachPage() {
  const searchParams = useSearchParams();
  const [metadata, setMetadata] = useState<any>(null);
  const [showOrange, setShowOrange] = useState(false);

  useEffect(() => {
    const dataParam = searchParams.get('data');
    if (dataParam) {
      try {
        const parsed = JSON.parse(decodeURIComponent(dataParam));
        setMetadata(parsed);
      } catch (error) {
        console.error('Failed to parse metadata:', error);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowOrange(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen w-full bg-white relative">
      <Image
        src="/granolaaa2.png"
        alt="Granola"
        width={1920}
        height={4800}
        className="w-full h-auto"
        priority
      />

      {/* Absolutely positioned orange div */}
      {showOrange && (
        <div
          style={{
            position: 'absolute',
            top: '406px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '900px',
            height: '506px',
            backgroundColor: 'orange',
          }}
          className="p-8 overflow-auto"
        >
          {metadata ? (
            <div className="text-white">
              <h1 className="text-3xl font-bold mb-4">{metadata.title}</h1>
              {metadata.outreachGoal && (
                <div className="mb-4">
                  <h2 className="text-xl font-semibold mb-2">Outreach Goal</h2>
                  <p className="text-base">{metadata.outreachGoal}</p>
                </div>
              )}
              {metadata.metadata && (
                <div className="space-y-2">
                  {metadata.metadata.description && (
                    <p className="text-sm">{metadata.metadata.description}</p>
                  )}
                  {metadata.metadata.url && (
                    <p className="text-sm">URL: {metadata.metadata.url}</p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="text-white">
              <p>No metadata available</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

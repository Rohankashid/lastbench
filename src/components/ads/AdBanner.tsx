'use client';

import React, { useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdBannerProps {
  dataAdSlot?: string;
  dataAdFormat?: string;
  dataFullWidthResponsive?: boolean;
  className?: string;
}

export function AdBanner({
  dataAdSlot = '',
  dataAdFormat = 'auto',
  dataFullWidthResponsive = true,
  className = '',
}: AdBannerProps) {
  const { userData, loading } = useAuth();
  const hasPushedRef = useRef(false);

  useEffect(() => {
    if (loading || userData?.adFree || hasPushedRef.current) return;
    try {
      if (typeof window !== 'undefined') {
        hasPushedRef.current = true;
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
      }
    } catch (err) {
      hasPushedRef.current = false;
      console.error('AdSense ad push error:', err);
    }
  }, [loading, userData?.adFree]);

  if (loading || userData?.adFree) {
    return null;
  }

  return (
    <div className={`overflow-hidden my-6 text-center ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-5720306425929294"
        data-ad-slot={dataAdSlot || undefined}
        data-ad-format={dataAdFormat}
        data-full-width-responsive={dataFullWidthResponsive.toString()}
      />
    </div>
  );
}

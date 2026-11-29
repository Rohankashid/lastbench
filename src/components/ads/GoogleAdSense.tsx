'use client';

import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

type AdsByGoogleQueue = Array<Record<string, unknown>> & {
  pauseAdRequests?: number;
};

export function GoogleAdSenseController() {
  const { userData, loading } = useAuth();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const win = window as unknown as { adsbygoogle?: AdsByGoogleQueue };

    if (userData?.adFree) {
      try {
        localStorage.setItem('lb_ad_free', '1');
      } catch {}
      try {
        win.adsbygoogle = win.adsbygoogle || [];
        win.adsbygoogle.pauseAdRequests = 1;
      } catch (e) {
        console.error('Failed to pause AdSense:', e);
      }
      return;
    }

    if (loading) return;

    try {
      localStorage.removeItem('lb_ad_free');
    } catch {}
    try {
      if (win.adsbygoogle?.pauseAdRequests === 1) {
        win.adsbygoogle.pauseAdRequests = 0;
      }
    } catch (e) {
      console.error('Failed to resume AdSense:', e);
    }
  }, [loading, userData?.adFree]);

  return null;
}

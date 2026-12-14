"use client";

import Script from "next/script";

/** Meta (Facebook/Instagram) Pixel — chỉ chạy khi có NEXT_PUBLIC_FB_PIXEL_ID */
export function MetaPixel() {
  const pixelId = process.env.NEXT_PUBLIC_FB_PIXEL_ID;
  if (!pixelId) return null;

  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${pixelId}');
fbq('track', 'PageView');`}
    </Script>
  );
}

type Fbq = (...args: unknown[]) => void;

/** Gửi sự kiện Pixel từ trình duyệt; eventID trùng với CAPI để Meta bỏ trùng */
export function trackPixel(event: string, params: Record<string, unknown> = {}, eventId?: string) {
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (!fbq) return;
  if (eventId) fbq("track", event, params, { eventID: eventId });
  else fbq("track", event, params);
}

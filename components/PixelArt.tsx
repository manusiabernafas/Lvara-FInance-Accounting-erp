import React from 'react';

export function PixelVaultMascot({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`pixel-art ${className}`}
      shapeRendering="crispEdges"
      aria-label="Maskot Brankas Koin Piksel"
    >
      {/* Floating Gold Coin */}
      <rect x="9" y="1" width="6" height="1" fill="#0B1120" />
      <rect x="8" y="2" width="1" height="4" fill="#0B1120" />
      <rect x="15" y="2" width="1" height="4" fill="#0B1120" />
      <rect x="9" y="2" width="6" height="4" fill="#F59E0B" />
      <rect x="11" y="3" width="2" height="2" fill="#FEF3C7" />
      <rect x="9" y="6" width="6" height="1" fill="#0B1120" />

      {/* Vault Body Outline */}
      <rect x="3" y="7" width="18" height="1" fill="#0B1120" />
      <rect x="2" y="8" width="1" height="13" fill="#0B1120" />
      <rect x="21" y="8" width="1" height="13" fill="#0B1120" />
      <rect x="3" y="21" width="18" height="1" fill="#0B1120" />
      {/* Vault Feet */}
      <rect x="4" y="22" width="3" height="2" fill="#0B1120" />
      <rect x="17" y="22" width="3" height="2" fill="#0B1120" />

      {/* Sapphire Shell */}
      <rect x="3" y="8" width="18" height="13" fill="#1D4ED8" />
      <rect x="4" y="9" width="16" height="11" fill="#EFF6FF" />
      <rect x="5" y="10" width="14" height="9" fill="#38BDF8" />

      {/* Cute Pixel Eyes & Smile */}
      <rect x="7" y="12" width="2" height="3" fill="#0B1120" />
      <rect x="7" y="12" width="1" height="1" fill="#FFFFFF" />
      <rect x="15" y="12" width="2" height="3" fill="#0B1120" />
      <rect x="15" y="12" width="1" height="1" fill="#FFFFFF" />

      {/* Dial / Lock */}
      <rect x="10" y="14" width="4" height="4" fill="#0B1120" />
      <rect x="11" y="15" width="2" height="2" fill="#F59E0B" />
      <rect x="9" y="17" width="1" height="1" fill="#0B1120" />
      <rect x="14" y="17" width="1" height="1" fill="#0B1120" />
    </svg>
  );
}

export function PixelCloud({ className = 'w-20 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 10" className={`pixel-art ${className}`} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="6" y="1" width="6" height="1" fill="#0B1120" />
      <rect x="4" y="2" width="2" height="1" fill="#0B1120" />
      <rect x="12" y="2" width="3" height="1" fill="#0B1120" />
      <rect x="2" y="3" width="2" height="1" fill="#0B1120" />
      <rect x="15" y="3" width="2" height="1" fill="#0B1120" />
      <rect x="1" y="4" width="1" height="3" fill="#0B1120" />
      <rect x="17" y="4" width="1" height="3" fill="#0B1120" />
      <rect x="2" y="7" width="15" height="1" fill="#0B1120" />
      <rect x="6" y="2" width="6" height="5" fill="#EFF6FF" />
      <rect x="4" y="3" width="11" height="4" fill="#EFF6FF" />
      <rect x="2" y="4" width="15" height="3" fill="#38BDF8" fillOpacity="0.35" />
    </svg>
  );
}

export function PixelFeatureIcon({ type }: { type: 'ledger' | 'analytics' | 'kop' }) {
  if (type === 'ledger') {
    return (
      <svg viewBox="0 0 20 20" className="pixel-art w-10 h-10 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="2" y="1" width="16" height="18" fill="#0B1120" />
        <rect x="3" y="2" width="14" height="16" fill="#FFFFFF" />
        <rect x="3" y="2" width="14" height="4" fill="#1D4ED8" />
        <rect x="5" y="3" width="6" height="2" fill="#38BDF8" />
        <rect x="5" y="8" width="4" height="2" fill="#0B1120" />
        <rect x="11" y="8" width="4" height="2" fill="#10B981" />
        <rect x="5" y="11" width="5" height="2" fill="#475569" />
        <rect x="11" y="11" width="4" height="2" fill="#1D4ED8" />
        <rect x="5" y="14" width="4" height="2" fill="#475569" />
        <rect x="11" y="14" width="4" height="2" fill="#10B981" />
      </svg>
    );
  }
  if (type === 'analytics') {
    return (
      <svg viewBox="0 0 20 20" className="pixel-art w-10 h-10 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="1" y="2" width="18" height="16" fill="#0B1120" />
        <rect x="2" y="3" width="16" height="14" fill="#FFFFFF" />
        <rect x="4" y="11" width="3" height="4" fill="#38BDF8" />
        <rect x="8" y="8" width="3" height="7" fill="#1D4ED8" />
        <rect x="12" y="5" width="3" height="10" fill="#10B981" />
        <rect x="3" y="15" width="14" height="1" fill="#0B1120" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className="pixel-art w-10 h-10 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="2" width="16" height="16" fill="#0B1120" />
      <rect x="3" y="3" width="14" height="14" fill="#FFFFFF" />
      <rect x="4" y="4" width="4" height="4" fill="#1D4ED8" />
      <rect x="9" y="4" width="7" height="2" fill="#0B1120" />
      <rect x="9" y="7" width="5" height="1" fill="#38BDF8" />
      <rect x="4" y="9" width="12" height="1" fill="#0B1120" />
      <rect x="4" y="11" width="12" height="1" fill="#CBD5E1" />
      <rect x="4" y="13" width="8" height="1" fill="#CBD5E1" />
      <rect x="12" y="13" width="4" height="3" fill="#F59E0B" />
    </svg>
  );
}

export function SteppedPixelDivider() {
  return (
    <div className="w-full overflow-hidden leading-none select-none" aria-hidden="true">
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-14 md:h-16 block pixel-art"
        shapeRendering="crispEdges"
      >
        {/* Cyan Pixel Hills Layer */}
        <rect x="0" y="48" width="160" height="24" fill="#38BDF8" />
        <rect x="160" y="36" width="120" height="36" fill="#38BDF8" />
        <rect x="280" y="48" width="180" height="24" fill="#38BDF8" />
        <rect x="640" y="42" width="140" height="30" fill="#38BDF8" />
        <rect x="780" y="30" width="110" height="42" fill="#38BDF8" />
        <rect x="890" y="42" width="130" height="30" fill="#38BDF8" />
        <rect x="1180" y="36" width="140" height="36" fill="#38BDF8" />
        <rect x="1320" y="48" width="120" height="24" fill="#38BDF8" />

        {/* Pixel Navy Outline Accent */}
        <rect x="0" y="56" width="1440" height="4" fill="#0B1120" />

        {/* Sapphire Blue Stepped Foreground */}
        <rect x="0" y="60" width="1440" height="12" fill="#1D4ED8" />
        <rect x="80" y="48" width="140" height="12" fill="#1D4ED8" />
        <rect x="380" y="48" width="220" height="12" fill="#1D4ED8" />
        <rect x="440" y="36" width="100" height="12" fill="#1D4ED8" />
        <rect x="940" y="48" width="180" height="12" fill="#1D4ED8" />
        <rect x="1240" y="48" width="160" height="12" fill="#1D4ED8" />
      </svg>
    </div>
  );
}

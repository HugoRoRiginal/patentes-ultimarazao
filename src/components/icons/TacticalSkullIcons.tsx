import React from 'react';

interface IconProps {
  className?: string;
}

const BaseSvg: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className = 'w-4 h-4',
  children,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {children}
  </svg>
);

/** Reusable minimalist tactical skull silhouette centered at (cx, cy) */
const MiniSkull: React.FC<{ cx?: number; cy?: number; scale?: number }> = ({
  cx = 12,
  cy = 11.5,
  scale = 1,
}) => (
  <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
    <path
      d="M-4.6 -0.8a4.6 4.6 0 1 1 9.2 0c0 1.8-.9 2.9-1.7 3.5v1.8a.9.9 0 0 1-.9.9h-4a.9.9 0 0 1-.9-.9V2.7c-.8-.6-1.7-1.7-1.7-3.5Z"
      fill="currentColor"
      fillOpacity="0.22"
    />
    <circle cx="-1.8" cy="-0.4" r="1.05" fill="currentColor" stroke="none" />
    <circle cx="1.8" cy="-0.4" r="1.05" fill="currentColor" stroke="none" />
    <path d="M0 1.35v1.05" strokeWidth={1.4} />
    <path d="M-1.3 4.5v1M1.3 4.5v1" strokeWidth={1.25} />
  </g>
);

/** Explore / Patentes: Tactical shield framing a minimalist skull */
export const SkullShieldIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <path d="M12 2.4 4.4 5.5v5.8c0 4.9 3.2 8.7 7.6 10.3 4.4-1.6 7.6-5.4 7.6-10.3V5.5L12 2.4Z" />
    <MiniSkull cx={12} cy={10.8} scale={0.92} />
  </BaseSvg>
);

/** Compare: Crossed tactical chevrons/blades behind a skull */
export const SkullCompareIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <path d="m4.2 5.2 4.1 4.1M19.8 5.2l-4.1 4.1" />
    <path d="m4.2 18.8 4.1-4.1M19.8 18.8l-4.1-4.1" />
    <path d="M6.8 5.2H4.2v2.6M17.2 5.2h2.6v2.6M6.8 18.8H4.2v-2.6M17.2 18.8h2.6v-2.6" />
    <MiniSkull cx={12} cy={11.8} scale={0.88} />
  </BaseSvg>
);

/** Quiz: Medallion ring with tactical skull and ribbon tails */
export const SkullAwardIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <circle cx="12" cy="9.4" r="6.8" />
    <MiniSkull cx={12} cy={8.9} scale={0.78} />
    <path d="M8.6 15.2 7.2 21.5 12 19l4.8 2.5-1.4-6.3" />
  </BaseSvg>
);

/** Tools: Skull emblem flanked by crossed wrench/bone ends */
export const SkullToolsIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <path d="M4.6 4.8a2.2 2.2 0 0 1 2.9-.1l1.2 1.1M19.4 4.8a2.2 2.2 0 0 0-2.9-.1l-1.2 1.1" />
    <path d="m4.4 19.2 3.3-3.3M19.6 19.2l-3.3-3.3" />
    <path d="M3.6 18.1a1.5 1.5 0 1 0 2.1 2.1M20.4 18.1a1.5 1.5 0 1 1-2.1 2.1" />
    <MiniSkull cx={12} cy={11.5} scale={0.96} />
  </BaseSvg>
);

/** Profile / Operator: Front tactical skull with subtle headset/visor contour */
export const SkullOperatorIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <path d="M5.4 11.2V9.8a6.6 6.6 0 0 1 13.2 0v1.4" />
    <rect x="3.2" y="10.2" width="2.2" height="4.2" rx="1.1" />
    <rect x="18.6" y="10.2" width="2.2" height="4.2" rx="1.1" />
    <MiniSkull cx={12} cy={12} scale={1.06} />
  </BaseSvg>
);

/** Polls / Stats: Tactical ranking bars under a compact skull crown */
export const SkullPollsIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <MiniSkull cx={12} cy={6.8} scale={0.62} />
    <path d="M4 20.4h16" />
    <rect x="5" y="14.4" width="3.2" height="6" rx="0.8" />
    <rect x="10.4" y="12.2" width="3.2" height="8.2" rx="0.8" />
    <rect x="15.8" y="15.4" width="3.2" height="5" rx="0.8" />
  </BaseSvg>
);

/** Tutorial / Install: Smartphone frame displaying a tactical skull mark */
export const SkullPhoneIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <rect x="6" y="2.5" width="12" height="19" rx="2.6" />
    <MiniSkull cx={12} cy={11} scale={0.78} />
    <path d="M10.4 18.2h3.2" />
  </BaseSvg>
);

/** Community / Changelog: Circular history arrow wrapping a skull */
export const SkullHistoryIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <path d="M4.2 12a7.8 7.8 0 1 0 2.3-5.5L4.2 8.8" />
    <path d="M4.2 4.6v4.2h4.2" />
    <MiniSkull cx={12} cy={11.8} scale={0.82} />
  </BaseSvg>
);

/** About / Info: Tactical hexagon seal with crisp skull eyes + info mark */
export const SkullInfoIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <path d="M12 2.4 20 7v10l-8 4.6L4 17V7l8-4.6Z" />
    <circle cx="9.6" cy="9.7" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="14.4" cy="9.7" r="1.1" fill="currentColor" stroke="none" />
    <path d="M12 12.2v4.6" strokeWidth={2} />
    <path d="M9.8 16.8h4.4" strokeWidth={1.6} />
  </BaseSvg>
);

/** Standalone emblem skull for subtle brand accent beside PostosPT wordmark */
export const SkullBrandIcon: React.FC<IconProps> = ({ className }) => (
  <BaseSvg className={className}>
    <path
      d="M12 3.2c-4.3 0-7.6 3.1-7.6 7 0 2.4 1.3 4.3 2.9 5.3v2.5c0 .9.7 1.6 1.6 1.6h6.2c.9 0 1.6-.7 1.6-1.6v-2.5c1.6-1 2.9-2.9 2.9-5.3 0-3.9-3.3-7-7.6-7Z"
      fill="currentColor"
      fillOpacity="0.22"
    />
    <circle cx="9" cy="10.4" r="1.65" fill="currentColor" stroke="none" />
    <circle cx="15" cy="10.4" r="1.65" fill="currentColor" stroke="none" />
    <path d="M12 12.8 10.9 14.5h2.2L12 12.8Z" fill="currentColor" stroke="none" />
    <path d="M9.8 17.1v2.1M12 17.1v2.1M14.2 17.1v2.1" strokeWidth={1.4} />
  </BaseSvg>
);

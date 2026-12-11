import type { NodeKind } from '@/types/scene';

interface NodeIconProps {
  kind: NodeKind;
  color: string;
}

export function NodeIcon({ kind, color }: NodeIconProps) {
  switch (kind) {
    case 'database':
    case 'replica':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="0" cy="-7" rx="9" ry="3.5" />
          <path d="M-9 -7 v14 c0 2 4 3.5 9 3.5 s9 -1.5 9 -3.5 v-14" />
          <path d="M-9 0 c0 2 4 3.5 9 3.5 s9 -1.5 9 -3.5" />
        </g>
      );
    case 'cache':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="1,-10 -7,1 0,1 -1,10 7,-1 0,-1" />
        </g>
      );
    case 'loadbalancer':
    case 'gateway':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="-8" cy="0" r="2.2" />
          <circle cx="8" cy="-6" r="2.2" />
          <circle cx="8" cy="6" r="2.2" />
          <path d="M-5.5 0 H0 M0 -6 V6 M0 -6 H5.5 M0 6 H5.5" />
        </g>
      );
    case 'queue':
    case 'stream':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-10" y="-6" width="20" height="12" rx="2" />
          <line x1="-4" y1="-6" x2="-4" y2="6" />
          <line x1="2" y1="-6" x2="2" y2="6" />
          <line x1="7" y1="-6" x2="7" y2="6" />
        </g>
      );
    case 'dns':
    case 'cdn':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="0" r="9.5" />
          <ellipse cx="0" cy="0" rx="4.2" ry="9.5" />
          <line x1="-9.5" y1="0" x2="9.5" y2="0" />
        </g>
      );
    case 'client':
    case 'browser':
    case 'mobile':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-10" y="-7" width="20" height="13" rx="2" />
          <line x1="-10" y1="-3" x2="10" y2="-3" />
          <line x1="-5" y1="9" x2="5" y2="9" />
        </g>
      );
    case 'storage':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-9 -4 l9 -5 l9 5 v8 l-9 5 l-9 -5 z" />
          <path d="M-9 -4 l9 5 l9 -5 M0 1 v8" />
        </g>
      );
    case 'lock':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-7" y="-1" width="14" height="10" rx="2" />
          <path d="M-4 -1 v-3.5 a4 4 0 0 1 8 0 v3.5" />
        </g>
      );
    case 'attacker':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 -9 L9 7 H-9 Z" />
          <line x1="0" y1="-3" x2="0" y2="2" />
          <circle cx="0" cy="4.8" r="0.6" fill={color} />
        </g>
      );
    case 'registry':
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-9" y="-8" width="18" height="16" rx="2" />
          <line x1="-5" y1="-3" x2="5" y2="-3" />
          <line x1="-5" y1="1" x2="5" y2="1" />
          <line x1="-5" y1="5" x2="2" y2="5" />
        </g>
      );
    case 'server':
    case 'worker':
    case 'service':
    default:
      return (
        <g stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-10" y="-8" width="20" height="7" rx="1.5" />
          <rect x="-10" y="1" width="20" height="7" rx="1.5" />
          <circle cx="-6" cy="-4.5" r="0.8" fill={color} />
          <circle cx="-6" cy="4.5" r="0.8" fill={color} />
        </g>
      );
  }
}

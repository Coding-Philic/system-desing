import { motion } from 'framer-motion';
import type { DiagramNode, NodeKind, NodeStatus } from '@/types/scene';
import { NodeIcon } from './NodeIcon';

interface Palette3D {
  top: string;
  left: string;
  right: string;
  ink: string;
  label: string;
}

function getPalette(kind: NodeKind, status: NodeStatus, isDark: boolean): Palette3D {
  if (status === 'down') {
    return isDark
      ? { top: '#5B1E24', left: '#451419', right: '#330C10', ink: '#FCA5A5', label: '#FEE2E2' }
      : { top: '#FEE2E2', left: '#FECACA', right: '#FCA5A5', ink: '#1C1917', label: '#7F1D1D' };
  }
  if (status === 'overloaded' || status === 'degraded') {
    return isDark
      ? { top: '#593A14', left: '#452B0D', right: '#301C06', ink: '#FCD34D', label: '#FEF3C7' }
      : { top: '#FEF3C7', left: '#FDE68A', right: '#FCD34D', ink: '#1C1917', label: '#78350F' };
  }

  switch (kind) {
    case 'dns':
    case 'loadbalancer':
    case 'gateway':
      return isDark
        ? { top: '#5C4118', left: '#473110', right: '#342209', ink: '#FBBF24', label: '#FEF3C7' }
        : { top: '#FCECC2', left: '#F7D28B', right: '#ECBA63', ink: '#1C1917', label: '#1C1917' };

    case 'cache':
      return isDark
        ? { top: '#134232', left: '#0E3326', right: '#09241B', ink: '#34D399', label: '#D1FAE5' }
        : { top: '#D5F7E6', left: '#A7E9CA', right: '#75D5AA', ink: '#1C1917', label: '#1C1917' };

    case 'database':
    case 'replica':
      return isDark
        ? { top: '#433470', left: '#332659', right: '#251B42', ink: '#C4B5FD', label: '#EDE9FE' }
        : { top: '#EAE3FE', left: '#D4C5FC', right: '#BAA4F7', ink: '#1C1917', label: '#1C1917' };

    case 'lock':
    case 'registry':
      return isDark
        ? { top: '#2A2F5C', left: '#1F244A', right: '#161A38', ink: '#A5B4FC', label: '#E0E7FF' }
        : { top: '#E3E8FF', left: '#C9D2FE', right: '#A8B7FA', ink: '#1C1917', label: '#1C1917' };

    case 'cdn':
      return isDark
        ? { top: '#133E4A', left: '#0E2F3A', right: '#09222B', ink: '#67E8F9', label: '#CFFAFE' }
        : { top: '#D2F5FA', left: '#A5E8F2', right: '#78D7E6', ink: '#1C1917', label: '#1C1917' };

    case 'storage':
      return isDark
        ? { top: '#312E2B', left: '#242220', right: '#181715', ink: '#D6D3D1', label: '#F5F5F4' }
        : { top: '#F5F0E6', left: '#E5DDD0', right: '#D2C7B5', ink: '#1C1917', label: '#1C1917' };

    case 'server':
    case 'worker':
    case 'service':
    default:
      return isDark
        ? { top: '#1E3557', left: '#172A45', right: '#111F35', ink: '#93C5FD', label: '#EFF6FF' }
        : { top: '#D7E7FD', left: '#BAD4FB', right: '#95BDF8', ink: '#1C1917', label: '#1C1917' };
  }
}

interface IsometricNodeProps {
  node: DiagramNode;
  isoX: number;
  isoY: number;
  isDark: boolean;
  isAdded: boolean;
  isFailed: boolean;
  isSelected?: boolean;
  isConnectingSource?: boolean;
  isDragging?: boolean;
  interactive?: boolean;
  accentColor: string;
  onPointerDown?: (e: React.PointerEvent<SVGGElement>) => void;
  onStartConnect?: (e: React.PointerEvent<SVGGElement>) => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

export function IsometricNode({
  node,
  isoX,
  isoY,
  isDark,
  isAdded,
  isFailed,
  isSelected = false,
  isConnectingSource = false,
  isDragging = false,
  interactive = false,
  accentColor,
  onPointerDown,
  onStartConnect,
  onHoverStart,
  onHoverEnd,
}: IsometricNodeProps) {
  const s = node.scale ?? 1;
  const status = node.status ?? 'healthy';
  const pal = getPalette(node.type, status, isDark);
  const ink = isDark ? 'var(--iso-ink)' : '#1C1917';
  const shadowColor = isDark ? 'rgba(0,0,0,0.48)' : 'rgba(28,25,23,0.12)';
  const pillBg = isDark ? '#182032' : '#FFFFFF';
  const pillBorder = node.highlighted ? accentColor : ink;

  const shortLabel = node.label.length > 20 ? `${node.label.slice(0, 18)}…` : node.label;

  const renderShape = () => {
    // 1. 3D DATABASE / REPLICA CYLINDER
    if (node.type === 'database' || node.type === 'replica') {
      const gradId = `db-grad-${node.id}-${isDark ? 'd' : 'l'}`;
      return (
        <g>
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={pal.top} />
              <stop offset="55%" stopColor={pal.left} />
              <stop offset="100%" stopColor={pal.right} />
            </linearGradient>
          </defs>
          {/* Ground shadow */}
          <ellipse cx={5} cy={27} rx={38} ry={17} fill={shadowColor} />

          {/* Highlight halo */}
          {node.highlighted && (
            <ellipse
              cx={0}
              cy={18}
              rx={45}
              ry={22}
              fill="none"
              stroke={accentColor}
              strokeWidth={2.5}
              opacity={0.7}
            />
          )}

          {/* Cylinder Body */}
          <path
            d="M -36 -18 L -36 14 A 36 16 0 0 0 36 14 L 36 -18 Z"
            fill={`url(#${gradId})`}
            stroke={ink}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Top Ellipse */}
          <ellipse
            cx={0}
            cy={-18}
            rx={36}
            ry={16}
            fill={pal.top}
            stroke={ink}
            strokeWidth={1.8}
          />
          {/* Subtle inner specular rim */}
          <ellipse
            cx={0}
            cy={-18}
            rx={30}
            ry={12.5}
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={1}
          />

          {/* Embossed front icon */}
          <g transform="translate(0, 8) scale(0.8)">
            <NodeIcon kind={node.type} color={pal.ink} />
          </g>

          {/* Status beacon on top edge */}
          <circle
            cx={24}
            cy={-22}
            r={4}
            fill={
              status === 'down'
                ? '#EF4444'
                : status === 'overloaded' || status === 'degraded'
                  ? '#F59E0B'
                  : '#22C55E'
            }
            stroke={ink}
            strokeWidth={1}
          />

          {/* Crisp Pill Label */}
          <g transform="translate(0, 44)">
            <rect
              x={-Math.max(46, shortLabel.length * 3.8 + 16)}
              y={-12}
              width={Math.max(92, shortLabel.length * 7.6 + 32)}
              height={22}
              rx={11}
              fill={pillBg}
              stroke={pillBorder}
              strokeWidth={1.4}
            />
            <text
              y={3}
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="10.5"
              fontWeight="600"
              className="select-none"
            >
              {shortLabel}
            </text>
          </g>
        </g>
      );
    }

    // 2. 3D CLIENT / BROWSER / MOBILE / ATTACKER LAPTOP ON PEDESTAL
    if (
      node.type === 'client' ||
      node.type === 'browser' ||
      node.type === 'mobile' ||
      node.type === 'attacker'
    ) {
      const pedTop = isDark ? '#252C3F' : '#F4EFE4';
      const pedSide = isDark ? '#181D2B' : '#D9D0C1';
      const screenAccent =
        node.type === 'attacker' || status === 'down'
          ? '#FCA5A5'
          : isDark
            ? '#818CF8'
            : '#C7D2FE';

      return (
        <g>
          {/* Pedestal ground shadow */}
          <path
            d="M 4 -10 L 54 12 L 4 36 L -46 12 Z"
            fill={shadowColor}
          />
          {/* Pedestal Extruded Rim */}
          <path
            d="M -46 6 L 0 28 L 46 6 L 46 15 Q 46 19 42 21 L 4 39 Q 0 41 -4 39 L -42 21 Q -46 19 -46 15 Z"
            fill={pedSide}
            stroke={ink}
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
          {/* Pedestal Top Pad */}
          <path
            d="M 0 -16 L 46 6 L 0 28 L -46 6 Z"
            fill={pedTop}
            stroke={node.highlighted ? accentColor : ink}
            strokeWidth={node.highlighted ? 2.2 : 1.7}
            strokeLinejoin="round"
          />

          {/* 3D Isometric Laptop Screen Lid */}
          <path
            d="M -26 -24 L 6 -40 Q 9 -41 9 -37 L 9 -10 L -23 6 Q -26 7 -26 3 Z"
            fill={isDark ? '#1E293B' : '#334155'}
            stroke={ink}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          {/* Screen Content */}
          <path
            d="M -23 -22 L 6 -36 L 6 -12 L -23 2 Z"
            fill={isDark ? '#0F172A' : '#FFFFFF'}
          />
          <path
            d="M -20 -17 L 3 -28 L 3 -15 L -20 -4 Z"
            fill={screenAccent}
            opacity={0.85}
          />

          {/* 3D Isometric Laptop Keyboard Base */}
          <path
            d="M -23 4 L 9 -12 L 32 0 L 0 16 Z"
            fill={isDark ? '#334155' : '#E2E8F0'}
            stroke={ink}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
          <path
            d="M -14 3 L 7 -7 L 20 0 L -1 10 Z"
            fill={isDark ? '#475569' : '#CBD5E1'}
          />

          {/* Attacker badge or healthy status dot */}
          <circle
            cx={28}
            cy={-4}
            r={4}
            fill={
              node.type === 'attacker' || status === 'down'
                ? '#EF4444'
                : status === 'degraded' || status === 'overloaded'
                  ? '#F59E0B'
                  : '#22C55E'
            }
            stroke={ink}
            strokeWidth={1}
          />

          {/* Pill Caption Below Pedestal */}
          <g transform="translate(0, 50)">
            <rect
              x={-Math.max(44, shortLabel.length * 3.8 + 16)}
              y={-12}
              width={Math.max(88, shortLabel.length * 7.6 + 32)}
              height={22}
              rx={11}
              fill={pillBg}
              stroke={pillBorder}
              strokeWidth={1.4}
            />
            <text
              y={3}
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="10.5"
              fontWeight="600"
              className="select-none"
            >
              {shortLabel}
            </text>
          </g>
        </g>
      );
    }

    // 3. 3D ELONGATED QUEUE / STREAM CONVEYOR SLAB
    if (node.type === 'queue' || node.type === 'stream') {
      const depthPct = typeof node.queueDepth === 'number' ? node.queueDepth : 45;
      return (
        <g>
          {/* Ground shadow */}
          <path d="M 4 -16 L 58 10 L 4 38 L -50 12 Z" fill={shadowColor} />

          {/* Left side wall */}
          <path
            d="M -52 0 L 0 25 L 0 42 L -52 17 Z"
            fill={pal.left}
            stroke={ink}
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
          {/* Right side wall */}
          <path
            d="M 0 25 L 52 0 L 52 17 L 0 42 Z"
            fill={pal.right}
            stroke={ink}
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
          {/* Top face */}
          <path
            d="M 0 -25 L 52 0 L 0 25 L -52 0 Z"
            fill={pal.top}
            stroke={node.highlighted ? accentColor : ink}
            strokeWidth={node.highlighted ? 2.2 : 1.7}
            strokeLinejoin="round"
          />
          {/* Segmented slots along top face */}
          {[-26, 0, 26].map((ox, idx) => (
            <line
              key={idx}
              x1={ox - 12}
              y1={ox * 0.45 - 8}
              x2={ox + 12}
              y2={ox * 0.45 + 6}
              stroke={ink}
              strokeWidth={1.2}
              opacity={0.45}
            />
          ))}
          {/* Embedded queue fill indicator */}
          <g transform="translate(-26, 30)">
            <rect width={52} height={5} rx={2.5} fill={isDark ? '#1E293B' : '#E2E8F0'} />
            <rect
              width={Math.max(4, Math.min(52, (depthPct / 100) * 52))}
              height={5}
              rx={2.5}
              fill={depthPct > 75 ? '#EF4444' : depthPct > 45 ? '#F59E0B' : '#22C55E'}
            />
          </g>
          {/* Label pill */}
          <g transform="translate(0, 52)">
            <rect
              x={-Math.max(46, shortLabel.length * 3.8 + 14)}
              y={-12}
              width={Math.max(92, shortLabel.length * 7.6 + 28)}
              height={22}
              rx={11}
              fill={pillBg}
              stroke={pillBorder}
              strokeWidth={1.4}
            />
            <text
              y={3}
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="10.5"
              fontWeight="600"
              className="select-none"
            >
              {shortLabel}
            </text>
          </g>
        </g>
      );
    }

    // 4. 3D ROUNDED ISOMETRIC CUBE (Server, LB, DNS, Gateway, Cache, Lock, Storage, CDN)
    return (
      <g>
        {/* Ground shadow */}
        <path
          d="M 4 -12 L 50 12 L 4 38 L -42 14 Z"
          fill={shadowColor}
        />

        {/* Highlight ring */}
        {node.highlighted && (
          <path
            d="M 0 -42 L 52 -15 L 52 16 L 0 43 L -52 16 L -52 -15 Z"
            fill="none"
            stroke={accentColor}
            strokeWidth={2.5}
            opacity={0.55}
            strokeLinejoin="round"
          />
        )}

        {/* Left Front Face */}
        <path
          d="M -44 -14 L 0 9 L 0 38 Q -4 38 -8 36 L -40 19 Q -44 16 -44 11 Z"
          fill={pal.left}
          stroke={ink}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />

        {/* Right Front Face */}
        <path
          d="M 0 9 L 44 -14 L 44 11 Q 44 16 40 19 L 8 36 Q 4 38 0 38 Z"
          fill={pal.right}
          stroke={ink}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />

        {/* Top Isometric Diamond Face */}
        <path
          d="M -4 -35 Q 0 -37 4 -35 L 41 -16 Q 45 -14 41 -11 L 4 8 Q 0 10 -4 8 L -41 -11 Q -45 -14 -41 -16 Z"
          fill={pal.top}
          stroke={ink}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />

        {/* Subtle Top Edge Bevel Highlight */}
        <path
          d="M -38 -13 L 0 6 L 38 -13"
          fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth={1}
        />

        {/* Crisp Icon on Top Face */}
        <g transform="translate(0, -14) scale(0.88)">
          <NodeIcon kind={node.type} color={pal.ink} />
        </g>

        {/* Status Indicator Dot */}
        <circle
          cx={31}
          cy={-18}
          r={3.8}
          fill={
            status === 'down'
              ? '#EF4444'
              : status === 'overloaded' || status === 'degraded'
                ? '#F59E0B'
                : '#22C55E'
          }
          stroke={ink}
          strokeWidth={1}
          className={
            status === 'overloaded' || status === 'down' ? 'status-pulse' : undefined
          }
        />

        {/* Pill Label Below Cube */}
        <g transform="translate(0, 49)">
          <rect
            x={-Math.max(46, shortLabel.length * 3.8 + 14)}
            y={-12}
            width={Math.max(92, shortLabel.length * 7.6 + 28)}
            height={22}
            rx={11}
            fill={pillBg}
            stroke={pillBorder}
            strokeWidth={1.4}
          />
          <text
            y={3}
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="10.5"
            fontWeight="600"
            className="select-none"
          >
            {shortLabel}
          </text>
        </g>
      </g>
    );
  };

  return (
    <motion.g
      data-testid={`iso-node-${node.id}`}
      initial={
        isAdded
          ? { opacity: 0, scale: 0.78, x: isoX, y: isoY }
          : { opacity: 1, scale: s, x: isoX, y: isoY }
      }
      animate={{ opacity: 1, scale: s, x: isoX, y: isoY }}
      exit={{ opacity: 0, scale: 0.75 }}
      transition={
        isDragging
          ? { duration: 0 }
          : { type: 'spring', stiffness: 280, damping: 26 }
      }
      onPointerDown={onPointerDown}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      className={`${interactive ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
        } ${isFailed ? 'node-shake' : ''}`}
    >
      {(isSelected || isConnectingSource) && (
        <ellipse
          cx={0}
          cy={10}
          rx={58}
          ry={34}
          fill="none"
          stroke={isConnectingSource ? '#22C55E' : '#6366F1'}
          strokeWidth={2}
          strokeDasharray="5 3"
        />
      )}

      {renderShape()}

      {/* Quick Connect Port Handle */}
      {interactive && (isSelected || isConnectingSource) && onStartConnect && (
        <g
          transform="translate(54, -4)"
          onPointerDown={(e) => {
            e.stopPropagation();
            onStartConnect(e);
          }}
          className="cursor-crosshair"
        >
          <circle
            r={9}
            fill="#6366F1"
            stroke="#FFFFFF"
            strokeWidth={1.6}
          />
          <line x1={-4} y1={0} x2={4} y2={0} stroke="#FFFFFF" strokeWidth={1.8} />
          <line x1={0} y1={-4} x2={0} y2={4} stroke="#FFFFFF" strokeWidth={1.8} />
        </g>
      )}

      {/* Optional Floating Sub-Label Tag above the 3D object */}
      {node.subLabel && (
        <g transform="translate(0, -49)">
          <rect
            x={-Math.max(38, node.subLabel.length * 3.2 + 12)}
            y={-10}
            width={Math.max(76, node.subLabel.length * 6.4 + 24)}
            height={18}
            rx={9}
            fill={
              status === 'down'
                ? isDark
                  ? '#451419'
                  : '#FEE2E2'
                : status === 'overloaded' || status === 'degraded'
                  ? isDark
                    ? '#452B0D'
                    : '#FEF3C7'
                  : isDark
                    ? '#0F2E22'
                    : '#DCFCE7'
            }
            stroke={
              status === 'down'
                ? '#EF4444'
                : status === 'overloaded' || status === 'degraded'
                  ? '#F59E0B'
                  : '#22C55E'
            }
            strokeWidth={1.1}
          />
          <text
            y={2.5}
            textAnchor="middle"
            fill={
              status === 'down'
                ? isDark
                  ? '#FCA5A5'
                  : '#991B1B'
                : status === 'overloaded' || status === 'degraded'
                  ? isDark
                    ? '#FCD34D'
                    : '#92400E'
                  : isDark
                    ? '#86EFAC'
                    : '#166534'
            }
            fontSize="9.5"
            fontWeight="600"
            className="select-none font-mono"
          >
            {node.subLabel}
          </text>
        </g>
      )}
    </motion.g>
  );
}

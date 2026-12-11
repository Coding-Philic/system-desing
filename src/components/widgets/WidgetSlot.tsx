import type { CustomWidgetConfig } from '@/types/scene';
import { BitFieldStrip } from './BitFieldStrip';
import { BTreeVsLSMViz } from './BTreeVsLSMViz';
import { CapacityCalculator } from './CapacityCalculator';
import { CircuitBreakerFSM } from './CircuitBreakerFSM';
import { HashRingVisualizer } from './HashRingVisualizer';
import { PercentileChart } from './PercentileChart';
import { RaftClusterViz } from './RaftClusterViz';
import { TokenBucketViz } from './TokenBucketViz';
import { WaterfallTraceViz } from './WaterfallTraceViz';

export function WidgetSlot({ config }: { config: CustomWidgetConfig }) {
  switch (config.kind) {
    case 'bit-field-strip':
      return (
        <BitFieldStrip
          activeSegment={
            (config.props?.activeSegment as 'all' | 'sign' | 'ts' | 'dc' | 'wk' | 'seq') ?? 'all'
          }
        />
      );
    case 'hash-ring':
      return <HashRingVisualizer />;
    case 'capacity-calculator':
      return <CapacityCalculator />;
    case 'percentile-chart':
      return <PercentileChart />;
    case 'token-bucket':
      return <TokenBucketViz />;
    case 'circuit-breaker':
      return <CircuitBreakerFSM />;
    case 'btree-vs-lsm':
      return <BTreeVsLSMViz />;
    case 'waterfall-trace':
      return (
        <WaterfallTraceViz
          mode={(config.props?.mode as 'request' | 'otel') ?? 'request'}
        />
      );
    case 'raft-cluster':
      return <RaftClusterViz />;
    default:
      return null;
  }
}

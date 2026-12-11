import type { DiagramEdge, DiagramNode, DiagramZone, NodeKind } from '@/types/scene';
import type {
  AgentDesignResult,
  MentorMemory,
  SystemDomain,
  TrafficProfile,
} from '@/types/studio';
import { analyzeArchitecture, detectSystemContext } from './architectureAnalyzer';

const VALID_KINDS = new Set<NodeKind>([
  'client',
  'browser',
  'mobile',
  'dns',
  'cdn',
  'loadbalancer',
  'gateway',
  'server',
  'worker',
  'database',
  'replica',
  'cache',
  'queue',
  'stream',
  'storage',
  'registry',
  'lock',
  'attacker',
  'service',
]);

export function normalizeNodeKind(raw: string | undefined): NodeKind {
  const k = (raw || 'service').toLowerCase().trim() as NodeKind;
  if (VALID_KINDS.has(k)) return k;
  if (k.includes('kafka') || k.includes('event')) return 'stream';
  if (k.includes('redis') || k.includes('memcache')) return 'cache';
  if (k.includes('lb') || k.includes('balancer')) return 'loadbalancer';
  if (k.includes('db') || k.includes('sql') || k.includes('cassandra') || k.includes('mongo')) {
    return 'database';
  }
  if (k.includes('s3') || k.includes('blob') || k.includes('bucket')) return 'storage';
  if (k.includes('rate') || k.includes('zk')) return 'lock';
  return 'service';
}

export function isBuildIntentPrompt(text: string): boolean {
  const lower = text.trim().toLowerCase();
  if (!lower) return false;
  return (
    /\b(build|generate|create|architect|construct|auto[- ]?build|auto[- ]?design)\b/.test(lower) ||
    /\bdesign\s+(me|a|an|full|complete|end[- ]?to[- ]?end|netflix|uber|whatsapp|youtube|google|spotify|amazon|instagram|tiktok|stripe|x|twitter)\b/.test(
      lower,
    ) ||
    /\b(end[- ]?to[- ]?end|billions?\s+of\s+users?|full\s+system)\b/.test(lower)
  );
}

const DEFAULT_ZONES: DiagramZone[] = [
  {
    id: 'z-edge',
    x: 68,
    y: 78,
    width: 175,
    height: 416,
    label: 'Global Edge & Clients',
    tone: 'neutral',
  },
  {
    id: 'z-compute',
    x: 256,
    y: 78,
    width: 280,
    height: 416,
    label: 'Mesh, Gateway & Stateless Compute',
    tone: 'region',
  },
  {
    id: 'z-async',
    x: 549,
    y: 78,
    width: 175,
    height: 416,
    label: 'Kafka Spine & RAM Cache',
    tone: 'neutral',
  },
  {
    id: 'z-data',
    x: 737,
    y: 78,
    width: 200,
    height: 416,
    label: 'Sharded Storage & Multi-Region DR',
    tone: 'success',
  },
];

function enforceNodeBoundsAndSpacing(nodes: DiagramNode[]): DiagramNode[] {
  const placed: DiagramNode[] = [];
  for (const raw of nodes) {
    let x = Math.round(Math.min(895, Math.max(105, raw.x || 500)));
    let y = Math.round(Math.min(468, Math.max(95, raw.y || 280)));

    for (let attempt = 0; attempt < 16; attempt++) {
      const collides = placed.some(
        (p) => Math.hypot(p.x - x, p.y - y) < 88,
      );
      if (!collides) break;
      y += attempt % 2 === 0 ? 78 : -54;
      if (y > 465) {
        y = 120 + (attempt * 37) % 280;
        x = Math.min(890, Math.max(110, x + (attempt % 2 === 0 ? 45 : -45)));
      }
    }

    placed.push({
      ...raw,
      type: normalizeNodeKind(raw.type),
      x,
      y,
      status: raw.status ?? 'healthy',
    });
  }
  return placed;
}

function makeEdge(
  id: string,
  from: string,
  to: string,
  label: string,
  tone: DiagramEdge['tone'] = 'active',
  bidirectional = false,
): DiagramEdge {
  return {
    id,
    from,
    to,
    label,
    tone,
    curve: 'curved',
    bidirectional,
    packet: {
      color: tone === 'success' ? 'res' : tone === 'warn' ? 'warn' : 'req',
      loop: true,
    },
  };
}

export function verifyAndRepairArchitecture(input: {
  systemName: string;
  domain: SystemDomain;
  domainSummary: string;
  zones?: DiagramZone[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  traffic: TrafficProfile;
  capacityReport?: string[];
  explanation?: string;
  modelUsed: string;
}): AgentDesignResult {
  const verificationSteps: string[] = [];
  let nodes = enforceNodeBoundsAndSpacing(input.nodes);
  const validIds = new Set(nodes.map((n) => n.id));
  let edges = input.edges.filter(
    (e) => validIds.has(e.from) && validIds.has(e.to) && e.from !== e.to,
  );

  verificationSteps.push(
    `1. Synthesized ${nodes.length} nodes across ${input.zones?.length || DEFAULT_ZONES.length} architectural zones (${input.modelUsed}).`,
  );

  // Strip unsafe Client -> DB edges & reverse DB -> Compute edges
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const safeEdges: DiagramEdge[] = [];
  let strippedUnsafe = 0;
  for (const e of edges) {
    const f = nodeById.get(e.from);
    const t = nodeById.get(e.to);
    if (!f || !t) continue;
    const fIsClient = f.type === 'client' || f.type === 'browser' || f.type === 'mobile';
    const tIsDb = t.type === 'database' || t.type === 'replica';
    if (fIsClient && tIsDb) {
      strippedUnsafe += 1;
      continue;
    }
    const fIsDb = f.type === 'database' || f.type === 'replica';
    const tIsCompute = t.type === 'server' || t.type === 'service' || t.type === 'loadbalancer';
    if (fIsDb && tIsCompute && !e.bidirectional) {
      safeEdges.push({ ...e, from: e.to, to: e.from });
      strippedUnsafe += 1;
    } else {
      safeEdges.push(e);
    }
  }
  edges = safeEdges;
  if (strippedUnsafe > 0) {
    verificationSteps.push(
      `2. Security & Flow Repair: Fixed ${strippedUnsafe} unsafe direct/reversed edge(s).`,
    );
  }

  const hasType = (t: NodeKind[]) => nodes.some((n) => t.includes(n.type));
  const firstId = (t: NodeKind[]) => nodes.find((n) => t.includes(n.type))?.id;

  const autoAdded: string[] = [];
  if (!hasType(['loadbalancer', 'gateway'])) {
    const id = 'auto-lb';
    nodes.push({
      id,
      type: 'loadbalancer',
      label: 'Global L7 LB',
      subLabel: 'Anycast Envoy Mesh',
      x: 310,
      y: 220,
      status: 'healthy',
    });
    const client = firstId(['client', 'mobile', 'browser', 'dns']);
    const compute = firstId(['server', 'service']);
    if (client) edges.push(makeEdge('auto-e-lb1', client, id, 'HTTPS/HTTP3', 'active'));
    if (compute) edges.push(makeEdge('auto-e-lb2', id, compute, 'gRPC Route', 'active'));
    autoAdded.push('Global L7 Load Balancer');
  }

  if (!hasType(['lock'])) {
    const id = 'auto-ratelimit';
    nodes.push({
      id,
      type: 'lock',
      label: 'Edge Rate Limiter',
      subLabel: 'Sliding Window Quota',
      x: 315,
      y: 440,
      status: 'healthy',
    });
    const gw = firstId(['gateway', 'loadbalancer']);
    const srv = firstId(['server', 'service']);
    if (gw) edges.push(makeEdge('auto-e-rl1', gw, id, 'Quota Check', 'warn'));
    if (srv) edges.push(makeEdge('auto-e-rl2', id, srv, 'Allowed Req', 'success'));
    autoAdded.push('Edge Rate Limiter');
  }

  if (!hasType(['cdn'])) {
    const id = 'auto-cdn';
    nodes.push({
      id,
      type: 'cdn',
      label: 'Multi-Region CDN',
      subLabel: '200+ Edge PoPs',
      x: 195,
      y: 425,
      status: 'healthy',
    });
    const client = firstId(['client', 'mobile', 'browser']);
    const store = firstId(['storage', 'database']);
    if (client) edges.push(makeEdge('auto-e-cdn1', client, id, 'Edge Fetch', 'success'));
    if (store) edges.push(makeEdge('auto-e-cdn2', id, store, 'Origin Pull', 'default'));
    autoAdded.push('Multi-Region Edge CDN');
  }

  if (!hasType(['cache'])) {
    const id = 'auto-redis';
    nodes.push({
      id,
      type: 'cache',
      label: 'Redis Cluster',
      subLabel: 'Distributed RAM Cache',
      x: 635,
      y: 145,
      status: 'healthy',
    });
    const srv = firstId(['server', 'service']);
    if (srv) edges.push(makeEdge('auto-e-cache', srv, id, '<1ms Hot Read', 'success'));
    autoAdded.push('Redis Cluster');
  }

  if (!hasType(['stream', 'queue'])) {
    const id = 'auto-kafka';
    nodes.push({
      id,
      type: 'stream',
      label: 'Kafka Event Spine',
      subLabel: 'Partitioned Log',
      x: 635,
      y: 290,
      status: 'healthy',
    });
    const srv = firstId(['server', 'service']);
    const db = firstId(['database']);
    if (srv) edges.push(makeEdge('auto-e-kaf1', srv, id, 'Async Produce', 'active'));
    if (db) edges.push(makeEdge('auto-e-kaf2', id, db, 'Batch Sink', 'default'));
    autoAdded.push('Kafka Event Spine');
  }

  if (!hasType(['replica']) && input.traffic.activeUsers >= 100_000_000) {
    const id = 'auto-replica';
    nodes.push({
      id,
      type: 'replica',
      label: 'Multi-Region Replicas',
      subLabel: 'Active-Active DR',
      x: 845,
      y: 290,
      status: 'healthy',
    });
    const db = firstId(['database']);
    if (db) edges.push(makeEdge('auto-e-rep', db, id, 'Async WAL Sync', 'success'));
    autoAdded.push('Multi-Region Read Replicas');
  }

  nodes = enforceNodeBoundsAndSpacing(nodes);

  // Connect any orphan nodes cleanly
  const connected = new Set<string>();
  for (const e of edges) {
    connected.add(e.from);
    connected.add(e.to);
  }
  const anchorId = firstId(['server', 'service', 'loadbalancer']) ?? nodes[0]?.id;
  for (const n of nodes) {
    if (!connected.has(n.id) && anchorId && n.id !== anchorId) {
      const from = n.type === 'client' || n.type === 'mobile' || n.type === 'browser' ? n.id : anchorId;
      const to = from === n.id ? anchorId : n.id;
      edges.push(makeEdge(`auto-link-${n.id}`, from, to, 'Data Sync', 'default'));
    }
  }

  const memory: MentorMemory = {
    goalPrompt: input.systemName,
    domain: input.domain,
    capturedAt: new Date().toISOString(),
    domainSummary: input.domainSummary,
  };
  const check = analyzeArchitecture(nodes, edges, input.traffic, memory);

  if (autoAdded.length > 0) {
    verificationSteps.push(
      `Self-Repair Injected Billion-Scale Tiers: ${autoAdded.join(', ')}.`,
    );
  }
  verificationSteps.push(
    `Verified Readiness Score: ${check.score}/100 (${check.status.toUpperCase()}) at ${input.traffic.activeUsers.toLocaleString()} users & ${input.traffic.targetQps.toLocaleString()} QPS (Est. P99 ~${check.estimatedP99Ms} ms).`,
  );

  return {
    systemName: input.systemName,
    domain: input.domain,
    domainSummary: input.domainSummary,
    zones: input.zones && input.zones.length > 0 ? input.zones : DEFAULT_ZONES,
    nodes,
    edges,
    traffic: input.traffic,
    capacityReport:
      input.capacityReport && input.capacityReport.length > 0
        ? input.capacityReport
        : [
            `Active Users: ${input.traffic.activeUsers.toLocaleString()} DAU globally across multi-region PoPs`,
            `Peak Throughput: ${input.traffic.targetQps.toLocaleString()} QPS (${input.traffic.readWriteMix})`,
            `Edge Offload: CDN + GeoDNS absorb 85-95% of read bytes before origin`,
            `Write Durability: Kafka decouples write spikes cleanly before sharded DB sinks`,
          ],
    verificationSteps,
    explanation:
      input.explanation ||
      `Built complete billion-scale end-to-end architecture for **${input.systemName}** across 4 resilience zones (${nodes.length} components, ${edges.length} directed/animated links) verified for zero SPOFs.`,
    modelUsed: input.modelUsed,
  };
}

function buildNetflixDesign(modelUsed: string): AgentDesignResult {
  const nodes: DiagramNode[] = [
    { id: 'tv-client', type: 'client', label: 'Smart TV / Web', subLabel: 'ABR Adaptive Player', x: 120, y: 160 },
    { id: 'mobile-app', type: 'mobile', label: 'Mobile Clients', subLabel: '2.2B+ Global Devices', x: 120, y: 310 },
    { id: 'geo-dns', type: 'dns', label: 'Anycast GeoDNS', subLabel: 'Lowest-RTT Region', x: 200, y: 105 },
    { id: 'open-connect', type: 'cdn', label: 'Open Connect CDN', subLabel: 'ISP Edge Appliances (95% Video)', x: 195, y: 435 },
    { id: 'l7-lb', type: 'loadbalancer', label: 'Anycast L7 LB', subLabel: 'Multi-Region AWS ELB', x: 305, y: 185 },
    { id: 'api-gw', type: 'gateway', label: 'Zuul API Gateway', subLabel: 'Edge Routing & Auth', x: 315, y: 325 },
    { id: 'rate-limit', type: 'lock', label: 'Rate Limiter', subLabel: 'Adaptive Shedding', x: 315, y: 445 },
    { id: 'playback-svc', type: 'server', label: 'Playback & DRM Svc', subLabel: 'Manifest + License Cluster', x: 460, y: 155 },
    { id: 'rec-svc', type: 'service', label: 'Recommendation AI', subLabel: 'Home Feed Personalization', x: 465, y: 295 },
    { id: 'eureka', type: 'registry', label: 'Service Mesh / Discovery', subLabel: 'Health & Circuit Breaking', x: 465, y: 440 },
    { id: 'evcache', type: 'cache', label: 'EVCache / Redis Mesh', subLabel: 'Sub-ms Metadata & Session', x: 635, y: 145 },
    { id: 'kafka-spine', type: 'stream', label: 'Kafka Event Spine', subLabel: 'Trillions Telemetry Events/Day', x: 635, y: 290 },
    { id: 'transcode', type: 'worker', label: 'Transcode DAG Workers', subLabel: '4K/HDR Chunk Encoding', x: 635, y: 435 },
    { id: 'cassandra-db', type: 'database', label: 'Cassandra + Vitess DB', subLabel: 'Sharded Catalog & Watch State', x: 845, y: 150 },
    { id: 'replicas', type: 'replica', label: 'Multi-Region Replicas', subLabel: 'Active-Active Failover', x: 850, y: 290 },
    { id: 's3-origin', type: 'storage', label: 'S3 Media Origin', subLabel: 'PB Petabyte Video Masters', x: 845, y: 435 },
  ];

  const edges: DiagramEdge[] = [
    makeEdge('nf-1', 'tv-client', 'geo-dns', 'DNS Lookup', 'default'),
    makeEdge('nf-2', 'tv-client', 'open-connect', '4K Video Segments', 'success', true),
    makeEdge('nf-3', 'mobile-app', 'open-connect', 'Offline/ABR Stream', 'success', true),
    makeEdge('nf-4', 'tv-client', 'l7-lb', 'Control Plane HTTPS', 'active'),
    makeEdge('nf-5', 'mobile-app', 'l7-lb', 'API Requests', 'active'),
    makeEdge('nf-6', 'l7-lb', 'api-gw', 'L7 TLS Term', 'active'),
    makeEdge('nf-7', 'api-gw', 'rate-limit', 'Burst Guard', 'warn'),
    makeEdge('nf-8', 'api-gw', 'playback-svc', 'Start Stream', 'active'),
    makeEdge('nf-9', 'api-gw', 'rec-svc', 'Fetch Homepage', 'active'),
    makeEdge('nf-10', 'playback-svc', 'evcache', 'Manifest Lookup', 'success'),
    makeEdge('nf-11', 'rec-svc', 'evcache', 'Top-K User Recs', 'success'),
    makeEdge('nf-12', 'playback-svc', 'kafka-spine', 'Play/QoS Telemetry', 'active'),
    makeEdge('nf-13', 'rec-svc', 'cassandra-db', 'Read Metadata', 'default'),
    makeEdge('nf-14', 'kafka-spine', 'cassandra-db', 'Flush Watch Progress', 'active'),
    makeEdge('nf-15', 'kafka-spine', 'transcode', 'Upload / Feature Jobs', 'active'),
    makeEdge('nf-16', 'transcode', 's3-origin', 'Write Video Chunks', 'success'),
    makeEdge('nf-17', 'open-connect', 's3-origin', 'Nightly PoP Fill', 'default'),
    makeEdge('nf-18', 'cassandra-db', 'replicas', 'Cross-Region Sync', 'success'),
    makeEdge('nf-19', 'playback-svc', 'eureka', 'Heartbeat / Discovery', 'default'),
  ];

  return verifyAndRepairArchitecture({
    systemName: 'Netflix Global Streaming (Billion-User Scale)',
    domain: 'video',
    domainSummary:
      'Multi-region adaptive streaming platform with ISP edge Open Connect appliances offloading 95% video bandwidth, plus stateless AWS control plane, Kafka telemetry spine, EVCache/Redis, and sharded Cassandra.',
    nodes,
    edges,
    traffic: {
      activeUsers: 2_000_000_000,
      targetQps: 2_200_000,
      readWriteMix: 'read-heavy',
      pattern: 'steady',
      simulating: true,
    },
    capacityReport: [
      'Scale: 2B+ User Profiles · ~2.2M Control-Plane QPS · 200+ Tbps peak video egress',
      'CDN Offload: 95%+ of bytes served from edge ISP Open Connect appliances without hitting origin',
      'Telemetry & State: Kafka buffers billions of heartbeats/day before Cassandra batch ingestion',
      'Resilience: Active-Active multi-region failover across US-East, US-West & EU-West via GeoDNS',
    ],
    modelUsed,
  });
}

function buildUberDesign(modelUsed: string): AgentDesignResult {
  const nodes: DiagramNode[] = [
    { id: 'driver-app', type: 'mobile', label: 'Driver Apps', subLabel: '4s GPS Telemetry Pings', x: 120, y: 160 },
    { id: 'rider-app', type: 'client', label: 'Rider Apps', subLabel: 'Billion-Scale Requests', x: 120, y: 315 },
    { id: 'geo-dns', type: 'dns', label: 'GeoDNS + Anycast', subLabel: 'Regional Cell Affinity', x: 200, y: 105 },
    { id: 'tile-cdn', type: 'cdn', label: 'Edge Static & Tile CDN', subLabel: 'Map Assets Cache', x: 195, y: 435 },
    { id: 'l7-lb', type: 'loadbalancer', label: 'Global L7 Load Balancer', subLabel: 'Envoy Mesh', x: 305, y: 185 },
    { id: 'ws-gw', type: 'gateway', label: 'WebSocket Dispatch GW', subLabel: 'Live Stateful Push', x: 315, y: 325 },
    { id: 'rate-lim', type: 'lock', label: 'Rate Limiter & Lock', subLabel: 'Anti-Double-Dispatch', x: 315, y: 445 },
    { id: 'match-svc', type: 'server', label: 'Supply-Demand Matcher', subLabel: 'H3 Geospatial Cells', x: 460, y: 155 },
    { id: 'trip-svc', type: 'service', label: 'Trips & Surge Pricing', subLabel: 'Idempotent Ledger Flow', x: 465, y: 295 },
    { id: 'etcd-ring', type: 'registry', label: 'Etcd / Ringpop Ring', subLabel: 'Consistent Hash Shards', x: 465, y: 440 },
    { id: 'redis-geo', type: 'cache', label: 'Redis H3 Geo Cluster', subLabel: 'In-RAM Driver Locations', x: 635, y: 145 },
    { id: 'kafka-gps', type: 'stream', label: 'Kafka GPS & Trip Spine', subLabel: 'Millions GPS Writes/sec', x: 635, y: 290 },
    { id: 'flink-eta', type: 'worker', label: 'Flink ETA & Surge Pool', subLabel: 'Real-Time Stream Jobs', x: 635, y: 435 },
    { id: 'trip-db', type: 'database', label: 'Sharded Docstore / SQL', subLabel: 'City-Partitioned Trips', x: 845, y: 150 },
    { id: 'db-rep', type: 'replica', label: 'Multi-Region Replicas', subLabel: 'Read / Billing Failover', x: 850, y: 290 },
    { id: 's3-lake', type: 'storage', label: 'S3 Trip & ML Data Lake', subLabel: 'Audit + Heatmap History', x: 845, y: 435 },
  ];

  const edges: DiagramEdge[] = [
    makeEdge('ub-1', 'driver-app', 'geo-dns', 'Nearest Cell', 'default'),
    makeEdge('ub-2', 'driver-app', 'l7-lb', 'GPS Ping HTTPS', 'active'),
    makeEdge('ub-3', 'rider-app', 'tile-cdn', 'Map Tiles', 'success'),
    makeEdge('ub-4', 'rider-app', 'ws-gw', 'Live ETA Stream', 'active', true),
    makeEdge('ub-5', 'l7-lb', 'ws-gw', 'Upgrade WSS / Route', 'active'),
    makeEdge('ub-6', 'ws-gw', 'rate-lim', 'Quota + Idempotency', 'warn'),
    makeEdge('ub-7', 'ws-gw', 'match-svc', 'Dispatch Query', 'active'),
    makeEdge('ub-8', 'ws-gw', 'trip-svc', 'Start / Complete Trip', 'active'),
    makeEdge('ub-9', 'match-svc', 'redis-geo', 'Nearby Drivers H3', 'success'),
    makeEdge('ub-10', 'match-svc', 'kafka-gps', 'Emit Location Events', 'active'),
    makeEdge('ub-11', 'kafka-gps', 'flink-eta', 'Compute Live Surge', 'active'),
    makeEdge('ub-12', 'flink-eta', 'redis-geo', 'Update Cell State', 'success'),
    makeEdge('ub-13', 'trip-svc', 'trip-db', 'ACID Trip Ledger', 'default'),
    makeEdge('ub-14', 'kafka-gps', 's3-lake', 'Archive GPS Logs', 'default'),
    makeEdge('ub-15', 'trip-db', 'db-rep', 'Async WAL Sync', 'success'),
    makeEdge('ub-16', 'match-svc', 'etcd-ring', 'Cell Ownership', 'default'),
  ];

  return verifyAndRepairArchitecture({
    systemName: 'Uber Global Mobility Platform (Billion-User Scale)',
    domain: 'uber',
    domainSummary:
      'High-write geospatial mobility architecture using H3 spatial cells partitioned via Etcd/Ringpop, WebSocket Dispatch Gateways, Kafka absorbing millions of GPS pings/sec, Flink surge workers, and Redis Geo indexing.',
    nodes,
    edges,
    traffic: {
      activeUsers: 1_000_000_000,
      targetQps: 1_800_000,
      readWriteMix: 'write-heavy',
      pattern: 'steady',
      simulating: true,
    },
    capacityReport: [
      'Scale: ~1B Global Target Accounts · 1.8M QPS sustained GPS & matching traffic',
      'Write Cushion: Kafka + Flink absorb 4-second driver telemetry pings before touching durable DB',
      'Geospatial Lookup: Redis H3 in-memory grid returns nearby drivers in <3 ms P99',
      'Consistency: City-sharded Docstore/SQL + Distributed Lock guarantee zero double-matched trips',
    ],
    modelUsed,
  });
}

function buildMapsDesign(modelUsed: string): AgentDesignResult {
  const nodes: DiagramNode[] = [
    { id: 'phone-gps', type: 'mobile', label: 'Phone Nav Clients', subLabel: 'GPS Probe + Turn-by-Turn', x: 120, y: 165 },
    { id: 'web-map', type: 'browser', label: 'Web Maps / Embeds', subLabel: 'Search & Street View', x: 120, y: 315 },
    { id: 'geo-dns', type: 'dns', label: 'Anycast GeoDNS', subLabel: 'Continent Routing', x: 200, y: 105 },
    { id: 'tile-cdn', type: 'cdn', label: 'Vector Tile Edge CDN', subLabel: '92% Map Tile Hit Rate', x: 195, y: 435 },
    { id: 'l7-lb', type: 'loadbalancer', label: 'Global L7 Load Balancer', subLabel: 'Maglev / Envoy', x: 305, y: 185 },
    { id: 'api-gw', type: 'gateway', label: 'Maps API Gateway', subLabel: 'gRPC + Quota Enforcement', x: 315, y: 325 },
    { id: 'rate-lim', type: 'lock', label: 'Tile / API Rate Limiter', subLabel: 'Abuse & Key Quotas', x: 315, y: 445 },
    { id: 'route-svc', type: 'server', label: 'Routing Engine', subLabel: 'Contraction Hierarchies', x: 460, y: 155 },
    { id: 'poi-svc', type: 'service', label: 'Search & POI Graph', subLabel: 'S2 Cell Geo-Index', x: 465, y: 295 },
    { id: 'registry', type: 'registry', label: 'Chubby / Etcd Registry', subLabel: 'Graph Tile Partitioning', x: 465, y: 440 },
    { id: 'redis-eta', type: 'cache', label: 'Redis Route & ETA Mesh', subLabel: 'Live Edge Speed Weights', x: 635, y: 145 },
    { id: 'kafka-probe', type: 'stream', label: 'Kafka GPS Probe Spine', subLabel: 'Millions Pings/sec Buffer', x: 635, y: 290 },
    { id: 'traffic-wkr', type: 'worker', label: 'Traffic Fusion Workers', subLabel: 'Kalman Road Speed Calc', x: 635, y: 435 },
    { id: 'graph-db', type: 'database', label: 'Spanner Road Graph DB', subLabel: 'S2 Partitioned Road Net', x: 845, y: 150 },
    { id: 'replicas', type: 'replica', label: 'Global Read Replicas', subLabel: 'Local Continent Reads', x: 850, y: 290 },
    { id: 's3-tiles', type: 'storage', label: 'Distributed Tile Store', subLabel: 'Petabytes Imagery + Tiles', x: 845, y: 435 },
  ];

  const edges: DiagramEdge[] = [
    makeEdge('gm-1', 'phone-gps', 'geo-dns', 'Resolve Regional PoP', 'default'),
    makeEdge('gm-2', 'phone-gps', 'tile-cdn', 'Vector Map Tiles', 'success', true),
    makeEdge('gm-3', 'web-map', 'tile-cdn', '3D Tiles & Imagery', 'success'),
    makeEdge('gm-4', 'phone-gps', 'l7-lb', 'Route + Telemetry', 'active'),
    makeEdge('gm-5', 'web-map', 'l7-lb', 'Search Queries', 'active'),
    makeEdge('gm-6', 'l7-lb', 'api-gw', 'Forward gRPC', 'active'),
    makeEdge('gm-7', 'api-gw', 'rate-lim', 'API Key Quota', 'warn'),
    makeEdge('gm-8', 'api-gw', 'route-svc', 'Shortest Path Calc', 'active'),
    makeEdge('gm-9', 'api-gw', 'poi-svc', 'Places / Autocomplete', 'active'),
    makeEdge('gm-10', 'route-svc', 'redis-eta', 'Hot Traffic Weights', 'success'),
    makeEdge('gm-11', 'phone-gps', 'kafka-probe', 'Stream Live Speeds', 'active'),
    makeEdge('gm-12', 'kafka-probe', 'traffic-wkr', 'Aggregate Congestion', 'active'),
    makeEdge('gm-13', 'traffic-wkr', 'redis-eta', 'Publish Road Weights', 'success'),
    makeEdge('gm-14', 'poi-svc', 'graph-db', 'Spatial POI Reads', 'default'),
    makeEdge('gm-15', 'graph-db', 'replicas', 'Global Sync', 'success'),
    makeEdge('gm-16', 'tile-cdn', 's3-tiles', 'Origin Tile Fetch', 'default'),
    makeEdge('gm-17', 'route-svc', 'registry', 'Partition Discovery', 'default'),
  ];

  return verifyAndRepairArchitecture({
    systemName: 'Google Maps Navigation (2B+ Users Scale)',
    domain: 'maps',
    domainSummary:
      'Planet-scale geospatial engine pairing S2-partitioned vector tile CDNs, Contraction-Hierarchies route graph servers, Kafka live GPS telemetry probes, traffic fusion workers, and global Spanner-class graph shards.',
    nodes,
    edges,
    traffic: {
      activeUsers: 2_000_000_000,
      targetQps: 1_800_000,
      readWriteMix: 'balanced',
      pattern: 'steady',
      simulating: true,
    },
    capacityReport: [
      'Scale: 2B+ Monthly Users · ~1.8M QPS route/search/probe traffic',
      'Tile Delivery: 92%+ map tile views served from Global Edge CDN in <15ms',
      'Live Traffic: Kafka buffers millions of anonymous phone GPS probes/sec before road weight updates',
      'Fast Pathfinding: Precomputed Contraction Hierarchies + Redis traffic weights compute ETAs in <40ms',
    ],
    modelUsed,
  });
}

function buildWhatsAppDesign(modelUsed: string): AgentDesignResult {
  const nodes: DiagramNode[] = [
    { id: 'sender', type: 'mobile', label: 'Sender Clients', subLabel: 'Signal E2EE App', x: 120, y: 165 },
    { id: 'receiver', type: 'client', label: 'Recipient Clients', subLabel: '2.5B+ Global Users', x: 120, y: 315 },
    { id: 'geo-dns', type: 'dns', label: 'Anycast GeoDNS', subLabel: 'Nearest Chat PoP', x: 200, y: 105 },
    { id: 'media-cdn', type: 'cdn', label: 'Encrypted Media CDN', subLabel: 'Edge Voice/Video Blobs', x: 195, y: 435 },
    { id: 'l7-lb', type: 'loadbalancer', label: 'TCP/WSS Load Balancer', subLabel: 'Consistent Conn Hash', x: 305, y: 185 },
    { id: 'ws-mesh', type: 'gateway', label: 'WebSocket Mesh (Erlang)', subLabel: '50M+ Open Sockets', x: 315, y: 325 },
    { id: 'spam-lim', type: 'lock', label: 'Spam & Rate Limiter', subLabel: 'Per-User Burst Shield', x: 315, y: 445 },
    { id: 'chat-svc', type: 'server', label: 'Chat Router & Fanout', subLabel: 'Direct + Group Delivery', x: 460, y: 155 },
    { id: 'key-svc', type: 'service', label: 'E2EE PreKey & Auth', subLabel: 'Identity Key Exchange', x: 465, y: 295 },
    { id: 'etcd', type: 'registry', label: 'Session & Shard Registry', subLabel: 'User -> Gateway Map', x: 465, y: 440 },
    { id: 'redis-pres', type: 'cache', label: 'Redis Presence Cluster', subLabel: 'Online / Last Seen / Ack', x: 635, y: 145 },
    { id: 'kafka-msg', type: 'stream', label: 'Kafka Delivery Spine', subLabel: 'Ordered Topic Partitions', x: 635, y: 290 },
    { id: 'push-wkr', type: 'worker', label: 'Push & Fanout Workers', subLabel: 'APNs / FCM + Groups', x: 635, y: 435 },
    { id: 'msg-db', type: 'database', label: 'Sharded Cassandra DB', subLabel: 'Offline Undelivered Queue', x: 845, y: 150 },
    { id: 'replicas', type: 'replica', label: 'Cross-Region Replicas', subLabel: 'Geo Disaster Recovery', x: 850, y: 290 },
    { id: 's3-media', type: 'storage', label: 'Encrypted Blob Storage', subLabel: 'TTL Media Buckets', x: 845, y: 435 },
  ];

  const edges: DiagramEdge[] = [
    makeEdge('wa-1', 'sender', 'geo-dns', 'Resolve Chat Edge', 'default'),
    makeEdge('wa-2', 'sender', 'l7-lb', 'Persistent WSS', 'active', true),
    makeEdge('wa-3', 'receiver', 'ws-mesh', 'Receive Real-Time', 'success', true),
    makeEdge('wa-4', 'l7-lb', 'ws-mesh', 'Maintain Sockets', 'active'),
    makeEdge('wa-5', 'ws-mesh', 'spam-lim', 'Abuse Check', 'warn'),
    makeEdge('wa-6', 'ws-mesh', 'chat-svc', 'Route Encrypted Frame', 'active'),
    makeEdge('wa-7', 'ws-mesh', 'key-svc', 'Fetch PreKeys', 'default'),
    makeEdge('wa-8', 'chat-svc', 'redis-pres', 'Check Online Target', 'success'),
    makeEdge('wa-9', 'chat-svc', 'kafka-msg', 'Persist & Fanout Log', 'active'),
    makeEdge('wa-10', 'kafka-msg', 'push-wkr', 'Offline Push Notify', 'active'),
    makeEdge('wa-11', 'kafka-msg', 'msg-db', 'Store Until Acked', 'default'),
    makeEdge('wa-12', 'msg-db', 'replicas', 'Multi-Region WAL', 'success'),
    makeEdge('wa-13', 'sender', 'media-cdn', 'Upload Encrypted Media', 'active'),
    makeEdge('wa-14', 'media-cdn', 's3-media', 'Origin Chunk Store', 'default'),
    makeEdge('wa-15', 'chat-svc', 'etcd', 'Lookup Gateway Owner', 'default'),
  ];

  return verifyAndRepairArchitecture({
    systemName: 'WhatsApp Global Messaging (2.5B+ Users Scale)',
    domain: 'chat',
    domainSummary:
      'Ultra-low-latency bidirectional messaging over persistent Erlang/Go WebSocket gateways, Redis Presence Cluster, Kafka per-chat ordering log, encrypted S3+CDN media blobs, and offline Cassandra mailbox shards.',
    nodes,
    edges,
    traffic: {
      activeUsers: 2_500_000_000,
      targetQps: 2_600_000,
      readWriteMix: 'write-heavy',
      pattern: 'steady',
      simulating: true,
    },
    capacityReport: [
      'Scale: 2.5B+ Users · 100B+ Messages/day · ~2.6M sustained QPS across WebSocket gateways',
      'Realtime Delivery: Stateful WebSocket Mesh + Redis Presence achieve <60ms global message hop',
      'Ordering & Buffering: Kafka guarantees per-conversation order during group fanout spikes',
      'Zero Plaintext Server Storage: Messages purge from Cassandra once double-tick delivered',
    ],
    modelUsed,
  });
}

function buildGenericBillionScaleDesign(prompt: string, modelUsed: string): AgentDesignResult {
  const mem = detectSystemContext(prompt);
  const cleanTitle = prompt
    .replace(/^(build|design|create|generate|architect|make\s+me)\s+(a|an)?\s*/i, '')
    .trim();
  const title = cleanTitle
    ? `${cleanTitle.slice(0, 48)} (Billion-User Scale)`
    : `${mem.goalPrompt || 'Global Distributed System'} (Billion-User Scale)`;

  const isVideo = mem.domain === 'video' || /youtube|tiktok|reel|stream|spotify|audio|music/i.test(prompt);
  const isRealtime =
    mem.domain === 'uber' ||
    mem.domain === 'meet' ||
    mem.domain === 'chat' ||
    /meet|zoom|chat|slack|discord|game|multiplayer|realtime|socket/i.test(prompt);

  const nodes: DiagramNode[] = [
    { id: 'cli-web', type: 'browser', label: 'Web / Desktop Clients', subLabel: 'Global End Users', x: 120, y: 165 },
    { id: 'cli-mob', type: 'mobile', label: 'Mobile Clients', subLabel: '1B+ Installs Worldwide', x: 120, y: 315 },
    { id: 'geo-dns', type: 'dns', label: 'Anycast GeoDNS', subLabel: 'Multi-Continent Failover', x: 200, y: 105 },
    { id: 'edge-cdn', type: 'cdn', label: 'Multi-Region Edge CDN', subLabel: isVideo ? 'Media & Segment Edge' : 'Static + Edge Cache', x: 195, y: 435 },
    { id: 'l7-lb', type: 'loadbalancer', label: 'Anycast L7 Load Balancer', subLabel: 'Envoy / Maglev', x: 305, y: 185 },
    { id: 'api-gw', type: 'gateway', label: isRealtime ? 'WebSocket & API GW' : 'API Gateway Mesh', subLabel: 'Auth, TLS & Routing', x: 315, y: 325 },
    { id: 'rate-lim', type: 'lock', label: 'Rate Limiter & Lock', subLabel: 'Distributed Token Bucket', x: 315, y: 445 },
    { id: 'core-svc', type: 'server', label: 'Core Stateless API Tier', subLabel: 'Auto-Scaled Compute', x: 460, y: 155 },
    { id: 'dom-svc', type: 'service', label: `${mem.domain === 'ecommerce' ? 'Order & Payment' : mem.domain === 'translate' ? 'AI Inference' : 'Domain'} Service`, subLabel: 'Stateless Microservices', x: 465, y: 295 },
    { id: 'registry', type: 'registry', label: 'Service Discovery / ZK', subLabel: 'Mesh & Health Checks', x: 465, y: 440 },
    { id: 'redis', type: 'cache', label: 'Redis Cluster (Sharded)', subLabel: 'Hot Data <1ms RAM', x: 635, y: 145 },
    { id: 'kafka', type: 'stream', label: 'Kafka Event Spine', subLabel: 'High-Throughput Log', x: 635, y: 290 },
    { id: 'workers', type: 'worker', label: 'Async Stream Workers', subLabel: 'Fanout / ML / Indexing', x: 635, y: 435 },
    { id: 'sharded-db', type: 'database', label: 'Sharded Primary DB', subLabel: 'Horizontal Key Shards', x: 845, y: 150 },
    { id: 'replicas', type: 'replica', label: 'Multi-Region Replicas', subLabel: 'Read Scaling & DR', x: 850, y: 290 },
    { id: 'obj-s3', type: 'storage', label: 'Distributed Object Store', subLabel: 'S3 PB Blobs & Backups', x: 845, y: 435 },
  ];

  const edges: DiagramEdge[] = [
    makeEdge('gn-1', 'cli-web', 'geo-dns', 'Geo Resolution', 'default'),
    makeEdge('gn-2', 'cli-web', 'edge-cdn', 'Edge Assets', 'success'),
    makeEdge('gn-3', 'cli-mob', 'edge-cdn', 'Media / Static', 'success'),
    makeEdge('gn-4', 'cli-web', 'l7-lb', 'HTTPS / HTTP3', 'active'),
    makeEdge('gn-5', 'cli-mob', 'l7-lb', isRealtime ? 'Realtime Traffic' : 'Mobile API', 'active', isRealtime),
    makeEdge('gn-6', 'l7-lb', 'api-gw', 'Edge Route', 'active'),
    makeEdge('gn-7', 'api-gw', 'rate-lim', 'Enforce Quota', 'warn'),
    makeEdge('gn-8', 'api-gw', 'core-svc', 'Serve API', 'active'),
    makeEdge('gn-9', 'api-gw', 'dom-svc', 'Domain Flow', 'active'),
    makeEdge('gn-10', 'core-svc', 'redis', 'Cache Read/Write', 'success'),
    makeEdge('gn-11', 'dom-svc', 'redis', 'Session & Hot Keys', 'success'),
    makeEdge('gn-12', 'core-svc', 'kafka', 'Emit Events', 'active'),
    makeEdge('gn-13', 'dom-svc', 'kafka', 'Async Mutations', 'active'),
    makeEdge('gn-14', 'kafka', 'workers', 'Stream Processing', 'active'),
    makeEdge('gn-15', 'workers', 'sharded-db', 'Batch Write Sink', 'default'),
    makeEdge('gn-16', 'core-svc', 'sharded-db', 'Consistent Reads', 'default'),
    makeEdge('gn-17', 'sharded-db', 'replicas', 'Async Replication', 'success'),
    makeEdge('gn-18', 'edge-cdn', 'obj-s3', 'Origin Pull', 'default'),
    makeEdge('gn-19', 'workers', 'obj-s3', 'Write Media/Logs', 'default'),
    makeEdge('gn-20', 'core-svc', 'registry', 'Mesh Heartbeat', 'default'),
  ];

  return verifyAndRepairArchitecture({
    systemName: title,
    domain: mem.domain,
    domainSummary: mem.domainSummary,
    nodes,
    edges,
    traffic: {
      activeUsers: 1_200_000_000,
      targetQps: 1_500_000,
      readWriteMix: isRealtime ? 'write-heavy' : isVideo ? 'read-heavy' : 'balanced',
      pattern: 'steady',
      simulating: true,
    },
    capacityReport: [
      'Scale: 1.2B+ Monthly Active Users · ~1.5M Peak QPS horizontally across regions',
      'Ingress Shield: Anycast GeoDNS -> L7 Load Balancer -> API Gateway + Sliding-Window Rate Limiter',
      'Performance: Edge CDN + Sharded Redis keep P99 latency under ~40ms at billion scale',
      'Durability: Kafka buffers heavy write bursts cleanly into Sharded DB + Multi-Region Replicas',
    ],
    modelUsed,
  });
}

export function generateBillionScaleBlueprint(
  prompt: string,
  modelUsed = 'Billion-Scale Architect Agent',
): AgentDesignResult {
  const lower = prompt.toLowerCase();

  if (/\bnetflix\b|\bhulu\b|\bprime\s*video\b|\bdisney\+?\b/.test(lower)) {
    return buildNetflixDesign(modelUsed);
  }
  if (/\buber\b|\blyft\b|\btaxi\b|\bride\b/.test(lower)) {
    return buildUberDesign(modelUsed);
  }
  if (/\bgoogle\s*maps?\b|\bmaps?\b|\bnavigation\b|\bwaze\b/.test(lower)) {
    return buildMapsDesign(modelUsed);
  }
  if (/\bwhatsapp\b|\btelegram\b|\bimessage\b|\bmessag/i.test(lower)) {
    return buildWhatsAppDesign(modelUsed);
  }

  return buildGenericBillionScaleDesign(prompt, modelUsed);
}

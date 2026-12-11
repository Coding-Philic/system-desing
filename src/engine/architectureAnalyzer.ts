import type { DiagramEdge, DiagramNode, NodeKind } from '@/types/scene';
import type {
  AnalysisResult,
  ChecklistItem,
  MentorAlert,
  MentorMemory,
  SystemDomain,
  TrafficProfile,
} from '@/types/studio';

interface DomainBlueprint {
  domain: SystemDomain;
  label: string;
  summary: string;
  keywords: string[];
  requirements: Omit<ChecklistItem, 'satisfied'>[];
}

const DOMAIN_BLUEPRINTS: DomainBlueprint[] = [
  {
    domain: 'maps',
    label: 'Google Maps / Real-Time Navigation',
    summary:
      'High-frequency GPS location ingestion, geospatial route calculation, map tile CDN delivery, and real-time traffic ETA updates.',
    keywords: ['google map', 'maps', 'navigation', 'gps', 'geo', 'location tracking'],
    requirements: [
      {
        id: 'lb',
        label: 'Load Balancer / API Gateway',
        kindHint: 'loadbalancer',
        reason: 'Routes millions of map search & route requests without single-node saturation.',
      },
      {
        id: 'stream',
        label: 'Kafka / Event Stream',
        kindHint: 'stream',
        reason: 'Buffers massive concurrent GPS ping bursts from phones before DB/analytics ingestion.',
      },
      {
        id: 'cache',
        label: 'Redis Cache (ETA / Hot Routes)',
        kindHint: 'cache',
        reason: 'Serves popular routes & live traffic tiles in sub-millisecond RAM.',
      },
      {
        id: 'cdn',
        label: 'Edge CDN (Map Tiles)',
        kindHint: 'cdn',
        reason: 'Delivers static vector/raster map tiles globally close to users.',
      },
      {
        id: 'db',
        label: 'Geospatial / Graph Database',
        kindHint: 'database',
        reason: 'Stores road network graph, POIs, and spatial segments durably.',
      },
    ],
  },
  {
    domain: 'uber',
    label: 'Uber / Real-Time Ride Sharing',
    summary:
      'Continuous driver GPS telemetry, low-latency rider-driver geospatial matching, live trip tracking over WebSockets, and trip/payment durability.',
    keywords: ['uber', 'lyft', 'ride', 'cab', 'taxi', 'delivery', 'dispatch'],
    requirements: [
      {
        id: 'gw',
        label: 'WebSocket / API Gateway',
        kindHint: 'gateway',
        reason: 'Maintains live bidirectional connections for rider ETA & driver dispatch.',
      },
      {
        id: 'stream',
        label: 'Kafka Location Stream',
        kindHint: 'stream',
        reason: 'Absorbs millions of 4-second driver GPS updates without crashing databases.',
      },
      {
        id: 'cache',
        label: 'Redis Geo Index',
        kindHint: 'cache',
        reason: 'Indexes live driver lat/lng positions in RAM for instant nearby matching.',
      },
      {
        id: 'svc',
        label: 'Matching & Pricing Services',
        kindHint: 'server',
        reason: 'Runs stateless trip matching, surge pricing, and dispatch logic.',
      },
      {
        id: 'db',
        label: 'Trips & Ledger Database',
        kindHint: 'database',
        reason: 'Stores completed trips, riders, and ACID payment records.',
      },
    ],
  },
  {
    domain: 'translate',
    label: 'Google Translate / AI Translation Service',
    summary:
      'Low-latency text translation via edge/RAM caching, rate-limited API gateway, GPU ML inference workers, and async document batch queues.',
    keywords: ['translate', 'translator', 'language', 'nlp', 'dictionary'],
    requirements: [
      {
        id: 'gw',
        label: 'API Gateway / Rate Limiter',
        kindHint: 'gateway',
        reason: 'Protects expensive ML inference GPUs from burst abuse and scraping.',
      },
      {
        id: 'cache',
        label: 'Redis Phrase Cache',
        kindHint: 'cache',
        reason: 'Instant <2ms lookup for frequent phrases without calling GPU inference.',
      },
      {
        id: 'worker',
        label: 'ML Inference Workers',
        kindHint: 'worker',
        reason: 'Dedicated stateless model servers running neural translation.',
      },
      {
        id: 'queue',
        label: 'Async Queue (Document Jobs)',
        kindHint: 'queue',
        reason: 'Decouples large PDF/webpage translations from synchronous HTTP threads.',
      },
      {
        id: 'storage',
        label: 'Object Storage (Models / Docs)',
        kindHint: 'storage',
        reason: 'Stores large language model weights and uploaded documents.',
      },
    ],
  },
  {
    domain: 'meet',
    label: 'Google Meet / Video Conferencing',
    summary:
      'Real-time signaling WebSockets, low-latency SFU media relay servers, room state cache, and async recording storage.',
    keywords: ['google meet', 'zoom', 'video call', 'conferencing', 'webrtc', 'meet'],
    requirements: [
      {
        id: 'gw',
        label: 'Signaling Gateway (WebSockets)',
        kindHint: 'gateway',
        reason: 'Coordinates ICE/SDP negotiation, mute status, and chat messages.',
      },
      {
        id: 'sfu',
        label: 'Media SFU Servers',
        kindHint: 'server',
        reason: 'Selectively forwards multi-party WebRTC audio/video streams efficiently.',
      },
      {
        id: 'cache',
        label: 'Redis Room State Cache',
        kindHint: 'cache',
        reason: 'Tracks active participants and SFU node routing in RAM.',
      },
      {
        id: 'db',
        label: 'Meetings Metadata DB',
        kindHint: 'database',
        reason: 'Persists meeting IDs, permissions, and calendar metadata.',
      },
      {
        id: 'storage',
        label: 'Recording Storage / Async Queue',
        kindHint: 'storage',
        reason: 'Stores recorded calls and triggers async post-call processing.',
      },
    ],
  },
  {
    domain: 'chat',
    label: 'Real-Time Messaging (WhatsApp / Slack)',
    summary:
      'Persistent WebSocket gateways, message ordering streams/queues, wide-column chat storage, and Redis presence tracking.',
    keywords: ['chat', 'whatsapp', 'slack', 'discord', 'messaging'],
    requirements: [
      {
        id: 'gw',
        label: 'WebSocket Gateways',
        kindHint: 'gateway',
        reason: 'Holds open bidirectional connections for instant message push.',
      },
      {
        id: 'stream',
        label: 'Kafka / Message Queue',
        kindHint: 'stream',
        reason: 'Guarantees ordered message delivery and offline sync buffering.',
      },
      {
        id: 'cache',
        label: 'Redis Presence & Route Map',
        kindHint: 'cache',
        reason: 'Maps online users to WS gateways and tracks heartbeats.',
      },
      {
        id: 'db',
        label: 'Partitioned Message DB',
        kindHint: 'database',
        reason: 'Stores append-heavy conversation history durably.',
      },
    ],
  },
  {
    domain: 'feed',
    label: 'Social News Feed (Twitter / Instagram)',
    summary:
      'Hybrid push/pull timeline fan-out, async worker queues, Redis timeline caches, sharded posts DB, and CDN media delivery.',
    keywords: ['feed', 'twitter', 'instagram', 'social', 'timeline', 'tiktok'],
    requirements: [
      {
        id: 'lb',
        label: 'Load Balancer',
        kindHint: 'loadbalancer',
        reason: 'Distributes massive read/write traffic across stateless services.',
      },
      {
        id: 'cache',
        label: 'Redis Timeline Cache',
        kindHint: 'cache',
        reason: 'Serves pre-computed home feeds in O(1) RAM reads.',
      },
      {
        id: 'stream',
        label: 'Kafka / Fan-Out Queue',
        kindHint: 'stream',
        reason: 'Fans out new posts asynchronously to followers without blocking writers.',
      },
      {
        id: 'db',
        label: 'Posts & Graph Database',
        kindHint: 'database',
        reason: 'Stores canonical posts, users, and follow relationships.',
      },
      {
        id: 'cdn',
        label: 'Media CDN + S3 Storage',
        kindHint: 'cdn',
        reason: 'Offloads heavy images and videos globally.',
      },
    ],
  },
  {
    domain: 'video',
    label: 'Global Video Streaming (Netflix / YouTube)',
    summary:
      'ISP edge Open Connect CDN offloading 95% of bytes, adaptive bitrate (ABR) transcode DAG workers, Kafka viewing telemetry, EVCache/Redis, and sharded NoSQL + S3 masters.',
    keywords: ['netflix', 'youtube', 'video', 'hulu', 'prime', 'disney', 'streaming', 'twitch'],
    requirements: [
      {
        id: 'cdn',
        label: 'Edge CDN (Open Connect / Video PoPs)',
        kindHint: 'cdn',
        reason: 'Serves 90-95% of video segments at ISP edge without touching origin.',
      },
      {
        id: 'lb',
        label: 'Anycast L7 Load Balancer & Gateway',
        kindHint: 'loadbalancer',
        reason: 'Routes millions of playback manifest & recommendation requests globally.',
      },
      {
        id: 'cache',
        label: 'EVCache / Redis Cluster',
        kindHint: 'cache',
        reason: 'Caches hot home feeds, user watch state, and DRM keys in sub-ms RAM.',
      },
      {
        id: 'stream',
        label: 'Kafka Telemetry & Transcode Spine',
        kindHint: 'stream',
        reason: 'Ingests billions of QoS play events & dispatches encoding jobs without crashing DBs.',
      },
      {
        id: 'db',
        label: 'Sharded Catalog DB + S3 Origin',
        kindHint: 'database',
        reason: 'Stores watch history shards alongside durable object storage masters.',
      },
    ],
  },
  {
    domain: 'ecommerce',
    label: 'Global Commerce & Ledger (Amazon / Stripe)',
    summary:
      'Edge CDN storefront caching, idempotent rate-limited checkout gateway, distributed locks for inventory concurrency, Kafka order/payment sagas, and ACID sharded ledgers.',
    keywords: ['amazon', 'shopify', 'stripe', 'ecommerce', 'checkout', 'payment', 'cart', 'airbnb'],
    requirements: [
      {
        id: 'lb',
        label: 'API Gateway & Load Balancer',
        kindHint: 'loadbalancer',
        reason: 'Handles flash-sale surges across stateless checkout services.',
      },
      {
        id: 'cache',
        label: 'Redis Catalog & Inventory Lock',
        kindHint: 'cache',
        reason: 'Accelerates product catalog reads and coordinates inventory reservations.',
      },
      {
        id: 'stream',
        label: 'Kafka Order & Payment Saga Log',
        kindHint: 'stream',
        reason: 'Guarantees reliable async fulfillment, receipts, and payment retries.',
      },
      {
        id: 'db',
        label: 'ACID Orders & Ledger Database',
        kindHint: 'database',
        reason: 'Provides serializable payment & inventory durability with replicas.',
      },
    ],
  },
];

export function detectSystemContext(prompt: string): MentorMemory {
  const lower = prompt.trim().toLowerCase();
  const matched = DOMAIN_BLUEPRINTS.find((bp) =>
    bp.keywords.some((kw) => lower.includes(kw)),
  );

  if (matched) {
    return {
      goalPrompt: prompt.trim(),
      domain: matched.domain,
      capturedAt: new Date().toISOString(),
      domainSummary: `${matched.label}: ${matched.summary}`,
    };
  }

  return {
    goalPrompt: prompt.trim(),
    domain: 'custom',
    capturedAt: new Date().toISOString(),
    domainSummary: prompt.trim()
      ? `Custom Architecture ("${prompt.trim()}"): Scalable ingress, resilient stateless compute, low-latency caching, async buffering, and durable data storage.`
      : 'No system goal specified yet.',
  };
}

function getBlueprint(domain: SystemDomain): DomainBlueprint | undefined {
  return DOMAIN_BLUEPRINTS.find((b) => b.domain === domain);
}

function matchesKind(nodes: DiagramNode[], kindHint: NodeKind): boolean {
  return nodes.some((n) => {
    if (n.type === kindHint) return true;
    if (kindHint === 'loadbalancer' && n.type === 'gateway') return true;
    if (kindHint === 'gateway' && n.type === 'loadbalancer') return true;
    if (kindHint === 'stream' && n.type === 'queue') return true;
    if (kindHint === 'queue' && n.type === 'stream') return true;
    if (kindHint === 'worker' && (n.type === 'server' || n.type === 'service')) return true;
    if (kindHint === 'server' && (n.type === 'service' || n.type === 'worker')) return true;
    return false;
  });
}

export function analyzeArchitecture(
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  traffic: TrafficProfile,
  memory: MentorMemory,
): AnalysisResult {
  const effectiveQps =
    traffic.pattern === 'spike' ? traffic.targetQps * 3 : traffic.targetQps;
  const writeRatio =
    traffic.readWriteMix === 'write-heavy'
      ? 0.75
      : traffic.readWriteMix === 'balanced'
        ? 0.5
        : 0.15;
  const effectiveWriteQps = Math.round(effectiveQps * writeRatio);
  const effectiveReadQps = Math.round(effectiveQps * (1 - writeRatio));

  const blueprint = getBlueprint(memory.domain);
  const baseReqs = blueprint?.requirements ?? [
    {
      id: 'lb',
      label: 'Load Balancer / Gateway',
      kindHint: 'loadbalancer' as NodeKind,
      reason: 'Prevents single-server SPOF and distributes traffic evenly.',
    },
    {
      id: 'svc',
      label: 'Stateless App / Compute Tier',
      kindHint: 'server' as NodeKind,
      reason: 'Executes core API logic horizontally.',
    },
    {
      id: 'cache',
      label: 'Redis Cache',
      kindHint: 'cache' as NodeKind,
      reason: 'Absorbs hot reads to prevent database saturation.',
    },
    {
      id: 'stream',
      label: 'Kafka / Async Queue',
      kindHint: 'stream' as NodeKind,
      reason: 'Smooths write bursts and decouples heavy async workloads.',
    },
    {
      id: 'db',
      label: 'Primary Database',
      kindHint: 'database' as NodeKind,
      reason: 'Persists durable system state.',
    },
  ];

  const checklist: ChecklistItem[] = baseReqs.map((r) => ({
    ...r,
    satisfied: matchesKind(nodes, r.kindHint),
  }));

  const alerts: MentorAlert[] = [];
  const nodeStressMap: Record<
    string,
    { status: DiagramNode['status']; subLabel?: string }
  > = {};

  if (nodes.length === 0) {
    return {
      score: 0,
      status: 'empty',
      estimatedP99Ms: 0,
      effectiveWriteQps,
      effectiveReadQps,
      alerts: [
        {
          id: 'empty-canvas',
          severity: 'info',
          title: memory.goalPrompt
            ? `Goal Stored: ${memory.goalPrompt}`
            : 'Canvas Ready — Start Building',
          diagnosis: memory.goalPrompt
            ? `I have stored your goal ("${memory.goalPrompt}") in memory without auto-generating it. Add components from the palette to start designing.`
            : 'Tell the AI Mentor what system you want to design, or drag components onto the 3D canvas.',
          instruction:
            'Begin by placing a Client / Mobile App, Load Balancer, and Server, then connect them.',
          recommendedKind: 'client',
          affectedNodeIds: [],
        },
      ],
      checklist,
      nodeStressMap,
    };
  }

  const dbNodes = nodes.filter((n) => n.type === 'database' || n.type === 'replica');
  const computeNodes = nodes.filter(
    (n) => n.type === 'server' || n.type === 'service' || n.type === 'worker',
  );
  const clientNodes = nodes.filter(
    (n) => n.type === 'client' || n.type === 'browser' || n.type === 'mobile',
  );
  const lbNodes = nodes.filter(
    (n) => n.type === 'loadbalancer' || n.type === 'gateway',
  );
  const cacheNodes = nodes.filter((n) => n.type === 'cache');
  const asyncNodes = nodes.filter((n) => n.type === 'stream' || n.type === 'queue');

  // 1. Direct Client -> Database security & scalability anti-pattern
  for (const e of edges) {
    const fromN = nodes.find((n) => n.id === e.from);
    const toN = nodes.find((n) => n.id === e.to);
    if (
      fromN &&
      toN &&
      (fromN.type === 'client' || fromN.type === 'browser' || fromN.type === 'mobile') &&
      (toN.type === 'database' || toN.type === 'replica')
    ) {
      alerts.push({
        id: `direct-client-db-${e.id}`,
        severity: 'critical',
        title: 'Unsafe Direct Client -> Database Connection',
        diagnosis: `"${fromN.label}" connects straight to "${toN.label}", exposing database credentials and bypassing auth, rate limiting, and caching.`,
        instruction:
          'Delete this direct edge and route traffic through an API Gateway / Load Balancer -> App Server first.',
        affectedNodeIds: [fromN.id, toN.id],
        recommendedKind: 'server',
      });
      nodeStressMap[toN.id] = { status: 'down', subLabel: 'Exposed Direct Access!' };
    }

    // Check reversed data-flow direction (e.g. DB -> Server without Server -> DB)
    if (
      fromN &&
      toN &&
      (fromN.type === 'database' || fromN.type === 'replica') &&
      (toN.type === 'server' || toN.type === 'service' || toN.type === 'loadbalancer') &&
      !edges.some((rev) => rev.from === e.to && rev.to === e.from) &&
      !e.bidirectional
    ) {
      alerts.push({
        id: `reversed-dir-${e.id}`,
        severity: 'warning',
        title: `Reversed Flow Direction (${fromN.label} -> ${toN.label})`,
        diagnosis:
          'Data requests normally initiate from Compute/Clients toward Storage rather than Database initiating connections to Servers.',
        instruction:
          'Click the arrow and click "Flip" (or enable "2-Way") to set the correct request direction.',
        affectedNodeIds: [fromN.id, toN.id],
      });
    }
  }

  // 2. High Write Throughput / Real-Time Telemetry without Kafka / Message Queue
  const needsAsyncBuffer =
    effectiveWriteQps >= 1500 ||
    ((memory.domain === 'maps' ||
      memory.domain === 'uber' ||
      memory.domain === 'chat' ||
      memory.domain === 'feed') &&
      effectiveQps >= 800);

  if (dbNodes.length > 0 && asyncNodes.length === 0 && needsAsyncBuffer) {
    const targetDb = dbNodes[0];
    const domainHint =
      memory.domain === 'maps' || memory.domain === 'uber'
        ? 'live GPS / location updates'
        : memory.domain === 'translate'
          ? 'document batch jobs'
          : 'high-throughput writes';
    alerts.push({
      id: 'missing-kafka-stream',
      severity: 'critical',
      title: 'Database Crash Risk: Missing Kafka / Event Stream',
      diagnosis: `You are driving ~${effectiveWriteQps.toLocaleString()} write QPS (${domainHint}) without an asynchronous buffer. Concurrent bursts will exhaust ${targetDb.label} connections and crash your database.`,
      instruction:
        'Add a "Kafka / Event Stream" (or Queue) node between your App Servers and Database so bursts buffer safely and drain smoothly.',
      affectedNodeIds: [targetDb.id],
      recommendedKind: 'stream',
    });
    for (const db of dbNodes) {
      nodeStressMap[db.id] = {
        status: 'down',
        subLabel: `${effectiveWriteQps.toLocaleString()} wQPS Crash!`,
      };
    }
  }

  // 3. Missing Load Balancer / Single Server SPOF under load
  if (
    computeNodes.length > 0 &&
    lbNodes.length === 0 &&
    (effectiveQps >= 1000 || traffic.activeUsers >= 50_000)
  ) {
    alerts.push({
      id: 'missing-load-balancer',
      severity: 'critical',
      title: 'Single Point of Failure: Missing Load Balancer',
      diagnosis: `Traffic (${effectiveQps.toLocaleString()} QPS) hits compute without a Load Balancer or API Gateway—leaving zero horizontal distribution or failover.`,
      instruction:
        'Add a "Load Balancer" in front of at least 2 App Server nodes and connect Client -> Load Balancer -> Servers.',
      affectedNodeIds: computeNodes.map((n) => n.id),
      recommendedKind: 'loadbalancer',
    });
    for (const c of computeNodes) {
      nodeStressMap[c.id] = {
        status: effectiveQps >= 4000 ? 'down' : 'overloaded',
        subLabel: 'SPOF Overload!',
      };
    }
  } else if (computeNodes.length === 1 && effectiveQps >= 5000) {
    alerts.push({
      id: 'single-server-bottleneck',
      severity: 'warning',
      title: 'Compute Bottleneck: Only 1 Server Instance',
      diagnosis: `A single "${computeNodes[0].label}" cannot safely absorb ${effectiveQps.toLocaleString()} QPS without tail-latency spikes.`,
      instruction:
        'Duplicate or add a second Server node behind your Load Balancer to scale horizontally.',
      affectedNodeIds: [computeNodes[0].id],
      recommendedKind: 'server',
    });
    nodeStressMap[computeNodes[0].id] = {
      status: 'overloaded',
      subLabel: 'CPU 96%',
    };
  }

  // 4. Missing Redis Cache on Read-Heavy / High QPS
  if (dbNodes.length > 0 && cacheNodes.length === 0 && effectiveReadQps >= 1200) {
    alerts.push({
      id: 'missing-redis-cache',
      severity: effectiveReadQps >= 10_000 ? 'critical' : 'warning',
      title: 'High Read Latency: Missing Redis Cache',
      diagnosis: `${effectiveReadQps.toLocaleString()} read QPS is hammering ${dbNodes[0].label} directly from disk instead of RAM.`,
      instruction:
        'Add a "Redis Cache" node and connect your App Server to it (Cache-Aside) to absorb 80–95% of hot reads.',
      affectedNodeIds: dbNodes.map((d) => d.id),
      recommendedKind: 'cache',
    });
    for (const db of dbNodes) {
      if (!nodeStressMap[db.id]) {
        nodeStressMap[db.id] = {
          status: effectiveReadQps >= 10_000 ? 'overloaded' : 'degraded',
          subLabel: 'Uncached Reads!',
        };
      }
    }
  }

  // 5. Missing CDN for Maps / Feed / Translate / Global Scale
  if (
    !matchesKind(nodes, 'cdn') &&
    (memory.domain === 'maps' ||
      memory.domain === 'feed' ||
      memory.domain === 'video' ||
      traffic.activeUsers >= 1_000_000)
  ) {
    alerts.push({
      id: 'missing-cdn',
      severity: 'warning',
      title: 'High Global Latency: Missing Edge CDN',
      diagnosis: `Serving ${traffic.activeUsers.toLocaleString()} users globally without a CDN forces static assets/tiles across continents.`,
      instruction:
        'Add an "Edge CDN" node close to Clients to serve static tiles/media at <15ms.',
      affectedNodeIds: [],
      recommendedKind: 'cdn',
    });
  }

  // 6. Missing Persistent Database when Compute exists
  if (computeNodes.length > 0 && dbNodes.length === 0) {
    alerts.push({
      id: 'missing-database',
      severity: 'warning',
      title: 'No Durable Database Connected',
      diagnosis:
        'You have compute nodes without any persistent Database—restarts or crashes will lose system state.',
      instruction:
        'Add a "Primary DB" (3D Cylinder) or "Replica" and connect your Server/Stream to persist state.',
      affectedNodeIds: [],
      recommendedKind: 'database',
    });
  }

  // 6b. Billion-scale multi-region Read Replicas & Rate Limiter protection
  if (traffic.activeUsers >= 500_000_000 || effectiveQps >= 200_000) {
    if (!matchesKind(nodes, 'replica') && dbNodes.length > 0) {
      alerts.push({
        id: 'billion-missing-replica',
        severity: 'warning',
        title: 'Billion-Scale Risk: Missing Multi-Region Read Replicas',
        diagnosis: `At ${traffic.activeUsers.toLocaleString()} users & ${effectiveQps.toLocaleString()} QPS, a single primary database without regional read replicas introduces cross-continent tail latency and single-region failover risk.`,
        instruction:
          'Add a "Read Replica" node synced from your Primary DB for global reads and active-active failover.',
        affectedNodeIds: dbNodes.map((d) => d.id),
        recommendedKind: 'replica',
      });
    }
    if (!matchesKind(nodes, 'lock') && computeNodes.length > 0) {
      alerts.push({
        id: 'billion-missing-ratelimiter',
        severity: 'warning',
        title: 'Billion-Scale Protection: Missing Edge Rate Limiter',
        diagnosis:
          'Without distributed rate limiting / adaptive shedding at ingress, thundering-herd retries or DDoS bursts can cascade across microservices.',
        instruction:
          'Add a "Rate Limiter" (Lock/Token Bucket) behind your Load Balancer / API Gateway.',
        affectedNodeIds: [],
        recommendedKind: 'lock',
      });
    }
  }

  // 7. Orphans / Disconnected Nodes (if 2+ nodes exist)
  if (nodes.length >= 2) {
    const connected = new Set<string>();
    for (const e of edges) {
      connected.add(e.from);
      connected.add(e.to);
    }
    const orphans = nodes.filter((n) => !connected.has(n.id));
    if (orphans.length > 0) {
      alerts.push({
        id: 'orphan-nodes',
        severity: 'info',
        title: `${orphans.length} Disconnected Component${orphans.length > 1 ? 's' : ''}`,
        diagnosis: `${orphans.map((o) => o.label).join(', ')} ${orphans.length > 1 ? 'have' : 'has'} no incoming or outgoing arrows yet.`,
        instruction:
          'Use "Connect Edge" (or drag from a node’s + handle) to link every component into the flow.',
        affectedNodeIds: orphans.map((o) => o.id),
      });
    }
  }

  // 8. Missing Client / Entrypoint
  if (clientNodes.length === 0 && nodes.length >= 2) {
    alerts.push({
      id: 'missing-client',
      severity: 'info',
      title: 'Add a Client Entrypoint',
      diagnosis: 'Adding a Client Laptop or Mobile node helps clarify request ingress and direction.',
      instruction: 'Drop a "Client Laptop" or "Mobile" node and point an arrow to your Load Balancer/Gateway.',
      affectedNodeIds: [],
      recommendedKind: 'client',
    });
  }

  // Compute score & latency estimate
  const satisfiedCount = checklist.filter((c) => c.satisfied).length;
  const checklistPct = Math.round((satisfiedCount / Math.max(1, checklist.length)) * 55);
  const criticalCount = alerts.filter((a) => a.severity === 'critical').length;
  const warningCount = alerts.filter((a) => a.severity === 'warning').length;
  const edgeScore = edges.length >= Math.max(1, nodes.length - 1) ? 20 : 8;
  const resilienceBonus = Math.max(0, 25 - criticalCount * 15 - warningCount * 6);
  const score = Math.max(5, Math.min(100, checklistPct + edgeScore + resilienceBonus));

  const status: AnalysisResult['status'] =
    criticalCount > 0 ? 'crashing' : warningCount > 0 ? 'degraded' : 'healthy';

  const baseMs = cacheNodes.length > 0 ? 18 : 65;
  const estimatedP99Ms = Math.round(
    baseMs +
      criticalCount * 420 +
      warningCount * 95 +
      (effectiveQps > 10000 && lbNodes.length === 0 ? 900 : 0),
  );

  if (alerts.length === 0) {
    alerts.push({
      id: 'all-healthy',
      severity: 'success',
      title: 'Architecture Looking Solid!',
      diagnosis: `Your topology cleanly covers edge routing, horizontal compute, caching, async buffering, and durable storage at ${effectiveQps.toLocaleString()} QPS.`,
      instruction:
        'Try raising QPS or switching Traffic Mix to "Write-Heavy" / "Spike" to stress-test your design further!',
      affectedNodeIds: [],
    });
  }

  return {
    score,
    status,
    estimatedP99Ms,
    effectiveWriteQps,
    effectiveReadQps,
    alerts,
    checklist,
    nodeStressMap,
  };
}

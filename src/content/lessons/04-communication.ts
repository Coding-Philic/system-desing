import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS: Record<string, LessonContent> = {
  'rest-rpc-graphql': {
    slug: 'rest-rpc-graphql',
    steps: [
      step({
        step: 1,
        title: 'REST: Resource-Oriented HTTP APIs',
        summary: 'Model entities as URL nouns (/users/42/orders) using standard HTTP verbs.',
        paragraphs: [
          'REST treats resources as predictable URLs manipulated via GET (safe, cacheable), POST, PUT (idempotent replace), PATCH, and DELETE—leveraging decades of HTTP caching and CDN tooling.',
        ],
        nodes: [
          node('c', 'browser', 190, 265, 'REST Client'),
          node('api', 'server', 660, 265, 'REST API', { subLabel: 'GET /users/42/orders', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 'api', { label: 'JSON + HTTP 200', tone: 'success', bidirectional: true, packet: { color: 'res' } })],
      }),
      step({
        step: 2,
        title: 'REST Under-Fetching (N+1 Round Trips)',
        summary: 'Fetching User -> Posts -> Comments sequentially slows mobile screens.',
        paragraphs: [
          'When a mobile view needs data across three separate REST endpoints, the app waits on 3 sequential network round trips—painful on high-latency 4G networks.',
        ],
        nodes: [
          node('m', 'mobile', 170, 265, 'Mobile Client', { status: 'degraded' }),
          node('u', 'server', 660, 120, 'GET /users/42'),
          node('p', 'server', 660, 265, 'GET /posts?user=42'),
          node('cm', 'server', 660, 410, 'GET /comments?post=...'),
        ],
        edges: [
          edge('e1', 'm', 'u', { label: 'RTT #1', tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'm', 'p', { label: 'RTT #2', tone: 'warn', packet: { color: 'warn' } }),
          edge('e3', 'm', 'cm', { label: 'RTT #3', tone: 'warn', packet: { color: 'warn' } }),
        ],
      }),
      step({
        step: 3,
        title: 'REST Over-Fetching',
        summary: 'Generic endpoints return 45 fields when the card renders only 3.',
        paragraphs: [
          'One mobile card may only need author.name and avatar_url, yet GET /users/42 dumps 8 KB of bio, settings, and address JSON—wasting mobile bandwidth and JSON parse CPU.',
        ],
        nodes: [
          node('api', 'server', 220, 265, 'REST Endpoint (8 KB JSON)'),
          node('m', 'mobile', 700, 265, 'UI Uses Only 120 Bytes!', { status: 'degraded', highlighted: true }),
        ],
        edges: [edge('e1', 'api', 'm', { label: '98% Unused Fields', tone: 'warn', packet: { color: 'warn' } })],
      }),
      step({
        step: 4,
        title: 'RPC & gRPC Philosophy',
        summary: 'Call remote procedures directly (CreateOrder(req)) instead of REST nouns.',
        paragraphs: [
          'gRPC replaces textual JSON and URL path routing with strongly typed RPC methods defined in .proto interface contracts—generating client/server stubs in Go, Java, Python, and TypeScript.',
        ],
        code: {
          language: 'protobuf',
          title: 'Protobuf Service Contract',
          code: `service OrderService {\n  rpc CreateOrder (OrderRequest) returns (OrderReply);\n}\nmessage OrderRequest { int64 user_id = 1; string sku = 2; }`,
        },
        nodes: [
          node('svcA', 'service', 200, 265, 'Checkout Service'),
          node('svcB', 'service', 680, 265, 'gRPC OrderService', { subLabel: '.proto Typed Stub', highlighted: true }),
        ],
        edges: [edge('e1', 'svcA', 'svcB', { label: 'CreateOrder()', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 5,
        title: 'Protobuf Binary Wire Efficiency',
        summary: 'Tag-length-value binary encoding shrinks payloads 3x–7x vs JSON.',
        paragraphs: [
          'JSON repeats field names as ASCII text on every object. Protobuf encodes compact numeric field tags (1, 2) in binary—saving CPU serialization time and datacenter bandwidth.',
        ],
        nodes: [
          node('json', 'server', 250, 265, 'JSON (240 Bytes)', { subLabel: 'Slow Text Parse' }),
          node('pb', 'cache', 700, 265, 'Protobuf (38 Bytes)', { subLabel: '6x Smaller + Typed', highlighted: true }),
        ],
        edges: [],
        metrics: [{ label: 'Payload Size', value: '-84%', tone: 'good' }],
      }),
      step({
        step: 6,
        title: 'gRPC Over HTTP/2 Multiplexing & Streaming',
        summary: 'Send dozens of concurrent streams and bidirectional messages over 1 TCP connection.',
        paragraphs: [
          'Because gRPC runs atop HTTP/2, services keep long-lived multiplexed streams open—supporting unary calls, server streaming, client streaming, and bidirectional streaming.',
        ],
        nodes: [
          node('a', 'service', 200, 265, 'Client Service'),
          node('b', 'service', 680, 265, 'Server Stream (HTTP/2)', { highlighted: true }),
        ],
        edges: [edge('e1', 'a', 'b', { label: 'Multiplexed Bi-Di Streams', tone: 'success', bidirectional: true, packet: { color: 'res' } })],
      }),
      step({
        step: 7,
        title: 'GraphQL: Ask for Exact Fields in 1 Query',
        summary: 'Clients describe a typed data graph query; server returns exact shape.',
        paragraphs: [
          'GraphQL eliminates both over-fetching and under-fetching at the frontend edge: one POST /graphql call fetches user.name + top 3 posts + comment counts in a single network trip.',
        ],
        code: {
          language: 'graphql',
          title: 'Single-Roundtrip GraphQL Query',
          code: `query FeedCard {\n  user(id: "42") {\n    name\n    posts(limit: 3) { title commentCount }\n  }\n}`,
        },
        nodes: [
          node('m', 'mobile', 170, 265, 'Mobile App'),
          node('gql', 'gateway', 490, 265, 'GraphQL Gateway', { highlighted: true }),
          node('u', 'service', 810, 150, 'User Service'),
          node('p', 'service', 810, 380, 'Post Service'),
        ],
        edges: [
          edge('e1', 'm', 'gql', { label: '1 Query', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'gql', 'u', { tone: 'active' }),
          edge('e3', 'gql', 'p', { tone: 'active' }),
        ],
      }),
      step({
        step: 8,
        title: 'GraphQL Backend Danger: Resolver N+1 Queries',
        summary: 'Naive nested field resolvers hammer SQL with 1 + N queries unless batched.',
        paragraphs: [
          'Fetching 20 posts then resolving post.author per item triggers 21 separate DB queries! Wrapping resolvers with DataLoader coalesces those 20 IDs into 1 WHERE id IN (...) query.',
        ],
        nodes: [
          node('gql', 'gateway', 180, 265, 'GraphQL Resolver'),
          node('dl', 'cache', 490, 265, 'DataLoader Batcher', { subLabel: 'Coalesces 20 -> 1', highlighted: true }),
          node('db', 'database', 800, 265, 'Primary DB'),
        ],
        edges: [
          edge('e1', 'gql', 'dl', { label: '20 Author Lookups', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'dl', 'db', { label: '1x IN (...)', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 9,
        title: 'GraphQL Caching & Complexity Risks',
        summary: 'POST payloads bypass naive HTTP CDNs; deep cyclic queries threaten DoS.',
        paragraphs: [
          'Unlike REST GET URLs, GraphQL POST requests aren’t automatically CDN-cached without persisted queries. Gateways also enforce query depth and cost limits so attackers can’t nest 12 levels deep.',
        ],
        nodes: [
          node('att', 'attacker', 200, 265, 'Deep Cyclic Query'),
          node('gql', 'lock', 640, 265, 'Depth + Cost Guard', { subLabel: 'Max Depth = 5', highlighted: true }),
        ],
        edges: [edge('e1', 'att', 'gql', { label: 'Blocked!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 10,
        title: 'Production Pattern: Combine All Three',
        summary: 'Public REST + Frontend GraphQL BFF + Internal gRPC microservices.',
        paragraphs: [
          'Modern engineering teams pick per boundary: REST for external developer webhooks/APIs, GraphQL for rich mobile/web Backends-for-Frontends, and gRPC between internal backend services.',
        ],
        nodes: [
          node('ext', 'browser', 150, 170, 'Public Partners'),
          node('mob', 'mobile', 150, 360, 'Mobile / Web UI'),
          node('gw', 'gateway', 470, 265, 'REST + GraphQL Edge', { highlighted: true }),
          node('int', 'service', 800, 265, 'Internal gRPC Mesh'),
        ],
        edges: [
          edge('e1', 'ext', 'gw', { label: 'REST', tone: 'success' }),
          edge('e2', 'mob', 'gw', { label: 'GraphQL', tone: 'active' }),
          edge('e3', 'gw', 'int', { label: 'gRPC', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
    ],
  },

  'message-queues': {
    slug: 'message-queues',
    steps: [
      step({
        step: 1,
        title: 'Synchronous Blocking Chain Failure',
        summary: 'API threads stall waiting on slow PDF generation and SMTP email calls.',
        paragraphs: [
          'If POST /checkout synchronously inserts the order, generates a PDF receipt (1.5s), and waits on a third-party email API (2.5s), users wait 4 seconds and a minor traffic spike starves all web threads.',
        ],
        nodes: [
          node('c', 'browser', 140, 265, 'Checkout User'),
          node('api', 'server', 440, 265, 'API Blocked (4.2s)', { status: 'overloaded', highlighted: true }),
          node('mail', 'service', 780, 265, 'Slow SMTP / PDF', { status: 'degraded' }),
        ],
        edges: [edge('e1', 'c', 'api', { tone: 'error', packet: { color: 'err' } }), edge('e2', 'api', 'mail', { label: 'Blocks Thread!', tone: 'error' })],
      }),
      step({
        step: 2,
        title: 'Decoupling with an Asynchronous Message Queue',
        summary: 'Enqueue job in 3ms and immediately return 202 Accepted to the user.',
        paragraphs: [
          'Checkout saves the order to Postgres, pushes a lightweight SendReceipt job onto RabbitMQ/SQS, and returns 202 Accepted immediately—while background workers process slow side-effects.',
        ],
        nodes: [
          node('c', 'browser', 130, 265, 'User (Fast 20ms!)'),
          node('api', 'server', 390, 265, 'API Producer'),
          node('q', 'queue', 640, 265, 'Message Queue', { queueDepth: 25, highlighted: true }),
          node('w', 'worker', 880, 265, 'Worker Pool'),
        ],
        edges: [
          edge('e1', 'c', 'api', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'api', 'q', { label: 'Enqueue', tone: 'active', packet: { color: 'req' } }),
          edge('e3', 'q', 'w', { label: 'Consume', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Load Leveling (Absorbing Traffic Spikes)',
        summary: 'Queue buffers 10,000 burst jobs while workers drain at a steady, safe pace.',
        paragraphs: [
          'During flash sales, incoming request rate jumps 20x. Instead of crashing downstream databases, the queue absorbs the spike safely while workers process jobs steadily at maximum safe DB throughput.',
        ],
        nodes: [
          node('api', 'server', 170, 265, 'Flash Spike (10k/s)'),
          node('q', 'queue', 500, 265, 'Buffer Queue (82%)', { queueDepth: 82, status: 'degraded', highlighted: true }),
          node('w', 'worker', 820, 265, 'Steady Workers (500/s)', { status: 'healthy' }),
        ],
        edges: [
          edge('e1', 'api', 'q', { label: 'Burst In', tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'q', 'w', { label: 'Steady Out', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 4,
        title: 'Worker Crash & Visibility Timeout',
        summary: 'Unacknowledged jobs automatically return to the queue after timeout.',
        paragraphs: [
          'When Worker 1 pulls Job #88, the queue hides it for a Visibility Timeout (e.g., 30s). If Worker 1 dies mid-job without sending ACK, the timeout expires and Worker 2 receives Job #88 cleanly.',
        ],
        nodes: [
          node('q', 'queue', 200, 265, 'Queue (Timer: 30s)', { highlighted: true }),
          node('w1', 'worker', 660, 160, 'Worker 1 CRASHED!', { status: 'down' }),
          node('w2', 'worker', 660, 370, 'Worker 2 Retries #88', { status: 'healthy', highlighted: true }),
        ],
        edges: [
          edge('e1', 'q', 'w1', { label: 'No ACK', tone: 'error', dashed: true }),
          edge('e2', 'q', 'w2', { label: 'Redelivered!', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 5,
        title: 'At-Least-Once Delivery Requires Idempotent Consumers',
        summary: 'Slow workers can cause duplicate deliveries—guard writes with idempotency.',
        paragraphs: [
          'If Worker 1 simply took 35 seconds (longer than the 30s timeout) instead of crashing, BOTH Worker 1 and Worker 2 run Job #88! Checking a processed_jobs table or unique constraint prevents duplicate charges.',
        ],
        nodes: [
          node('w1', 'worker', 220, 170, 'Slow Worker 1'),
          node('w2', 'worker', 220, 360, 'Retry Worker 2'),
          node('db', 'lock', 700, 265, 'Idempotency Check', { subLabel: 'ON CONFLICT DO NOTHING', highlighted: true }),
        ],
        edges: [
          edge('e1', 'w1', 'db', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'w2', 'db', { label: 'Duplicate Ignored', tone: 'warn' }),
        ],
      }),
      step({
        step: 6,
        title: 'The Poison Pill Crash Loop',
        summary: 'One malformed message crashes every worker repeatedly forever.',
        paragraphs: [
          'If Job #99 has corrupt JSON that triggers an unhandled exception, it times out, returns to the front of the queue, and kills Worker 1, Worker 2, and Worker 3 in an endless loop!',
        ],
        nodes: [
          node('q', 'queue', 220, 265, 'Poison Job #99', { status: 'down' }),
          node('w', 'worker', 680, 265, 'Workers Crash-Looping!', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'q', 'w', { label: 'Retry 1..1000!', tone: 'error', bidirectional: true, packet: { color: 'err' } })],
      }),
      step({
        step: 7,
        title: 'Dead Letter Queue (DLQ)',
        summary: 'After max_receive_count = 3, isolate bad messages into a DLQ.',
        paragraphs: [
          'Configure a retry cap (e.g., 3 attempts). After 3 failures, the broker moves Job #99 automatically into a Dead Letter Queue—keeping healthy jobs flowing while engineers debug the poison message.',
        ],
        nodes: [
          node('q', 'queue', 180, 265, 'Main Queue'),
          node('w', 'worker', 490, 170, 'Healthy Workers', { status: 'healthy' }),
          node('dlq', 'storage', 780, 370, 'Dead Letter Queue', { subLabel: 'Job #99 Quarantined', status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'q', 'w', { label: 'Healthy Jobs', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'q', 'dlq', { label: 'After 3 Fails -> DLQ', tone: 'warn', packet: { color: 'warn' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Queue-Depth Autoscaling & Backpressure',
        summary: 'Scale workers based on queue age/depth; reject at edge if saturated.',
        paragraphs: [
          'Monitor queue depth and oldest-message age to scale workers up (4 -> 20 pods). If an unbounded backlog builds anyway, apply backpressure (HTTP 429) at the API edge.',
        ],
        nodes: [
          node('q', 'queue', 220, 265, 'Depth > 5,000', { queueDepth: 75 }),
          node('asg', 'worker', 680, 265, 'Autoscale Workers 4 -> 20', { highlighted: true }),
        ],
        edges: [edge('e1', 'q', 'asg', { label: 'Trigger Scale-Out', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 9,
        title: 'Priority Queues Prevent Starvation',
        summary: 'Separate urgent transactional queues from bulk batch queues.',
        paragraphs: [
          'If someone exports 500,000 analytics emails into the same FIFO queue as password-reset codes, password resets sit behind half a million jobs! Separate queues by SLA priority.',
        ],
        nodes: [
          node('hi', 'queue', 240, 170, 'High-Priority (OTP)', { queueDepth: 5, highlighted: true }),
          node('lo', 'queue', 240, 370, 'Low-Priority (Digest)', { queueDepth: 90 }),
          node('w', 'worker', 700, 270, 'Workers Drain High First'),
        ],
        edges: [
          edge('e1', 'hi', 'w', { label: 'Priority 1', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lo', 'w', { label: 'When High Empty', tone: 'default', dashed: true }),
        ],
      }),
    ],
  },

  'pubsub-events': {
    slug: 'pubsub-events',
    steps: [
      step({
        step: 1,
        title: 'Point-to-Point Tight Coupling',
        summary: 'OrderService hardcoded to call 4 downstream APIs breaks easily.',
        paragraphs: [
          'If OrderService directly calls Billing, Inventory, Shipping, and Analytics synchronously, adding a new FraudService forces editing and redeploying OrderService!',
        ],
        nodes: [
          node('ord', 'service', 190, 265, 'OrderService', { status: 'degraded', highlighted: true }),
          node('b', 'service', 680, 120, 'Billing'),
          node('i', 'service', 680, 265, 'Inventory'),
          node('a', 'service', 680, 410, 'Analytics + Fraud...'),
        ],
        edges: [
          edge('e1', 'ord', 'b', { tone: 'warn' }),
          edge('e2', 'ord', 'i', { tone: 'warn' }),
          edge('e3', 'ord', 'a', { tone: 'warn' }),
        ],
      }),
      step({
        step: 2,
        title: 'Pub/Sub Topic Fan-Out',
        summary: 'Publish one OrderCreated event; N subscribers react independently.',
        paragraphs: [
          'OrderService knows nothing about downstream subscribers. It publishes OrderCreated to an events topic once, and Billing, Inventory, and Fraud subscribe independently.',
        ],
        nodes: [
          node('ord', 'service', 160, 265, 'OrderService'),
          node('top', 'stream', 460, 265, 'Topic: orders', { highlighted: true }),
          node('b', 'service', 790, 130, 'Billing Sub'),
          node('i', 'service', 790, 265, 'Inventory Sub'),
          node('f', 'service', 790, 400, 'Fraud Sub'),
        ],
        edges: [
          edge('e1', 'ord', 'top', { label: 'Publish', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'top', 'b', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'top', 'i', { tone: 'success', packet: { color: 'res' } }),
          edge('e4', 'top', 'f', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Ephemeral Pub/Sub vs Durable Partitioned Log (Kafka)',
        summary: 'Kafka persists ordered immutable logs on disk so offline consumers never lose events.',
        paragraphs: [
          'Unlike fire-and-forget Redis Pub/Sub (which drops messages if a consumer restarts), Apache Kafka appends events into durable partitioned disk logs retained for days or years.',
        ],
        nodes: [
          node('eph', 'cache', 260, 265, 'Ephemeral Pub/Sub', { subLabel: 'Offline = Missed!' }),
          node('kaf', 'stream', 700, 265, 'Kafka Immutable Log', { subLabel: 'Retained 7+ Days on Disk', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 4,
        title: 'Topic Partitions & Ordering Guarantees',
        summary: 'Partition by order_id to scale throughput while preserving per-entity order.',
        paragraphs: [
          'A Kafka topic splits into multiple parallel Partitions (P0, P1, P2). Hashing partition_key=order_id guarantees OrderCreated always precedes OrderCancelled inside the exact same partition.',
        ],
        nodes: [
          node('p', 'service', 160, 265, 'Producer (key=ord_42)'),
          node('p0', 'stream', 560, 130, 'Partition 0 [0,1,2]'),
          node('p1', 'stream', 560, 265, 'Partition 1 [0,1,2]', { highlighted: true }),
          node('p2', 'stream', 560, 400, 'Partition 2 [0,1]'),
        ],
        edges: [edge('e1', 'p', 'p1', { label: 'hash(ord_42) -> P1', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 5,
        title: 'Consumer Groups: Parallelism + Fan-Out Combined',
        summary: 'Different groups receive every event; instances inside one group split partitions.',
        paragraphs: [
          'Billing Group gets 100% of events, AND Analytics Group gets 100% of events. Within Analytics Group, 3 consumer instances each handle 1 partition in parallel.',
        ],
        nodes: [
          node('p0', 'stream', 200, 150, 'Partition 0'),
          node('p1', 'stream', 200, 270, 'Partition 1'),
          node('p2', 'stream', 200, 390, 'Partition 2'),
          node('c1', 'worker', 680, 150, 'Analytics Pod 1'),
          node('c2', 'worker', 680, 270, 'Analytics Pod 2'),
          node('c3', 'worker', 680, 390, 'Analytics Pod 3', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'p0', 'c1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'p1', 'c2', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'p2', 'c3', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Independent Consumer Offsets',
        summary: 'Each consumer group tracks its own read offset without slowing others down.',
        paragraphs: [
          'Fast Billing stays caught up at offset 10,420 while a heavy ML Analytics warehouse processes at offset 8,900—with zero lock interference.',
        ],
        nodes: [
          node('log', 'stream', 240, 265, 'Log Offsets [0..10420]', { highlighted: true }),
          node('b', 'worker', 700, 160, 'Billing @ 10,420'),
          node('a', 'worker', 700, 370, 'ML Job @ 8,900'),
        ],
        edges: [
          edge('e1', 'log', 'b', { tone: 'success' }),
          edge('e2', 'log', 'a', { tone: 'warn', dashed: true }),
        ],
      }),
      step({
        step: 7,
        title: 'Time-Travel Event Replay',
        summary: 'Reset offset to 0 to backfill new services or fix bugs.',
        paragraphs: [
          'Launch a brand-new FraudAnalytics microservice, point its consumer group at offset 0, and replay last week’s event stream cleanly without disturbing OrderService!',
        ],
        nodes: [
          node('log', 'stream', 230, 265, 'Retained Log (Offset 0)'),
          node('new', 'service', 680, 265, 'New Fraud Service (Replays History!)', { highlighted: true }),
        ],
        edges: [edge('e1', 'log', 'new', { label: 'Replay From Offset 0', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 8,
        title: 'Schema Evolution & Schema Registry',
        summary: 'Enforce backward-compatible Protobuf/Avro contracts across decoupled teams.',
        paragraphs: [
          'Because producers and consumers deploy independently, a Schema Registry blocks breaking schema mutations (like renaming or changing field types) before deployment.',
        ],
        nodes: [
          node('prod', 'service', 170, 265, 'Producer v2'),
          node('reg', 'registry', 490, 265, 'Schema Registry', { subLabel: 'Backward Compat Check', highlighted: true }),
          node('con', 'worker', 810, 265, 'Consumer v1'),
        ],
        edges: [
          edge('e1', 'prod', 'reg', { tone: 'success' }),
          edge('e2', 'reg', 'con', { tone: 'success' }),
        ],
      }),
      step({
        step: 9,
        title: 'CQRS & Event Sourcing',
        summary: 'Store immutable domain events as truth; project tailored read views.',
        paragraphs: [
          'With CQRS (Command Query Responsibility Segregation), write events append to an immutable stream and project asynchronously into fast SQL, Redis, or Elasticsearch read views.',
        ],
        nodes: [
          node('cmd', 'server', 160, 265, 'Write Commands'),
          node('ev', 'stream', 460, 265, 'Event Store', { highlighted: true }),
          node('sql', 'database', 790, 160, 'SQL Read View'),
          node('es', 'registry', 790, 370, 'Search Index View'),
        ],
        edges: [
          edge('e1', 'cmd', 'ev', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'ev', 'sql', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'ev', 'es', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
    ],
  },

  'realtime-updates': {
    slug: 'realtime-updates',
    steps: [
      step({
        step: 1,
        title: 'Short Polling (Wasted Requests)',
        summary: 'Client repeats GET /updates every 2s—95% return empty 200 [].',
        paragraphs: [
          'Short polling is simple HTTP, yet scales terribly: 100k idle tabs hammering servers every 2 seconds creates 50,000 QPS of wasted TLS/header parsing for empty responses.',
        ],
        nodes: [
          node('c', 'browser', 190, 265, 'Client (Timer: 2s)'),
          node('s', 'server', 680, 265, 'API Server (95% Empty!)', { status: 'degraded', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { label: 'GET? -> Empty []', tone: 'warn', bidirectional: true, packet: { color: 'warn' } })],
      }),
      step({
        step: 2,
        title: 'Long Polling',
        summary: 'Server holds request open up to 30s until a real event arrives.',
        paragraphs: [
          'Instead of returning empty immediately, the server parks the request in memory until new data appears (or 30s timeout), cutting empty network chatter dramatically.',
        ],
        nodes: [
          node('c', 'browser', 190, 265, 'Client'),
          node('s', 'server', 680, 265, 'Server Holds Connection (30s)', { highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { label: 'Wait -> Push Event -> Re-open', tone: 'active', bidirectional: true })],
      }),
      step({
        step: 3,
        title: 'Server-Sent Events (SSE)',
        summary: 'Single long-lived HTTP stream pushing text/event-stream events Server -> Client.',
        paragraphs: [
          'Ideal for AI token streaming, live scores, and notifications! SSE runs over standard HTTP, auto-reconnects natively via Last-Event-ID, and works seamlessly with HTTP/2.',
        ],
        code: {
          language: 'http',
          title: 'SSE Wire Stream Format',
          code: `HTTP/1.1 200 OK\nContent-Type: text/event-stream\n\nid: 402\ndata: {"token":"Hello"}\n\n`,
        },
        nodes: [
          node('c', 'browser', 190, 265, 'EventSource Client'),
          node('s', 'server', 680, 265, 'SSE Stream Server', { subLabel: 'Server -> Client Only', highlighted: true }),
        ],
        edges: [edge('e1', 's', 'c', { label: 'Continuous Stream', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 4,
        title: 'WebSockets Handshake (101 Switching Protocols)',
        summary: 'Upgrade an HTTP connection to a full-duplex persistent TCP socket.',
        paragraphs: [
          'When you need low-latency bidirectional traffic (chat, multiplayer games, collaborative cursors), the browser sends Upgrade: websocket and switches to raw binary/text frames.',
        ],
        nodes: [
          node('c', 'browser', 190, 265, 'Browser'),
          node('s', 'gateway', 680, 265, 'WebSocket Gateway', { subLabel: '101 Switching Protocols', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { label: 'HTTP Upgrade -> WS', tone: 'active', bidirectional: true, packet: { color: 'req' } })],
      }),
      step({
        step: 5,
        title: 'Bidirectional Low-Overhead Framing',
        summary: 'Both sides push messages simultaneously with tiny 2–6 byte headers.',
        paragraphs: [
          'Unlike HTTP repeating 800-byte cookies/headers per call, WebSocket frames wrap payloads in as little as 2 bytes—enabling sub-millisecond typing indicators and cursor sync.',
        ],
        nodes: [
          node('c', 'browser', 190, 265, 'Client Frame'),
          node('s', 'gateway', 680, 265, 'WS Server', { highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { label: 'Full-Duplex 2B Frames', tone: 'success', bidirectional: true, packet: { color: 'res' } })],
      }),
      step({
        step: 6,
        title: 'The Multi-Server WebSocket Scaling Problem',
        summary: 'Alice holds a socket on Gateway 1 while Bob connects to Gateway 2.',
        paragraphs: [
          'Open TCP sockets are pinned to specific server memory! If Alice sends a chat message to Gateway 1, Gateway 1 doesn’t hold Bob’s socket—Gateway 2 does!',
        ],
        nodes: [
          node('a', 'client', 130, 170, 'Alice'),
          node('b', 'client', 130, 360, 'Bob'),
          node('g1', 'gateway', 470, 170, 'WS Gateway 1'),
          node('g2', 'gateway', 470, 360, 'WS Gateway 2', { status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'a', 'g1', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'b', 'g2', { tone: 'default' }),
        ],
      }),
      step({
        step: 7,
        title: 'Bridging Gateways with Redis Pub/Sub or NATS',
        summary: 'Gateways subscribe to user/room channels so messages cross gateways cleanly.',
        paragraphs: [
          'WS Gateway 1 publishes Alice’s message onto channel room:99 in Redis Pub/Sub (or Kafka/NATS). Gateway 2—subscribed because Bob is connected there—receives it instantly and pushes over Bob’s socket.',
        ],
        nodes: [
          node('g1', 'gateway', 220, 170, 'WS Gateway 1'),
          node('g2', 'gateway', 220, 360, 'WS Gateway 2'),
          node('ps', 'stream', 690, 265, 'Redis Pub/Sub / NATS', { subLabel: 'Bridges All Gateways', highlighted: true }),
        ],
        edges: [
          edge('e1', 'g1', 'ps', { label: 'PUB room:99', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'ps', 'g2', { label: 'SUB -> Push Bob', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Detecting Silent Disconnects (Heartbeats)',
        summary: 'Mobile tunnels drop silently; PING/PONG every 30s prunes zombie sockets.',
        paragraphs: [
          'If a user walks into an elevator, no TCP FIN arrives! Periodic PING/PONG heartbeats reclaim dead file descriptors and update online presence accurately.',
        ],
        nodes: [
          node('c', 'mobile', 190, 265, 'Subway Client (Silent)', { status: 'down' }),
          node('g', 'gateway', 680, 265, 'WS Gateway (PING Timeout -> Close)', { highlighted: true }),
        ],
        edges: [edge('e1', 'g', 'c', { label: 'PING -> No PONG', tone: 'error', dashed: true, packet: { color: 'err' } })],
      }),
      step({
        step: 9,
        title: 'Preventing Reconnect Storms with Jitter',
        summary: 'Never let 100k dropped sockets reconnect at the exact same millisecond!',
        paragraphs: [
          'When a WS Gateway restarts, 100,000 clients disconnect simultaneously. Clients must use randomized exponential backoff + jitter (e.g., 1s..15s) so reconnection doesn’t DDoS your auth service.',
        ],
        nodes: [
          node('c', 'mobile', 180, 265, '100k Disconnected'),
          node('g', 'gateway', 680, 265, 'Gateways (Jittered Reconnect)', { highlighted: true }),
        ],
        edges: [edge('e1', 'c', 'g', { label: 'Random 1s–15s Spread', tone: 'success', packet: { color: 'res' } })],
      }),
    ],
  },
};

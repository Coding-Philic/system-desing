import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS: Record<string, LessonContent> = {
  'monolith-vs-microservices': {
    slug: 'monolith-vs-microservices',
    steps: [
      step({
        step: 1,
        title: 'The Early Monolith Advantage',
        summary: 'One codebase, one deployment, in-memory function calls, and ACID joins.',
        paragraphs: [
          'For small teams and evolving product requirements, a monolith delivers peak velocity: refactoring spans a single IDE, transactions are trivial ACID SQL, and there is zero network latency between modules.',
        ],
        nodes: [
          node('mono', 'server', 340, 265, 'Monolith Process', { subLabel: 'Auth + Orders + Billing', scale: 1.2, highlighted: true }),
          node('db', 'database', 740, 265, 'Single ACID DB'),
        ],
        edges: [edge('e1', 'mono', 'db', { label: 'Local SQL Joins', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 2,
        title: 'Organizational Friction at Scale',
        summary: '80 engineers committing to one giant pipeline slow deploys and couple failures.',
        paragraphs: [
          'As teams grow, one flaky Billing test blocks Shipping from deploying, memory leaks in ImageResize crash Auth for everyone, and 50 teams fight over shared tables.',
        ],
        nodes: [
          node('mono', 'server', 490, 265, 'Tangled Monolith', { subLabel: 'Merge Conflicts + Shared Crash Blast', status: 'overloaded', scale: 1.25, highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 3,
        title: 'The Modular Monolith Middle Ground',
        summary: 'Enforce strict internal domain boundaries inside one deployable binary.',
        paragraphs: [
          'Before jumping straight to distributed networks, split code into isolated modules (Billing, Orders, Auth) communicating only via clean interfaces and separate schemas—keeping one deployment.',
        ],
        nodes: [
          node('m1', 'service', 240, 265, 'Module: Auth'),
          node('m2', 'service', 500, 265, 'Module: Orders', { highlighted: true }),
          node('m3', 'service', 760, 265, 'Module: Billing'),
        ],
        edges: [
          edge('e1', 'm1', 'm2', { label: 'Public Interface Only', tone: 'success' }),
          edge('e2', 'm2', 'm3', { label: 'In-Process Events', tone: 'success' }),
        ],
      }),
      step({
        step: 4,
        title: 'Extracting Microservices by Bounded Context',
        summary: 'Deploy independent processes owned by autonomous small teams (Conway’s Law).',
        paragraphs: [
          'Microservices align architecture with team boundaries: each domain runs as its own service with independent release cadence, language runtime, and scaling rules.',
        ],
        nodes: [
          node('gw', 'gateway', 160, 265, 'API Gateway'),
          node('auth', 'service', 520, 130, 'Auth Service'),
          node('ord', 'service', 520, 265, 'Order Service', { highlighted: true }),
          node('vid', 'worker', 520, 400, 'Video Service'),
        ],
        edges: [
          edge('e1', 'gw', 'auth', { tone: 'active' }),
          edge('e2', 'gw', 'ord', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'gw', 'vid', { tone: 'active' }),
        ],
      }),
      step({
        step: 5,
        title: 'Database-per-Service Ownership',
        summary: 'Services never reach directly into another team’s database tables.',
        paragraphs: [
          'Sharing a single database across microservices creates hidden coupling: changing one column silently breaks 4 other services. Each service owns its private DB and exposes APIs/events.',
        ],
        nodes: [
          node('ord', 'service', 240, 170, 'OrderSvc'),
          node('odb', 'database', 660, 170, 'Orders DB (Private)', { highlighted: true }),
          node('bil', 'service', 240, 360, 'BillingSvc'),
          node('bdb', 'database', 660, 360, 'Billing DB (Private)'),
        ],
        edges: [
          edge('e1', 'ord', 'odb', { tone: 'success' }),
          edge('e2', 'bil', 'bdb', { tone: 'success' }),
          edge('e3', 'ord', 'bil', { label: 'API / Events Only', tone: 'active', dashed: true }),
        ],
      }),
      step({
        step: 6,
        title: 'The Distributed Systems Tax',
        summary: 'In-memory nanosecond calls turn into unreliable millisecond network hops.',
        paragraphs: [
          'Microservices trade local simplicity for distributed headaches: network timeouts, circuit breakers, eventual consistency, distributed tracing, and complex local dev environments.',
        ],
        nodes: [
          node('a', 'service', 220, 265, 'Service A'),
          node('b', 'service', 700, 265, 'Service B (5ms + Retries + TLS)', { status: 'degraded', highlighted: true }),
        ],
        edges: [edge('e1', 'a', 'b', { label: 'RPC + Trace + Retry', tone: 'warn', packet: { color: 'warn' } })],
      }),
      step({
        step: 7,
        title: 'Asymmetric Scaling & Fault Isolation Win',
        summary: 'Scale heavy GPU/Video workers 50x while keeping Auth lean and isolated.',
        paragraphs: [
          'When compute profiles differ dramatically (e.g., ML inference vs lightweight billing CRUD) or strict security isolation is needed, microservices let each unit scale independently.',
        ],
        nodes: [
          node('auth', 'service', 240, 170, 'Auth (2 Pods)'),
          node('vid', 'worker', 240, 360, 'Video (48 GPU Pods)', { highlighted: true }),
          node('s1', 'database', 700, 170, 'Auth Unaffected!'),
          node('s2', 'storage', 700, 360, 'Isolated Heavy Load'),
        ],
        edges: [
          edge('e1', 'auth', 's1', { tone: 'success' }),
          edge('e2', 'vid', 's2', { tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 8,
        title: 'The Distributed Monolith Anti-Pattern',
        summary: 'All the network pain of microservices with all the tight coupling of a monolith.',
        paragraphs: [
          'If Service A, B, and C must always be deployed in lockstep because they share schemas and chatty synchronous calls, you built a Distributed Monolith—fix boundaries before splitting further.',
        ],
        nodes: [
          node('a', 'service', 200, 265, 'Svc A (Coupled)', { status: 'down' }),
          node('b', 'service', 500, 265, 'Svc B (Coupled)', { status: 'down', highlighted: true }),
          node('c', 'service', 800, 265, 'Svc C (Coupled)', { status: 'down' }),
        ],
        edges: [
          edge('e1', 'a', 'b', { tone: 'error', bidirectional: true }),
          edge('e2', 'b', 'c', { tone: 'error', bidirectional: true }),
        ],
      }),
      step({
        step: 9,
        title: 'Strangler Fig Migration Pattern',
        summary: 'Peel off domains incrementally behind an edge router instead of big-bang rewrites.',
        paragraphs: [
          'Place an API Gateway in front of your monolith, extract one high-value domain (e.g., Search or Notifications) into a microservice, flip the gateway route for /search, and repeat safely over months.',
        ],
        nodes: [
          node('gw', 'gateway', 170, 265, 'Strangler Proxy', { highlighted: true }),
          node('new', 'service', 660, 150, 'New Search Service (100%)', { status: 'healthy', highlighted: true }),
          node('old', 'server', 660, 380, 'Legacy Monolith (Shrinking)'),
        ],
        edges: [
          edge('e1', 'gw', 'new', { label: '/search -> New', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'gw', 'old', { label: '/rest -> Legacy', tone: 'default' }),
        ],
      }),
    ],
  },

  'service-discovery': {
    slug: 'service-discovery',
    steps: [
      step({
        step: 1,
        title: 'Why Hardcoded IP Configs Break in the Cloud',
        summary: 'Autoscalers and Kubernetes constantly kill and recreate ephemeral pod IPs.',
        paragraphs: [
          'In modern cloud clusters, containers spin up with brand-new IPs every deploy or autoscale event. Hardcoding PAYMENT_URL=10.0.1.4 fails the moment that container restarts.',
        ],
        nodes: [
          node('ord', 'service', 200, 265, 'OrderSvc'),
          node('pay', 'service', 680, 265, '10.0.1.4 (Terminated!)', { status: 'down', subLabel: 'New IP is 10.0.9.22', highlighted: true }),
        ],
        edges: [edge('e1', 'ord', 'pay', { label: 'ECONNREFUSED', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 2,
        title: 'Introducing the Service Registry',
        summary: 'A highly available directory mapping service names to live healthy IPs.',
        paragraphs: [
          'Tools like Consul, etcd, ZooKeeper, and Kubernetes Endpoints maintain a live map: {"payment": ["10.0.9.22:8080", "10.0.9.41:8080"]}.',
        ],
        nodes: [
          node('reg', 'registry', 490, 265, 'Service Registry (etcd/Consul)', { subLabel: 'payment -> [10.0.9.22, .41]', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 3,
        title: 'Registration & Heartbeat TTLs',
        summary: 'Healthy instances check in periodically; dead pods expire automatically.',
        paragraphs: [
          'When a Payment pod boots and passes readiness probes, it registers its IP. Missing 3 heartbeats (or failing a probe) removes its IP automatically within seconds.',
        ],
        nodes: [
          node('p1', 'service', 200, 170, 'Payment .22 (Alive)'),
          node('p2', 'service', 200, 360, 'Payment .08 (Dead)', { status: 'down' }),
          node('reg', 'registry', 700, 265, 'Registry Prunes .08', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'p1', 'reg', { label: 'Heartbeat OK', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'p2', 'reg', { label: 'TTL Expired', tone: 'error', dashed: true }),
        ],
      }),
      step({
        step: 4,
        title: 'Client-Side Discovery',
        summary: 'Caller queries Registry, caches healthy IPs, and load-balances locally.',
        paragraphs: [
          'OrderService watches the registry directly, keeps an updated local IP list, and balances RPCs straight to Payment pods with zero extra network hop—at the cost of embedding discovery logic in every language SDK.',
        ],
        nodes: [
          node('ord', 'service', 200, 265, 'OrderSvc (Local LB SDK)', { highlighted: true }),
          node('reg', 'registry', 200, 110, 'Service Registry'),
          node('p1', 'service', 720, 170, 'Payment .22'),
          node('p2', 'service', 720, 360, 'Payment .41'),
        ],
        edges: [
          edge('e1', 'ord', 'reg', { label: 'Watch IPs', dashed: true }),
          edge('e2', 'ord', 'p1', { label: 'Direct RPC', tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'ord', 'p2', { tone: 'success' }),
        ],
      }),
      step({
        step: 5,
        title: 'Server-Side Discovery',
        summary: 'Caller hits a fixed router/LB; the router resolves healthy backends.',
        paragraphs: [
          'OrderService simply sends requests to a static VIP/DNS (http://payment.internal). The internal Load Balancer or kube-proxy resolves the registry and forwards—keeping app code completely agnostic.',
        ],
        nodes: [
          node('ord', 'service', 140, 265, 'OrderSvc'),
          node('lb', 'loadbalancer', 460, 265, 'Internal LB / Router', { highlighted: true }),
          node('reg', 'registry', 460, 100, 'Registry'),
          node('p1', 'service', 800, 265, 'Payment Pods'),
        ],
        edges: [
          edge('e1', 'ord', 'lb', { label: 'http://payment', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 'reg', { dashed: true }),
          edge('e3', 'lb', 'p1', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 6,
        title: 'DNS-Based Discovery & Caching Pitfalls',
        summary: 'CoreDNS resolves service names dynamically, yet long client DNS caches break it.',
        paragraphs: [
          'DNS SRV/A lookups work everywhere without SDKs, but legacy runtimes caching DNS forever keep calling terminated pods! Use short TTLs (5–30s) or proxy-based discovery.',
        ],
        nodes: [
          node('ord', 'service', 200, 265, 'App (Beware JVM DNS Cache!)'),
          node('dns', 'dns', 680, 265, 'CoreDNS (TTL 5s)', { highlighted: true }),
        ],
        edges: [edge('e1', 'ord', 'dns', { label: 'payment.svc.cluster.local', tone: 'active', bidirectional: true })],
      }),
      step({
        step: 7,
        title: 'Kubernetes Service & Endpoints Model',
        summary: 'ClusterIP virtual IPs + kube-proxy iptables/eBPF route cleanly to Ready pods.',
        paragraphs: [
          'In Kubernetes, a Service gets a stable virtual ClusterIP. The control plane updates EndpointSlices continuously as pods pass readiness probes.',
        ],
        nodes: [
          node('svc', 'loadbalancer', 220, 265, 'K8s Service (10.96.4.12)', { highlighted: true }),
          node('ep', 'service', 680, 265, 'Ready Endpoint Pods'),
        ],
        edges: [edge('e1', 'svc', 'ep', { label: 'eBPF / iptables', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 8,
        title: 'Service Mesh Sidecar Proxies (Envoy)',
        summary: 'Delegate discovery, mTLS, retries, and circuit breaking to a local sidecar.',
        paragraphs: [
          'With Istio/Linkerd, each pod runs an Envoy sidecar on localhost. App code makes plain local calls while Envoy performs dynamic discovery, L7 load balancing, mTLS, and distributed tracing.',
        ],
        nodes: [
          node('app', 'service', 160, 265, 'App Code'),
          node('env', 'gateway', 470, 265, 'Envoy Sidecar', { subLabel: 'Discovery + mTLS + LB', highlighted: true }),
          node('dest', 'service', 810, 265, 'Target Pod Envoy'),
        ],
        edges: [
          edge('e1', 'app', 'env', { label: 'localhost', tone: 'active' }),
          edge('e2', 'env', 'dest', { label: 'mTLS + Load Balanced', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
    ],
  },

  'sagas-distributed-tx': {
    slug: 'sagas-distributed-tx',
    steps: [
      step({
        step: 1,
        title: 'Multi-Service Business Workflows',
        summary: 'One checkout spans Order, Payment, and Inventory private databases.',
        paragraphs: [
          'Because microservices isolate databases, you cannot wrap Order DB + Payment DB + Inventory DB inside one SQL BEGIN...COMMIT transaction!',
        ],
        nodes: [
          node('o', 'service', 190, 265, '1. Create Order'),
          node('p', 'service', 500, 265, '2. Charge Card'),
          node('i', 'service', 810, 265, '3. Reserve Stock', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'o', 'p', { tone: 'active' }),
          edge('e2', 'p', 'i', { tone: 'active' }),
        ],
      }),
      step({
        step: 2,
        title: 'The Partial Failure Crisis',
        summary: 'Card was charged, yet Inventory is out of stock—customer lost money!',
        paragraphs: [
          'Step 1 and Step 2 already committed permanently in their local databases. When Step 3 rejects due to 0 stock, the system sits in a corrupted partial state unless rolled back.',
        ],
        nodes: [
          node('o', 'service', 190, 265, 'Order: Created'),
          node('p', 'service', 500, 265, 'Card: CHARGED ($99)!', { status: 'degraded' }),
          node('i', 'service', 810, 265, 'Stock: OUT OF STOCK!', { status: 'down', highlighted: true }),
        ],
        edges: [
          edge('e1', 'o', 'p', { tone: 'success' }),
          edge('e2', 'p', 'i', { label: 'FAIL!', tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Why 2-Phase Commit Doesn’t Fit Microservices',
        summary: 'Distributed locks stall throughput and fail across third-party APIs like Stripe.',
        paragraphs: [
          'External payment gateways don’t support XA distributed locks, and holding DB row locks across slow HTTP calls kills availability.',
        ],
        nodes: [
          node('coord', 'lock', 230, 265, '2PC Locks Stalled'),
          node('stripe', 'service', 700, 265, 'External Stripe API (No XA!)', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'coord', 'stripe', { label: 'Unsupported', tone: 'error', dashed: true })],
      }),
      step({
        step: 4,
        title: 'Introducing the Saga Pattern',
        summary: 'Sequence of local transactions (T1, T2, T3) paired with Compensations (C1, C2).',
        paragraphs: [
          'Each forward step commits locally and pairs with an undo "compensating action" (e.g., RefundCard, CancelOrder) that semantically reverses its business effect if a later step fails.',
        ],
        nodes: [
          node('t1', 'service', 200, 170, 'T1: OrderPending'),
          node('t2', 'service', 500, 170, 'T2: ChargeCard', { highlighted: true }),
          node('t3', 'service', 800, 170, 'T3: ReserveStock'),
          node('c1', 'lock', 200, 360, 'C1: CancelOrder'),
          node('c2', 'lock', 500, 360, 'C2: RefundCard'),
        ],
        edges: [
          edge('e1', 't1', 't2', { tone: 'success' }),
          edge('e2', 't2', 't3', { tone: 'success' }),
          edge('e3', 't2', 'c2', { dashed: true }),
          edge('e4', 't1', 'c1', { dashed: true }),
        ],
      }),
      step({
        step: 5,
        title: 'Backward Compensating Rollback in Action',
        summary: 'T3 fails -> run C2 (Refund) -> run C1 (Cancel Order) cleanly.',
        paragraphs: [
          'When Inventory fails T3, the Saga triggers compensating transactions in reverse order: refund the customer’s card (C2), then mark the order Cancelled (C1). Compensations must be idempotent and retryable until they succeed!',
        ],
        nodes: [
          node('c1', 'service', 190, 265, 'C1: Order Cancelled', { status: 'healthy', highlighted: true }),
          node('c2', 'service', 500, 265, 'C2: Card Refunded', { status: 'healthy', highlighted: true }),
          node('t3', 'service', 810, 265, 'T3: Failed', { status: 'down' }),
        ],
        edges: [
          edge('e1', 't3', 'c2', { label: 'Compensate', tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'c2', 'c1', { label: 'Compensate', tone: 'warn', packet: { color: 'warn' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Saga Style 1: Choreography (Event-Driven)',
        summary: 'Services react to each other’s Kafka events without a central coordinator.',
        paragraphs: [
          'Order emits OrderCreated -> Payment charges & emits PaymentOK -> Inventory fails & emits StockFailed -> Payment refunds & emits Refunded. Zero central SPOF, though hard to trace beyond 5 steps!',
        ],
        nodes: [
          node('o', 'service', 200, 265, 'OrderSvc'),
          node('bus', 'stream', 500, 265, 'Event Bus', { highlighted: true }),
          node('p', 'service', 800, 160, 'PaymentSvc'),
          node('i', 'service', 800, 370, 'InventorySvc'),
        ],
        edges: [
          edge('e1', 'o', 'bus', { bidirectional: true, tone: 'active' }),
          edge('e2', 'bus', 'p', { bidirectional: true, tone: 'success' }),
          edge('e3', 'bus', 'i', { bidirectional: true, tone: 'warn' }),
        ],
      }),
      step({
        step: 7,
        title: 'Saga Style 2: Orchestration (State Machine)',
        summary: 'A dedicated Saga Orchestrator commands each step and handles rollbacks.',
        paragraphs: [
          'Tools like Temporal or Step Functions run an explicit workflow state machine—making complex 8-step checkouts, timeouts, retries, and compensation paths crystal-clear in one place.',
        ],
        nodes: [
          node('orch', 'gateway', 220, 265, 'Saga Orchestrator (Temporal)', { highlighted: true }),
          node('o', 'service', 700, 120, '1. Order'),
          node('p', 'service', 700, 265, '2. Payment'),
          node('i', 'service', 700, 410, '3. Inventory'),
        ],
        edges: [
          edge('e1', 'orch', 'o', { tone: 'success' }),
          edge('e2', 'orch', 'p', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'orch', 'i', { tone: 'active' }),
        ],
      }),
      step({
        step: 8,
        title: 'Dual-Write Bug & The Transactional Outbox Pattern',
        summary: 'Save business row AND outbox event inside the same local ACID DB commit.',
        paragraphs: [
          'If OrderService commits to Postgres and then crashes BEFORE publishing OrderCreated to Kafka, the Saga hangs forever! Writing the event into an outbox table inside the SAME SQL transaction lets a CDC relay (Debezium) publish reliably.',
        ],
        code: {
          language: 'sql',
          title: 'Transactional Outbox Commit',
          code: `BEGIN;\n  INSERT INTO orders (id, status) VALUES ('ord_9', 'PENDING');\n  INSERT INTO outbox (event_type, payload) VALUES ('OrderCreated', '{"id":"ord_9"}');\nCOMMIT;`,
        },
        nodes: [
          node('svc', 'service', 150, 265, 'OrderSvc'),
          node('db', 'database', 480, 265, 'Orders + Outbox Table', { highlighted: true }),
          node('cdc', 'stream', 820, 265, 'CDC Relay -> Kafka'),
        ],
        edges: [
          edge('e1', 'svc', 'db', { label: '1 Atomic Tx', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'db', 'cdc', { label: 'WAL Stream', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 9,
        title: 'Managing Missing Isolation (Semantic Locks)',
        summary: 'Use PENDING states so concurrent users don’t act on half-finished Sagas.',
        paragraphs: [
          'Because Sagas lack global ACID isolation, T1 commits Order=PENDING before T2 charges the card—preventing cancellation/shipping races until the final APPROVED step commits.',
        ],
        nodes: [
          node('st', 'lock', 490, 265, 'Order Status: PENDING -> APPROVED / CANCELLED', { highlighted: true }),
        ],
        edges: [],
      }),
    ],
  },

  'batch-stream-processing': {
    slug: 'batch-stream-processing',
    steps: [
      step({
        step: 1,
        title: 'Batch Processing (Bounded Historical Data)',
        summary: 'Run scheduled MapReduce/Spark jobs over finite archived datasets.',
        paragraphs: [
          'Batch jobs read a complete, bounded slice (e.g., yesterday’s 10 TB logs in S3), shuffle/aggregate across worker nodes, and write out accurate daily reports or ML training sets.',
        ],
        nodes: [
          node('s3', 'storage', 180, 265, 'Yesterday Logs (10TB)'),
          node('sp', 'worker', 500, 265, 'Spark Batch (Map -> Reduce)', { highlighted: true }),
          node('dw', 'database', 820, 265, 'Daily Warehouse Report'),
        ],
        edges: [
          edge('e1', 's3', 'sp', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'sp', 'dw', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 2,
        title: 'Batch Latency Limit',
        summary: 'Waiting until midnight misses fraud, alerts, and trending spikes.',
        paragraphs: [
          'If fraudulent cards drain accounts at 10:02 AM or a video goes viral right now, a nightly batch job running at 00:00 reacts 14 hours too late.',
        ],
        nodes: [
          node('ev', 'attacker', 220, 265, 'Fraud @ 10:02 AM', { status: 'down' }),
          node('bat', 'worker', 690, 265, 'Batch Runs @ Midnight (Too Late!)', { status: 'degraded', highlighted: true }),
        ],
        edges: [edge('e1', 'ev', 'bat', { label: '14h Delay', tone: 'error', dashed: true })],
      }),
      step({
        step: 3,
        title: 'Stream Processing (Unbounded Continuous Data)',
        summary: 'Process events incrementally within milliseconds as they arrive in Kafka.',
        paragraphs: [
          'Engines like Apache Flink and Kafka Streams maintain continuous long-running operators that react to each incoming event immediately—powering real-time fraud scoring and live dashboards.',
        ],
        nodes: [
          node('k', 'stream', 180, 265, 'Kafka Event Stream'),
          node('fl', 'worker', 500, 265, 'Flink Operator (State)', { highlighted: true }),
          node('al', 'gateway', 820, 265, 'Live Fraud Alert (<50ms)'),
        ],
        edges: [
          edge('e1', 'k', 'fl', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'fl', 'al', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 4,
        title: 'Stream Windowing: Tumbling, Sliding & Session',
        summary: 'Slice infinite streams into finite time buckets for counting & averages.',
        paragraphs: [
          'Tumbling windows create non-overlapping buckets ([10:00–10:05], [10:05–10:10]). Sliding windows overlap (last 5 mins updated every 30s). Session windows group user bursts separated by inactivity gaps.',
        ],
        nodes: [
          node('t', 'queue', 190, 265, 'Tumbling [5m][5m]'),
          node('s', 'queue', 500, 265, 'Sliding [5m @ 30s]', { highlighted: true }),
          node('ss', 'queue', 810, 265, 'Session (Gap > 15m)'),
        ],
        edges: [],
      }),
      step({
        step: 5,
        title: 'Event Time vs Processing Time',
        summary: 'An event created at 10:00 offline on a plane arrives at 10:45.',
        paragraphs: [
          'Always window metrics by Event Time (when the user actually clicked) rather than Processing Time (when the server received it)—otherwise offline mobile syncs skew current-minute graphs!',
        ],
        nodes: [
          node('mob', 'mobile', 200, 265, 'Event @ 10:00 (Offline)'),
          node('srv', 'stream', 680, 265, 'Arrives @ 10:45 -> Bucket 10:00!', { highlighted: true }),
        ],
        edges: [edge('e1', 'mob', 'srv', { label: 'Delayed Sync', tone: 'warn', packet: { color: 'warn' } })],
      }),
      step({
        step: 6,
        title: 'Watermarks Handle Late-Arriving Events',
        summary: 'A watermark says "no more events older than T expected—emit window result."',
        paragraphs: [
          'Streaming engines track watermarks (e.g., max_event_time - 2m grace period) to know when a 10:00–10:05 bucket can safely emit its count, plus optional side-outputs for ultra-late stragglers.',
        ],
        nodes: [
          node('wm', 'lock', 490, 265, 'Watermark = Now - 2m Grace', { subLabel: 'Closes Window -> Emits Result', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 7,
        title: 'Stateful Checkpointing & Exactly-Once Recovery',
        summary: 'Snapshot embedded RocksDB window state periodically to S3.',
        paragraphs: [
          'If a Flink worker crashes mid-window, it rewinds Kafka offsets and restores its exact RocksDB aggregation counters from the latest asynchronous checkpoint.',
        ],
        nodes: [
          node('fl', 'worker', 240, 265, 'Flink RocksDB State'),
          node('s3', 'storage', 700, 265, 'S3 Checkpoints', { highlighted: true }),
        ],
        edges: [edge('e1', 'fl', 's3', { label: 'Periodic Snapshot', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 8,
        title: 'Lambda Architecture (Dual Batch + Speed)',
        summary: 'Run both a fast approximate stream layer and an accurate nightly batch layer.',
        paragraphs: [
          'Lambda merges real-time stream views with nightly batch corrections—delivering speed AND accuracy, yet forcing teams to maintain and debug two separate codebases!',
        ],
        nodes: [
          node('k', 'stream', 150, 265, 'Events'),
          node('spd', 'worker', 490, 150, 'Speed Stream Layer'),
          node('bat', 'worker', 490, 380, 'Batch Accuracy Layer'),
          node('mrg', 'database', 830, 265, 'Merged Serving View', { status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'k', 'spd', { tone: 'active' }),
          edge('e2', 'k', 'bat', { tone: 'default' }),
          edge('e3', 'spd', 'mrg', { tone: 'warn' }),
          edge('e4', 'bat', 'mrg', { tone: 'warn' }),
        ],
      }),
      step({
        step: 9,
        title: 'Kappa Architecture (Stream-First Unification)',
        summary: 'Treat everything as a stream; reprocess historical Kafka logs with 1 codebase.',
        paragraphs: [
          'Kappa eliminates duplicate batch code: store immutable history in Kafka/Iceberg, run one Flink codebase continuously, and simply replay from offset 0 whenever logic updates!',
        ],
        nodes: [
          node('k', 'stream', 200, 265, 'Durable Stream (Truth)'),
          node('fl', 'worker', 520, 265, 'Single Flink Pipeline', { highlighted: true }),
          node('vw', 'database', 830, 265, 'Serving View'),
        ],
        edges: [
          edge('e1', 'k', 'fl', { label: 'Live + Replay', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'fl', 'vw', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
    ],
  },
};

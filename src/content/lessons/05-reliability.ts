import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS: Record<string, LessonContent> = {
  'redundancy-failover': {
    slug: 'redundancy-failover',
    steps: [
      step({
        step: 1,
        title: 'Hunting Single Points of Failure (SPOFs)',
        summary: 'Any un-replicated node in the critical path threatens total outage.',
        paragraphs: [
          'Walk every component from DNS to database: if losing a single LB, NAT gateway, app node, or primary DB breaks the app, you have a SPOF.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 200, 265, '1 LB (SPOF)', { status: 'degraded' }),
          node('app', 'server', 500, 265, '1 App (SPOF)', { status: 'degraded' }),
          node('db', 'database', 800, 265, '1 DB (SPOF)', { status: 'down', highlighted: true }),
        ],
        edges: [
          edge('e1', 'lb', 'app', { tone: 'warn' }),
          edge('e2', 'app', 'db', { tone: 'error' }),
        ],
      }),
      step({
        step: 2,
        title: 'Intra-Region Multi-AZ Redundancy',
        summary: 'Spread N+1 instances across isolated power & cooling Availability Zones.',
        paragraphs: [
          'Cloud regions split into 3+ physically separated Availability Zones (<2ms fiber latency apart). Running nodes across AZ-a and AZ-b survives an entire datacenter power outage.',
        ],
        zones: [
          { id: 'aza', x: 350, y: 70, width: 580, height: 185, label: 'AZ-A (Healthy)', tone: 'region' },
          { id: 'azb', x: 350, y: 295, width: 580, height: 185, label: 'AZ-B (Backup / Active)', tone: 'region' },
        ],
        nodes: [
          node('lb', 'loadbalancer', 160, 270, 'Regional LB'),
          node('a1', 'server', 500, 165, 'App AZ-A'),
          node('d1', 'database', 800, 165, 'Primary AZ-A', { status: 'leader' }),
          node('a2', 'server', 500, 390, 'App AZ-B'),
          node('d2', 'replica', 800, 390, 'Sync Standby AZ-B', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'lb', 'a1', { tone: 'success' }),
          edge('e2', 'lb', 'a2', { tone: 'success' }),
          edge('e3', 'a1', 'd1', { tone: 'active' }),
          edge('e4', 'd1', 'd2', { label: 'Sync WAL', tone: 'success', dashed: true }),
        ],
      }),
      step({
        step: 3,
        title: 'Disaster Recovery: Cold Standby',
        summary: 'Restore from nightly object-storage backups—cheapest, slowest recovery.',
        paragraphs: [
          'Cold standby keeps no idle standby servers running in a second region. If the primary region goes dark, scripts provision infra from Terraform and restore snapshots (RTO: hours, RPO: up to 24h).',
        ],
        nodes: [
          node('r1', 'database', 200, 265, 'Region 1 (Down)', { status: 'down' }),
          node('s3', 'storage', 500, 265, 'Cross-Region Snapshots'),
          node('r2', 'server', 800, 265, 'Cold Region 2 (Hours!)', { status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'r1', 's3', { dashed: true }),
          edge('e2', 's3', 'r2', { label: 'Restore Slowly', tone: 'warn' }),
        ],
        metrics: [{ label: 'RPO', value: '~24 hrs', tone: 'bad' }, { label: 'RTO', value: '2–6 hrs', tone: 'bad' }],
      }),
      step({
        step: 4,
        title: 'Warm Standby (Pilot Light)',
        summary: 'Keep a minimal scaled-down DB + core stack warm in Region 2.',
        paragraphs: [
          'Warm standby continuously replicates data to a minimal Region 2 footprint. During a regional outage, autoscalers scale up compute pods quickly (RTO: minutes, RPO: seconds).',
        ],
        nodes: [
          node('r1', 'database', 200, 265, 'Primary Region'),
          node('r2', 'replica', 740, 265, 'Warm Standby (Min Capacity)', { highlighted: true }),
        ],
        edges: [edge('e1', 'r1', 'r2', { label: 'Async Replication', tone: 'active', packet: { color: 'req' } })],
        metrics: [{ label: 'RPO', value: 'Seconds', tone: 'good' }, { label: 'RTO', value: '5–15 min', tone: 'warn' }],
      }),
      step({
        step: 5,
        title: 'Hot Standby (Active-Passive)',
        summary: 'Full-capacity replica region sits ready for near-instant DNS cutover.',
        paragraphs: [
          'Hot standby mirrors 100% production capacity in Region 2 so automated health monitors cut traffic over in seconds with zero warm-up delay—at 2x infrastructure cost.',
        ],
        nodes: [
          node('dns', 'dns', 170, 265, 'Global Health DNS', { highlighted: true }),
          node('r1', 'server', 640, 150, 'Region 1 (DOWN)', { status: 'down' }),
          node('r2', 'server', 640, 380, 'Hot Region 2 (100% Ready)', { status: 'healthy', highlighted: true }),
        ],
        edges: [edge('e1', 'dns', 'r2', { label: 'Failover (<30s)', tone: 'success', packet: { color: 'res' } })],
        metrics: [{ label: 'RTO', value: '< 1 min', tone: 'good' }],
      }),
      step({
        step: 6,
        title: 'Active-Active Multi-Region',
        summary: 'Every region serves nearby live users simultaneously—zero idle capacity.',
        paragraphs: [
          'US users hit US-East while EU users hit EU-West continuously. If one continent degrades, traffic shifts to healthy regions automatically (requiring multi-leader/global DB strategies).',
        ],
        nodes: [
          node('geo', 'dns', 160, 265, 'Geo / Latency Router'),
          node('us', 'server', 640, 150, 'US Stack (Active 50%)', { status: 'healthy', highlighted: true }),
          node('eu', 'server', 640, 380, 'EU Stack (Active 50%)', { status: 'healthy', highlighted: true }),
        ],
        edges: [
          edge('e1', 'geo', 'us', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'geo', 'eu', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'us', 'eu', { label: 'Cross-Region Sync', dashed: true, bidirectional: true }),
        ],
      }),
      step({
        step: 7,
        title: 'DNS TTL Failover Delay Trap',
        summary: 'High DNS TTL keeps sending users to a dead region after flip.',
        paragraphs: [
          'If DNS records advertise TTL=3600s, ISPs and browsers cache the dead IP for an hour! Use short TTLs (30–60s) or BGP Anycast Global Accelerator IPs for instant cutover.',
        ],
        nodes: [
          node('b', 'browser', 200, 265, 'Browser Cached Old IP!'),
          node('dead', 'server', 680, 265, 'Dead Region (TTL 3600s)', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'b', 'dead', { label: 'Stale DNS Cache!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 8,
        title: 'RPO vs RTO Cost Curve',
        summary: 'Every extra "nine" of availability multiplies engineering & cloud spend.',
        paragraphs: [
          '99.9% allows 8.7 hours downtime/year. 99.999% ("five nines") allows only 5.2 minutes/year—requiring multi-region active-active architecture and automated chaos testing.',
        ],
        nodes: [
          node('n3', 'server', 200, 265, '99.9% (8.7h/yr)', { subLabel: '1x Cost' }),
          node('n4', 'server', 500, 265, '99.99% (52m/yr)', { subLabel: 'Multi-AZ' }),
          node('n5', 'cdn', 800, 265, '99.999% (5m/yr)', { subLabel: 'Global Active-Active', highlighted: true }),
        ],
        edges: [
          edge('e1', 'n3', 'n4', { tone: 'active' }),
          edge('e2', 'n4', 'n5', { tone: 'warn' }),
        ],
      }),
      step({
        step: 9,
        title: 'Practice Failover Drills (GameDays)',
        summary: 'An untested failover plan is guaranteed to fail during a real emergency.',
        paragraphs: [
          'Teams routinely evacuate an entire Availability Zone or run read-replica failover drills in production during business hours so DNS, connection pools, and alerts are battle-proven.',
        ],
        nodes: [
          node('ops', 'worker', 220, 265, 'GameDay Evacuation Test'),
          node('sys', 'gateway', 680, 265, 'Verified Zero-Drop Failover', { status: 'healthy', highlighted: true }),
        ],
        edges: [edge('e1', 'ops', 'sys', { tone: 'success', packet: { color: 'res' } })],
      }),
    ],
  },

  'rate-limiting': {
    slug: 'rate-limiting',
    steps: [
      step({
        step: 1,
        title: 'Unprotected APIs Collapse Under Bursts',
        summary: 'One runaway scraper or bug floods 10,000 RPS and starves legitimate users.',
        paragraphs: [
          'Whether malicious DDoS, a misconfigured client retry loop, or an aggressive scraper, unthrottled requests exhaust database connections for everyone else.',
        ],
        nodes: [
          node('att', 'attacker', 160, 170, 'Runaway Bot (10k RPS)', { status: 'down' }),
          node('usr', 'client', 160, 360, 'Normal User'),
          node('api', 'server', 640, 265, 'API Starved!', { status: 'overloaded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'att', 'api', { tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'usr', 'api', { label: '503 Timeout', tone: 'error' }),
        ],
      }),
      step({
        step: 2,
        title: 'Gateway Rate Limiter (HTTP 429)',
        summary: 'Reject excess requests cheaply at the edge before touching business logic.',
        paragraphs: [
          'An API Gateway rate limiter inspects user_id / API key / IP and drops excess calls with HTTP 429 Too Many Requests + Retry-After header—protecting downstream databases.',
        ],
        nodes: [
          node('att', 'attacker', 140, 265, 'Excess Burst'),
          node('gw', 'gateway', 470, 265, 'Rate Limiter (429)', { highlighted: true }),
          node('api', 'server', 800, 265, 'Protected App + DB', { status: 'healthy' }),
        ],
        edges: [
          edge('e1', 'att', 'gw', { label: 'Dropped 429', tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'gw', 'api', { label: 'Allowed Quota', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Algorithm 1: Fixed Window Counter',
        summary: 'Increment counter keyed by current minute bucket (e.g., user:42:12:00).',
        paragraphs: [
          'Each 60-second bucket tracks a single integer count with EXPIRE=60s. Tiny memory footprint and simple O(1) atomic INCR.',
        ],
        nodes: [
          node('w1', 'cache', 300, 265, '12:00–12:01 [98/100]', { highlighted: true }),
          node('w2', 'cache', 700, 265, '12:01–12:02 [0/100]'),
        ],
        edges: [],
      }),
      step({
        step: 4,
        title: 'Fixed Window Edge Burst Bug',
        summary: '100 requests at 12:00:59 + 100 at 12:01:01 = 2x limit in 2 seconds!',
        paragraphs: [
          'Because buckets reset cleanly on minute boundaries, a clever client straddling the boundary slips 200 requests past a "100/minute" limiter inside 2 seconds.',
        ],
        nodes: [
          node('att', 'attacker', 170, 265, 'Boundary Burst'),
          node('w', 'cache', 640, 265, '200 Req in 2s Allowed!', { status: 'overloaded', highlighted: true }),
        ],
        edges: [edge('e1', 'att', 'w', { label: '100 @ :59 + 100 @ :01', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 5,
        title: 'Algorithm 2: Sliding Window Log',
        summary: 'Record every request timestamp in a Redis Sorted Set (ZSET).',
        paragraphs: [
          'To check a rolling 60s window, prune timestamps older than now-60s and count remaining entries. Perfectly eliminates boundary spikes, yet consumes O(N) RAM per active user.',
        ],
        nodes: [
          node('z', 'cache', 490, 265, 'Redis ZSET [t-52s, t-18s, t-2s]', { subLabel: 'Exact Rolling Window, High RAM', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 6,
        title: 'Algorithm 3: Sliding Window Counter (Hybrid)',
        summary: 'Estimate rolling count using weighted previous + current fixed buckets.',
        paragraphs: [
          'If we are 25% into the current minute, count = prev_min_count × 75% + curr_min_count. Approximates sliding accuracy to ~99.9% while keeping O(1) memory (just 2 integers)!',
        ],
        nodes: [
          node('p', 'cache', 250, 265, 'Prev Min (80 × 75%)'),
          node('c', 'cache', 700, 265, 'Curr Min (15) = 75 Total', { highlighted: true }),
        ],
        edges: [edge('e1', 'p', 'c', { label: 'Weighted Blend', tone: 'success' })],
      }),
      step({
        step: 7,
        title: 'Algorithm 4: Token Bucket (Interactive!)',
        summary: 'Refill tokens steadily; allow valid short bursts up to bucket capacity.',
        paragraphs: [
          'Used by AWS API Gateway and Stripe. Each user has a bucket holding e.g. 8 tokens refilling at 1/sec. Normal web page loads firing 5 parallel API calls succeed via burst tokens!',
        ],
        nodes: [
          node('gw', 'gateway', 490, 265, 'Token Bucket Limiter', { highlighted: true }),
        ],
        edges: [],
        customWidget: { kind: 'token-bucket' },
      }),
      step({
        step: 8,
        title: 'Algorithm 5: Leaky Bucket',
        summary: 'Buffer bursts into a fixed FIFO queue leaking out at strictly constant pace.',
        paragraphs: [
          'Unlike Token Bucket (which permits bursts up to bucket size), Leaky Bucket smooths erratic traffic into a metronomic constant outflow—protecting fragile legacy backends.',
        ],
        nodes: [
          node('in', 'attacker', 170, 265, 'Erratic Bursts'),
          node('q', 'queue', 480, 265, 'Fixed Queue', { queueDepth: 60, highlighted: true }),
          node('out', 'server', 800, 265, 'Constant 100 RPS Out'),
        ],
        edges: [
          edge('e1', 'in', 'q', { tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'q', 'out', { label: 'Smooth Constant Drip', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 9,
        title: 'Distributed Race Conditions & Redis Lua Scripts',
        summary: 'Read-then-Write across 2 gateways races; execute atomically inside Redis Lua.',
        paragraphs: [
          'If Gateway 1 and Gateway 2 both read count=99 simultaneously, both increment and allow request #100 and #101! Running a single atomic Redis Lua script executes check + update safely.',
        ],
        code: {
          language: 'lua',
          title: 'Atomic Redis Token Check (Lua)',
          code: `local cur = tonumber(redis.call('GET', KEYS[1]) or 0)\nif cur >= tonumber(ARGV[1]) then return 0 end\nredis.call('INCR', KEYS[1])\nreturn 1`,
        },
        nodes: [
          node('g1', 'gateway', 200, 170, 'Gateway 1'),
          node('g2', 'gateway', 200, 360, 'Gateway 2'),
          node('red', 'cache', 700, 265, 'Redis Atomic Lua', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'g1', 'red', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'g2', 'red', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 10,
        title: 'Multi-Key Rules & Fail-Open Safety',
        summary: 'Rate-limit by user, IP, and endpoint—and fail open if Redis blips.',
        paragraphs: [
          'Combine strict per-IP limits on /login with generous per-tenant limits on /api. And if your Redis rate-limiter cluster goes down, fail OPEN (allow traffic) rather than taking down your whole product!',
        ],
        nodes: [
          node('gw', 'gateway', 240, 265, 'Gateway Rules', { subLabel: 'IP + User + Route' }),
          node('red', 'cache', 690, 265, 'Redis Down? Fail Open!', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'gw', 'red', { dashed: true, tone: 'warn' })],
      }),
    ],
  },

  'timeouts-retries': {
    slug: 'timeouts-retries',
    steps: [
      step({
        step: 1,
        title: 'Slow Dependency Thread Pool Exhaustion',
        summary: 'A hung downstream DB freezes upstream worker pools across the whole site.',
        paragraphs: [
          'Without timeouts, a hanging Payment DB ties up every OrderService HTTP thread waiting 30+ seconds. Soon all threads block and even unrelated endpoints like /home fail!',
        ],
        nodes: [
          node('ord', 'server', 210, 265, 'Order Pool (100% Blocked!)', { status: 'overloaded', highlighted: true }),
          node('pay', 'database', 710, 265, 'Hung Payment DB', { status: 'down' }),
        ],
        edges: [edge('e1', 'ord', 'pay', { label: 'Waiting Forever...', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 2,
        title: 'Enforce Strict Connect & Read Timeouts',
        summary: 'Fail fast in milliseconds rather than hanging minutes.',
        paragraphs: [
          'Always configure explicit Connect Timeouts (e.g., 500ms) and Request/Read Timeouts (e.g., 2,000ms) on every RPC, HTTP, and SQL client—freeing worker threads immediately.',
        ],
        nodes: [
          node('ord', 'server', 210, 265, 'Order Pool (Healthy)', { highlighted: true }),
          node('pay', 'database', 710, 265, 'Slow DB (>2s Cut!)', { status: 'degraded' }),
        ],
        edges: [edge('e1', 'ord', 'pay', { label: 'Timeout @ 2s', tone: 'warn', packet: { color: 'warn' } })],
      }),
      step({
        step: 3,
        title: 'The Retry Storm Disaster',
        summary: 'Immediate retries multiply load 3x–10x on a struggling service!',
        paragraphs: [
          'When an overloaded service drops 50% of calls and every client immediately retries 3 times in a tight loop, traffic spikes 300%—crushing any chance of recovery.',
        ],
        nodes: [
          node('c', 'server', 180, 265, 'Clients × 3 Retries', { status: 'overloaded' }),
          node('pay', 'service', 700, 265, 'Crushed Under 3x Load!', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 'pay', { label: '3x Retry Storm!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 4,
        title: 'Exponential Backoff',
        summary: 'Double wait intervals between attempts: 1s -> 2s -> 4s -> 8s.',
        paragraphs: [
          'Spacing out retries exponentially relieves immediate pressure on recovering downstream databases and queues.',
        ],
        nodes: [
          node('c', 'server', 220, 265, 'Wait 1s -> 2s -> 4s', { highlighted: true }),
          node('s', 'service', 700, 265, 'Recovering Service'),
        ],
        edges: [edge('e1', 'c', 's', { label: '2^attempt Backoff', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 5,
        title: 'Adding Full Jitter Breaks Synchronization',
        summary: 'Randomize retry delays so 10k clients don’t retry in lockstep.',
        paragraphs: [
          'If 10,000 callers fail at t=0 and all wait exactly 2.0s, they create a synchronized spike at t=2.0s! Multiplying backoff by random(0, 1) ("Full Jitter") spreads load smoothly.',
        ],
        code: {
          language: 'typescript',
          title: 'Exponential Backoff with Full Jitter',
          code: `const exp = Math.min(MAX_MS, BASE_MS * 2 ** attempt);\nconst sleepMs = Math.floor(Math.random() * exp);`,
        },
        nodes: [
          node('c', 'server', 200, 265, '10k Clients + Jitter'),
          node('s', 'service', 700, 265, 'Smooth Recovery!', { status: 'healthy', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { label: 'Spread Smoothly', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 6,
        title: 'Retry Budgets & No Multi-Hop Chained Retries',
        summary: 'Never retry at every layer (3 × 3 × 3 = 27x amplification!).',
        paragraphs: [
          'If Layer A retries Layer B 3 times, and B retries C 3 times, a slowdown in C amplifies 9x–27x! Cap total retry budget (e.g., 10% extra requests) and retry primarily at one edge layer.',
        ],
        nodes: [
          node('a', 'gateway', 150, 265, 'Edge (Retry Budget 10%)', { highlighted: true }),
          node('b', 'service', 490, 265, 'Service B (No Retry)'),
          node('c', 'database', 820, 265, 'DB C'),
        ],
        edges: [
          edge('e1', 'a', 'b', { tone: 'success' }),
          edge('e2', 'b', 'c', { tone: 'default' }),
        ],
      }),
      step({
        step: 7,
        title: 'Circuit Breaker: Closed -> Open',
        summary: 'Trip OPEN when failure rate exceeds threshold, failing locally in 0ms.',
        paragraphs: [
          'Once a downstream service crosses e.g. 50% failures over 20 calls, the Circuit Breaker trips OPEN—returning fallback/error immediately in 0ms without sending a single doomed network call!',
        ],
        nodes: [
          node('ord', 'server', 190, 265, 'Order Service'),
          node('cb', 'lock', 500, 265, 'Circuit OPEN (0ms Fail)', { status: 'down', highlighted: true }),
          node('pay', 'service', 820, 265, 'Protected Dead Service'),
        ],
        edges: [edge('e1', 'ord', 'cb', { label: 'Short-Circuit!', tone: 'error', packet: { color: 'err' } })],
        customWidget: { kind: 'circuit-breaker' },
      }),
      step({
        step: 8,
        title: 'Circuit Breaker: Half-Open Recovery Probe',
        summary: 'After cooldown, allow a tiny canary probe before closing circuit again.',
        paragraphs: [
          'After 30 seconds OPEN, the breaker switches to HALF-OPEN and sends 1–3 test probes. If they succeed, normal traffic resumes (CLOSED); if they fail, it trips OPEN for another cooldown.',
        ],
        nodes: [
          node('cb', 'lock', 490, 265, 'HALF-OPEN Canary Probe', { status: 'degraded', highlighted: true }),
        ],
        edges: [],
        customWidget: { kind: 'circuit-breaker' },
      }),
      step({
        step: 9,
        title: 'The Bulkhead Pattern (Compartmentalization)',
        summary: 'Isolate connection/thread pools so one slow feature never sinks the ship.',
        paragraphs: [
          'Named after watertight ship compartments: give Recommendations its own bounded 10-connection pool separate from Checkout’s 50-connection pool so slow Recommendations never starves Checkout!',
        ],
        nodes: [
          node('chk', 'server', 240, 170, 'Checkout Pool (50 conns)', { status: 'healthy', highlighted: true }),
          node('rec', 'server', 240, 360, 'Recs Pool (10 conns)', { status: 'overloaded' }),
          node('pay', 'database', 720, 170, 'Checkout Fast!'),
          node('ml', 'service', 720, 360, 'ML Slow (Isolated)'),
        ],
        edges: [
          edge('e1', 'chk', 'pay', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'rec', 'ml', { tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 10,
        title: 'Safe Mutating Retries via Idempotency Keys',
        summary: 'Attach a client-generated UUID so retrying POST /charge never double-bills.',
        paragraphs: [
          'If a network drop occurs AFTER Stripe charges the card yet BEFORE the response arrives, retrying without an Idempotency-Key charges twice! Storing the key + cached result in DB guarantees exactly-once effects.',
        ],
        code: {
          language: 'http',
          title: 'Idempotent Mutation Request',
          code: `POST /v1/charges\nIdempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d\n{ "amount_cents": 499 }`,
        },
        nodes: [
          node('c', 'browser', 190, 265, 'Client Retries w/ Key'),
          node('srv', 'lock', 680, 265, 'Idempotency Table -> Cached 200 OK', { highlighted: true }),
        ],
        edges: [edge('e1', 'c', 'srv', { label: 'Same Key = 1 Charge!', tone: 'success', packet: { color: 'res' } })],
      }),
    ],
  },

  observability: {
    slug: 'observability',
    steps: [
      step({
        step: 1,
        title: 'Monitoring vs Observability',
        summary: 'Monitoring tells you "what is broken"; Observability reveals "why".',
        paragraphs: [
          'Traditional alerts tell you CPU > 90% or HTTP 500s rose. Observability lets you interrogate high-cardinality telemetry (Logs, Metrics, Traces) to diagnose novel bugs you never predicted.',
        ],
        nodes: [
          node('ms', 'service', 220, 265, '12 Microservices', { status: 'degraded' }),
          node('obs', 'registry', 700, 265, 'Logs + Metrics + Traces', { highlighted: true }),
        ],
        edges: [edge('e1', 'ms', 'obs', { label: 'OpenTelemetry', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 2,
        title: 'Pillar 1: Structured JSON Logs',
        summary: 'Emit machine-parseable JSON events tagged with trace_id and user_id.',
        paragraphs: [
          'Unstructured text ("Error connecting") breaks grep at scale. Structured JSON logs allow instant filtering across terabytes (`WHERE service="inventory" AND trace_id="8f91"`).',
        ],
        code: {
          language: 'json',
          title: 'Structured JSON Log Event',
          code: `{\n  "ts": "2026-11-30T15:02:11Z",\n  "level": "error",\n  "service": "inventory",\n  "trace_id": "8f91a2c4",\n  "duration_ms": 390,\n  "msg": "lock_wait_timeout"\n}`,
        },
        nodes: [
          node('app', 'server', 200, 265, 'App stdout JSON'),
          node('log', 'storage', 690, 265, 'Log Aggregator (Loki/ELK)', { highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'log', { label: 'Structured Shipper', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 3,
        title: 'Pillar 2: Metrics (Counters, Gauges, Histograms)',
        summary: 'Cheap numeric time-series power real-time dashboards and SLO alerts.',
        paragraphs: [
          'Unlike verbose logs, metrics store tiny numeric aggregates in Prometheus/ClickHouse: Counters (total_requests), Gauges (active_sockets), and Histograms (latency buckets for P99).',
        ],
        nodes: [
          node('app', 'server', 200, 265, '/metrics Endpoint'),
          node('prom', 'database', 690, 265, 'Prometheus TSDB', { subLabel: 'Scrapes 15s', highlighted: true }),
        ],
        edges: [edge('e1', 'prom', 'app', { label: 'Pull Scrape', tone: 'success' })],
      }),
      step({
        step: 4,
        title: 'RED & USE Methods for Dashboards',
        summary: 'Track Rate/Errors/Duration for services; Utilization/Saturation/Errors for hardware.',
        paragraphs: [
          'Every service dashboard should answer 3 questions at a glance (RED): request Rate, Error rate, and Duration P50/P99. Every DB/node adds Utilization, Saturation, and hardware Errors (USE).',
        ],
        nodes: [
          node('red', 'gateway', 270, 265, 'RED (Services)', { subLabel: 'Rate • Errors • Duration', highlighted: true }),
          node('use', 'server', 700, 265, 'USE (Resources)', { subLabel: 'Util • Saturation • Errors' }),
        ],
        edges: [],
      }),
      step({
        step: 5,
        title: 'Pillar 3: Distributed Tracing Context Propagation',
        summary: 'Pass W3C traceparent header across every HTTP, gRPC, and Kafka hop.',
        paragraphs: [
          'When a user hits the API Gateway, it generates a global TraceID and propagates it in the traceparent header across every downstream service and queue message—stitching the full tree together.',
        ],
        nodes: [
          node('gw', 'gateway', 150, 265, 'Gateway (TraceID=8f91)', { highlighted: true }),
          node('ord', 'service', 490, 265, 'OrderSvc (Span 2)'),
          node('inv', 'service', 820, 265, 'InventorySvc (Span 3)'),
        ],
        edges: [
          edge('e1', 'gw', 'ord', { label: 'traceparent', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'ord', 'inv', { label: 'traceparent', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Trace Waterfall Pinpoints the Culprit',
        summary: 'Spot immediately that InventorySvc spent 390ms out of 448ms total!',
        paragraphs: [
          'Looking at the span waterfall below, you instantly see Auth took 12ms and Stripe took 24ms—while InventoryService.lockStock burned 390ms on an N+1 query!',
        ],
        nodes: [
          node('wf', 'registry', 490, 265, 'Trace Span Timeline', { highlighted: true }),
        ],
        edges: [],
        customWidget: { kind: 'waterfall-trace', props: { mode: 'otel' } },
      }),
      step({
        step: 7,
        title: 'Trace Sampling: Head vs Tail Sampling',
        summary: 'Keep costs sane by recording 1% normal traces + 100% errors/slow traces.',
        paragraphs: [
          'Storing 100% of spans at 100,000 QPS costs a fortune. Head sampling picks 1% upfront at the gateway; Tail sampling buffers briefly at the collector so 100% of 5xx errors and P99 outliers are ALWAYS kept!',
        ],
        nodes: [
          node('col', 'gateway', 220, 265, 'OTel Collector'),
          node('ok', 'storage', 690, 160, 'Normal 200s (Sample 1%)'),
          node('err', 'storage', 690, 370, '5xx & Slow >400ms (Keep 100%!)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'col', 'ok', { tone: 'default' }),
          edge('e2', 'col', 'err', { tone: 'warn', packet: { color: 'warn' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Correlating Metrics -> Exemplars -> Logs',
        summary: 'Jump seamlessly from a P99 chart spike to the exact Trace and Log lines.',
        paragraphs: [
          'Modern stacks attach TraceID "exemplars" onto Prometheus histogram buckets—allowing one click on a Grafana latency spike to open the exact slow trace and scoped JSON logs.',
        ],
        nodes: [
          node('m', 'cache', 180, 265, 'P99 Spike Chart'),
          node('t', 'registry', 500, 265, 'Exemplar Trace #8f91', { highlighted: true }),
          node('l', 'storage', 820, 265, 'Filtered JSON Logs'),
        ],
        edges: [
          edge('e1', 'm', 't', { label: '1 Click', tone: 'active' }),
          edge('e2', 't', 'l', { label: 'TraceID', tone: 'success' }),
        ],
      }),
      step({
        step: 9,
        title: 'Alert on SLO Burn Rate, Not Noisy Symptoms',
        summary: 'Page engineers only when user-facing error budgets burn fast.',
        paragraphs: [
          'Paging at 3 AM because one pod hit 85% CPU causes alert fatigue. Page only on user-visible SLO error-budget burn (e.g., checkout 5xx > 1% for 5 mins) while keeping CPU alerts as Slack warnings.',
        ],
        nodes: [
          node('cpu', 'server', 240, 265, 'CPU 85% (Slack Only)', { status: 'degraded' }),
          node('slo', 'lock', 700, 265, 'Error Budget Burn > 14x (PAGE!)', { status: 'down', highlighted: true }),
        ],
        edges: [],
      }),
    ],
  },
};

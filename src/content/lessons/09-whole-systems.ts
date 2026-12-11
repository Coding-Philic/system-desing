import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS: Record<string, LessonContent> = {
  'hld-lld': {
    slug: 'hld-lld',
    steps: [
      step({
        step: 1,
        title: 'Don’t Jump Straight to Boxes & Buzzwords',
        summary: 'Drawing Kafka + Cassandra in minute 1 without requirements misses the mark.',
        paragraphs: [
          'Senior system design is driven by constraints—not memorized buzzwords. Every architectural choice (SQL vs NoSQL, sync vs async, cache vs DB) only makes sense relative to scale, consistency, and latency targets.',
        ],
        nodes: [
          node('bad', 'attacker', 240, 265, 'Guessing Tools Blindly', { status: 'down' }),
          node('good', 'gateway', 700, 265, 'Requirements -> Math -> Design', { status: 'healthy', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 2,
        title: 'Phase 1: Clarify Functional & Non-Functional Requirements',
        summary: 'Lock down top 3 user journeys, latency SLOs, consistency needs, and scale.',
        paragraphs: [
          'Spend the first 5 minutes scoping: Which 3 core features are in scope? What is DAU/QPS? Is 500ms stale feed acceptable (AP), or is strong balance accuracy mandatory (CP)?',
        ],
        nodes: [
          node('fn', 'client', 250, 265, 'Functional: Top 3 Flows'),
          node('nfn', 'lock', 700, 265, 'Non-Functional: P99, Consistency, Scale', { highlighted: true }),
        ],
        edges: [edge('e1', 'fn', 'nfn', { label: 'Drives Architecture', tone: 'active' })],
      }),
      step({
        step: 3,
        title: 'Phase 2: Back-of-Envelope Math',
        summary: 'Quantify Read QPS, Write QPS, 5-year storage, and bandwidth in 3 minutes.',
        paragraphs: [
          'Numbers reveal bottlenecks immediately: 40 write QPS fits easily on 1 Postgres primary; 400,000 write QPS demands sharding or partitioned logs.',
        ],
        nodes: [
          node('qps', 'cache', 250, 265, 'Read vs Write QPS'),
          node('cap', 'storage', 700, 265, '5-Yr Storage & RAM Cache Size', { highlighted: true }),
        ],
        edges: [edge('e1', 'qps', 'cap', { tone: 'success' })],
      }),
      step({
        step: 4,
        title: 'Phase 3: API Contract & Core Entities',
        summary: 'Define crisp endpoints (REST/gRPC/WebSocket) and key data models.',
        paragraphs: [
          'Sketching 3–4 concrete request/response payloads grounds the entire conversation and exposes pagination, auth, and idempotency requirements early.',
        ],
        nodes: [
          node('api', 'gateway', 490, 265, 'POST /items  |  GET /items?cursor=...', { highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 5,
        title: 'Phase 4: Minimal Working High-Level Design (HLD)',
        summary: 'Connect Client -> LB -> App -> DB end-to-end before optimizing.',
        paragraphs: [
          'Trace both the Write Path and Read Path through simple core boxes first so you have a complete, working baseline.',
        ],
        nodes: [
          node('c', 'browser', 150, 265, 'Client'),
          node('lb', 'loadbalancer', 400, 265, 'Load Balancer'),
          node('app', 'server', 640, 265, 'App Service'),
          node('db', 'database', 870, 265, 'Primary DB', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'c', 'lb', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 'app', { tone: 'active' }),
          edge('e3', 'app', 'db', { tone: 'success' }),
        ],
      }),
      step({
        step: 6,
        title: 'Phase 5: Scale & Bottleneck Deep Dive',
        summary: 'Justify every Cache, Read Replica, Shard, Queue, and CDN with math.',
        paragraphs: [
          'Now ask: "Where does this baseline break?" Read-heavy -> add Redis & Replicas. Slow background work -> add Queue. Massive storage -> Shard by key.',
        ],
        nodes: [
          node('c', 'browser', 130, 265, 'Client'),
          node('cdn', 'cdn', 320, 130, 'CDN'),
          node('app', 'server', 440, 265, 'Stateless App', { highlighted: true }),
          node('red', 'cache', 730, 140, 'Redis Cache'),
          node('db', 'database', 730, 280, 'Sharded DBs'),
          node('q', 'queue', 730, 420, 'Async Queue'),
        ],
        edges: [
          edge('e1', 'c', 'cdn', { tone: 'success' }),
          edge('e2', 'c', 'app', { tone: 'active' }),
          edge('e3', 'app', 'red', { tone: 'success' }),
          edge('e4', 'app', 'db', { tone: 'active' }),
          edge('e5', 'app', 'q', { tone: 'active' }),
        ],
      }),
      step({
        step: 7,
        title: 'Phase 6: Zoom Into Low-Level Design (LLD)',
        summary: 'Specify exact DB tables, composite indexes, cache keys, and class interfaces.',
        paragraphs: [
          'LLD bridges architecture diagrams to maintainable code: exact SQL schemas, partition/clustering keys, state machine transitions, and strategy interfaces.',
        ],
        code: {
          language: 'sql',
          title: 'LLD Schema & Index Precision',
          code: `CREATE TABLE posts (\n  id BIGINT PRIMARY KEY,          -- Snowflake ID\n  author_id BIGINT NOT NULL,\n  created_at TIMESTAMPTZ NOT NULL\n);\nCREATE INDEX idx_author_time ON posts(author_id, created_at DESC);`,
        },
        nodes: [
          node('lld', 'registry', 490, 265, 'LLD: Tables + Indexes + Interfaces + Locks', { highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 8,
        title: 'Phase 7: Failure Modes, Security & Observability',
        summary: 'Walk through dead nodes, hot keys, rate limits, and P99 alerts.',
        paragraphs: [
          'Demonstrate production maturity by tracing what happens when a cache server dies, a hot celebrity overwhelms a shard, or a network partition hits.',
        ],
        nodes: [
          node('fail', 'lock', 250, 265, 'Failover + Rate Limit'),
          node('obs', 'registry', 700, 265, 'Traces + SLO Alerts', { highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 9,
        title: 'The 45-Minute Design Blueprint',
        summary: '5m Scope -> 5m Math -> 15m HLD -> 15m Deep Dive/LLD -> 5m Failures.',
        paragraphs: [
          'Use this exact repeatable loop across the next three real-world system designs: URL Shortener, News Feed, and Chat System.',
        ],
        nodes: [
          node('s1', 'client', 140, 265, '1. Scope (5m)'),
          node('s2', 'cache', 370, 265, '2. Math (5m)'),
          node('s3', 'gateway', 610, 265, '3. HLD+LLD (30m)', { highlighted: true }),
          node('s4', 'lock', 850, 265, '4. Failures (5m)'),
        ],
        edges: [
          edge('e1', 's1', 's2', { tone: 'active' }),
          edge('e2', 's2', 's3', { tone: 'success' }),
          edge('e3', 's3', 's4', { tone: 'success' }),
        ],
      }),
    ],
  },

  'url-shortener': {
    slug: 'url-shortener',
    steps: [
      step({
        step: 1,
        title: 'Requirements & Napkin Math (100:1 Read-Heavy)',
        summary: '100M new URLs/month (~40 Write QPS, ~4,000 Read QPS), 7-char codes.',
        paragraphs: [
          'Core flows: shorten long URL, redirect short code fast (<20ms), optional custom alias, expiration, and click analytics. Storage over 5 years: 100M × 60 months × 500B ≈ 3 TB.',
        ],
        nodes: [
          node('w', 'server', 240, 265, 'Writes: ~40 QPS'),
          node('r', 'cache', 700, 265, 'Reads: ~4,000+ QPS (100:1!)', { highlighted: true }),
        ],
        edges: [],
        metrics: [{ label: 'Read:Write', value: '100:1', tone: 'good' }, { label: '5-Yr Storage', value: '~3 TB', tone: 'good' }],
      }),
      step({
        step: 2,
        title: 'Base62 Encoding Capacity (62^7 = 3.52 Trillion)',
        summary: 'Use [0–9, a–z, A–Z] to encode 64-bit integers into short 7-character URLs.',
        paragraphs: [
          'Base62 avoids URL-unfriendly symbols (+, /). With 7 characters, 62^7 = 3,521,614,606,208 unique links—enough for 100M URLs/month for nearly 3,000 years!',
        ],
        code: {
          language: 'typescript',
          title: 'Base62 Encoder',
          code: `const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';\nfunction toBase62(num: bigint): string {\n  let s = '';\n  while (num > 0n) { s = ALPHABET[Number(num % 62n)] + s; num /= 62n; }\n  return s.padStart(7, '0');\n}`,
        },
        nodes: [
          node('id', 'cache', 240, 265, 'ID: 12,345,678,901'),
          node('b62', 'gateway', 700, 265, 'sho.rt/dnh29xK (Base62)', { highlighted: true }),
        ],
        edges: [edge('e1', 'id', 'b62', { label: 'Base62 Encode', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 3,
        title: 'Why Hashing Long URLs Causes Collisions',
        summary: 'Truncating MD5/SHA-256 to 7 chars risks collisions requiring DB checks.',
        paragraphs: [
          'If you take the first 7 chars of MD5(long_url), birthday-paradox collisions start happening—forcing expensive DB existence checks and retry salts on every write.',
        ],
        nodes: [
          node('md5', 'server', 220, 265, 'MD5(url)[:7]'),
          node('db', 'database', 690, 265, 'Collision Check Loop!', { status: 'degraded', highlighted: true }),
        ],
        edges: [edge('e1', 'md5', 'db', { label: 'Retry If Exists!', tone: 'warn', bidirectional: true })],
      }),
      step({
        step: 4,
        title: 'Clean Generation: Distributed ID / Key Generation Service (KGS)',
        summary: 'Convert unique distributed counter/Snowflake IDs or pre-generated unused keys.',
        paragraphs: [
          'Assign non-overlapping ID ranges from ZooKeeper/etcd (or Snowflake/Ticket IDs) and Base62-encode them—zero collision checks ever needed! Optionally scramble bits via Feistel cipher so URLs aren’t sequentially guessable.',
        ],
        nodes: [
          node('kgs', 'registry', 220, 265, 'ID Range / KGS (RAM)', { highlighted: true }),
          node('wr', 'server', 700, 265, 'Write Svc (0 Collisions!)', { status: 'healthy' }),
        ],
        edges: [edge('e1', 'kgs', 'wr', { label: 'Unique Batch', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 5,
        title: 'Write Path: POST /api/v1/shorten',
        summary: 'Validate URL -> mint short code -> write DB -> warm Redis -> return 201.',
        paragraphs: [
          'Rate limit creator IP/account, check URL safety blocklist, fetch next unique code, persist {short_code, long_url, expires_at}, and optionally pre-warm Redis so immediate shares hit cache.',
        ],
        nodes: [
          node('c', 'browser', 130, 265, 'Creator'),
          node('api', 'server', 420, 265, 'Write Service', { highlighted: true }),
          node('db', 'database', 760, 170, 'URL DB'),
          node('red', 'cache', 760, 360, 'Warm Redis'),
        ],
        edges: [
          edge('e1', 'c', 'api', { label: 'POST /shorten', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'api', 'db', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'api', 'red', { tone: 'success' }),
        ],
      }),
      step({
        step: 6,
        title: 'Read Path: GET /:code (Redis Read-Heavy Acceleration)',
        summary: '95%+ redirects hit Redis RAM in <1ms; misses fall back to DB + Bloom filter.',
        paragraphs: [
          'To handle 4,000–40,000+ redirect QPS, Read Services check an LRU Redis cluster first. An in-memory Bloom Filter also rejects bogus 404 random codes immediately without hitting SQL!',
        ],
        nodes: [
          node('c', 'browser', 130, 265, 'Clicker'),
          node('rd', 'server', 400, 265, 'Read Service'),
          node('red', 'cache', 720, 160, 'Redis LRU (96% Hit!)', { highlighted: true }),
          node('db', 'database', 720, 370, 'DB Replica (Miss)'),
        ],
        edges: [
          edge('e1', 'c', 'rd', { label: 'GET /dnh29xK', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'rd', 'red', { label: '<1ms HIT', tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'rd', 'db', { label: '4% Miss', dashed: true }),
        ],
      }),
      step({
        step: 7,
        title: '301 (Permanent) vs 302 (Temporary) Redirect',
        summary: '301 offloads traffic to browser cache; 302 keeps analytics accurate.',
        paragraphs: [
          'HTTP 301 instructs browsers to cache the destination permanently—cutting server load on repeat clicks, yet hiding click analytics! Return HTTP 302 (or 307) when tracking clicks or changing destinations dynamically.',
        ],
        nodes: [
          node('r301', 'cdn', 250, 265, '301 Permanent', { subLabel: 'Browser Cached (No Analytics)' }),
          node('r302', 'gateway', 700, 265, '302 Temporary', { subLabel: 'Hits Server (Full Analytics)', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 8,
        title: 'Non-Blocking Click Analytics Pipeline',
        summary: 'Never write analytics to SQL synchronously during redirect!',
        paragraphs: [
          'Return the 302 redirect immediately (<10ms) and fire a lightweight click event {code, country, user_agent, ts} asynchronously into Kafka -> Flink/ClickHouse batch sink.',
        ],
        nodes: [
          node('rd', 'server', 170, 265, 'Read Svc (302 Fast!)'),
          node('k', 'stream', 500, 265, 'Kafka Click Stream', { highlighted: true }),
          node('dw', 'database', 820, 265, 'ClickHouse Analytics'),
        ],
        edges: [
          edge('e1', 'rd', 'k', { label: 'Async Fire', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'k', 'dw', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 9,
        title: 'Database Sharding by short_code',
        summary: 'No cross-row joins needed—partition cleanly across shards by hash(short_code).',
        paragraphs: [
          'URL lookup is pure key-value! Partitioning tables across shards by hash(short_code) scales storage and write throughput indefinitely without cross-shard joins.',
        ],
        nodes: [
          node('rd', 'loadbalancer', 200, 265, 'hash(short_code)'),
          node('s1', 'database', 690, 160, 'Shard 1'),
          node('s2', 'database', 690, 370, 'Shard 2', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'rd', 's1', { tone: 'success' }),
          edge('e2', 'rd', 's2', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 10,
        title: 'Security, Abuse & Expiration Cleanup',
        summary: 'Rate-limit link creation, scan phishing URLs, and purge expired links lazily.',
        paragraphs: [
          'Protect against spam/malware short links with Safe Browsing checks, enforce rate limits on POST /shorten, and expire old rows lazily on read plus nightly TTL sweep jobs.',
        ],
        nodes: [
          node('rl', 'lock', 230, 265, 'Rate Limiter + SafeBrowsing', { highlighted: true }),
          node('db', 'database', 700, 265, 'Lazy Expire + Sweep Job'),
        ],
        edges: [edge('e1', 'rl', 'db', { tone: 'success' })],
      }),
      step({
        step: 11,
        title: 'Complete URL Shortener Architecture',
        summary: 'Putting Write, Read Cache, Shards, and Async Analytics together.',
        paragraphs: [
          'Notice how separate scaling of Read Services + Redis from Write Services + KGS + Kafka Analytics cleanly mirrors the 100:1 read-heavy nature of the problem.',
        ],
        nodes: [
          node('c', 'browser', 110, 265, 'Users'),
          node('gw', 'gateway', 310, 265, 'LB + Rate Limit'),
          node('wr', 'server', 560, 140, 'Write + KGS'),
          node('rd', 'server', 560, 370, 'Read Svc', { highlighted: true }),
          node('red', 'cache', 840, 280, 'Redis Cluster'),
          node('db', 'database', 840, 130, 'Sharded URL DB'),
          node('k', 'stream', 840, 430, 'Kafka Analytics'),
        ],
        edges: [
          edge('e1', 'c', 'gw', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'gw', 'wr', { tone: 'active' }),
          edge('e3', 'gw', 'rd', { tone: 'success', packet: { color: 'res' } }),
          edge('e4', 'wr', 'db', { tone: 'success' }),
          edge('e5', 'rd', 'red', { tone: 'success', packet: { color: 'res' } }),
          edge('e6', 'rd', 'k', { dashed: true, tone: 'active' }),
        ],
      }),
    ],
  },

  'news-feed': {
    slug: 'news-feed',
    steps: [
      step({
        step: 1,
        title: 'Requirements & Scale Targets',
        summary: '300M DAU, <200ms feed load, 200 average friends vs 50M-follower celebrities.',
        paragraphs: [
          'Two core flows: Publish a post (with text + media) and Render personalized home timeline cleanly under 200ms even when users follow hundreds of accounts.',
        ],
        nodes: [
          node('pub', 'mobile', 220, 265, 'Post Author'),
          node('rd', 'browser', 700, 265, 'Feed Reader (<200ms)', { highlighted: true }),
        ],
        edges: [],
        metrics: [{ label: 'DAU', value: '300M', tone: 'neutral' }, { label: 'Feed P99', value: '<200 ms', tone: 'good' }],
      }),
      step({
        step: 2,
        title: 'Why Naive SQL Pull Collapses at Scale',
        summary: 'Joining posts × 500 followed users & sorting on every page load chokes DBs.',
        paragraphs: [
          'Running SELECT * FROM posts WHERE author_id IN (SELECT followee FROM follows WHERE follower=me) ORDER BY ts DESC across sharded tables on every home refresh destroys database latency.',
        ],
        nodes: [
          node('rd', 'browser', 170, 265, 'Home Refresh'),
          node('db', 'database', 690, 265, 'Massive Fan-In SQL JOIN!', { status: 'overloaded', highlighted: true }),
        ],
        edges: [edge('e1', 'rd', 'db', { label: 'Slow 2.5s Query!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 3,
        title: 'Fan-Out-on-Write (Push Model)',
        summary: 'Pre-compute followers’ Redis timeline lists immediately when a post is published.',
        paragraphs: [
          'When Alice (200 followers) posts, Post Service saves to DB and enqueues a Fan-Out job. Workers push just the new post_id into all 200 followers’ pre-built Redis Timeline Lists.',
        ],
        nodes: [
          node('al', 'mobile', 120, 265, 'Alice Posts'),
          node('ps', 'server', 360, 265, 'Post Svc'),
          node('w', 'worker', 610, 265, 'Fan-Out Workers', { highlighted: true }),
          node('red', 'cache', 860, 265, '200 Followers Redis Lists'),
        ],
        edges: [
          edge('e1', 'al', 'ps', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'ps', 'w', { tone: 'active', packet: { color: 'req' } }),
          edge('e3', 'w', 'red', { label: 'LPUSH post_id', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 4,
        title: 'Blazing Fast O(1) Feed Reads',
        summary: 'Opening the home screen simply fetches LRANGE 0..20 from Redis (<10ms).',
        paragraphs: [
          'Because the timeline was assembled at write time, Bob opening his feed hits his single Redis key timeline:bob and reads the newest post IDs instantly!',
        ],
        nodes: [
          node('bob', 'mobile', 170, 265, 'Bob Opens Feed'),
          node('fs', 'server', 490, 265, 'Feed Service'),
          node('red', 'cache', 810, 265, 'Redis timeline:bob (<5ms)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'bob', 'fs', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'fs', 'red', { label: 'LRANGE 0 20', tone: 'success', bidirectional: true, packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 5,
        title: 'The Celebrity Problem Breaks Pure Push!',
        summary: 'A star with 50M followers posting triggers 50,000,000 Redis writes at once!',
        paragraphs: [
          'If Taylor Swift or a major news outlet posts, pushing to 50M Redis lists saturates worker queues ("fan-out lag")—delaying delivery by minutes or hours and thrashing inactive users’ memory!',
        ],
        nodes: [
          node('cel', 'mobile', 160, 265, 'Celebrity (50M Followers)', { status: 'overloaded' }),
          node('w', 'worker', 500, 265, '50M Redis Writes Stalled!', { status: 'down', highlighted: true }),
          node('red', 'cache', 830, 265, 'Queue Backlogged!'),
        ],
        edges: [edge('e1', 'cel', 'w', { label: '50M Jobs!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 6,
        title: 'Fan-Out-on-Read (Pull) for Celebrities',
        summary: 'Never push celebrity posts—pull their small outbox list only when a reader loads.',
        paragraphs: [
          'Skip pushing for VIP accounts (>10k followers). Instead, maintain one compact outbox cache per celebrity; active readers simply pull from the VIPs they actually follow on feed open!',
        ],
        nodes: [
          node('cel', 'mobile', 190, 160, 'Celebrity Post -> VIP Cache'),
          node('rd', 'server', 680, 265, 'Reader Pulls VIP Outbox on Read', { highlighted: true }),
        ],
        edges: [edge('e1', 'cel', 'rd', { label: 'Pull Only for Active Readers', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 7,
        title: 'The Hybrid Fan-Out Architecture',
        summary: 'Push normal friends into Redis timeline + Pull & merge VIP posts at read time!',
        paragraphs: [
          'Twitter/Instagram combine both: push posts from ordinary accounts (<10k followers) into followers’ Redis lists, skip push for celebrities, and merge the two lists dynamically in Feed Service!',
        ],
        nodes: [
          node('fs', 'server', 200, 265, 'Feed Service (Merge)', { highlighted: true }),
          node('tl', 'cache', 690, 150, 'Pre-computed Friend Timeline'),
          node('vip', 'cache', 690, 380, 'Celebrity Outbox Posts'),
        ],
        edges: [
          edge('e1', 'fs', 'tl', { label: 'Push Cache', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'fs', 'vip', { label: 'Pull Merge', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Memory Optimization: Store Only IDs & Hydrate',
        summary: 'Keep 8-byte Snowflake post_ids in timeline lists; hydrate content from caches.',
        paragraphs: [
          'Storing full post text inside 10,000 followers’ lists wastes terabytes of RAM and makes edits impossible! Store only compact 64-bit post_id + author_id, then batch-hydrate text and profiles from Post/User Redis caches.',
        ],
        nodes: [
          node('fs', 'server', 170, 265, 'Feed Svc'),
          node('tl', 'cache', 500, 160, 'Timeline: [id1, id2...] (8B ea)'),
          node('hyd', 'cache', 790, 360, 'Post + User Caches (Hydrate)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'fs', 'tl', { tone: 'success' }),
          edge('e2', 'fs', 'hyd', { label: 'MGET Posts/Users', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 9,
        title: 'Media & CDN Offload',
        summary: 'Photos and videos stream straight from Edge CDN PoPs via URLs.',
        paragraphs: [
          'Hydrated feed JSON contains only CDN image/video URLs—leaving heavy media delivery offloaded from Feed Services completely.',
        ],
        nodes: [
          node('mob', 'mobile', 190, 265, 'Feed UI'),
          node('cdn', 'cdn', 690, 265, 'Media Edge CDN', { highlighted: true }),
        ],
        edges: [edge('e1', 'mob', 'cdn', { label: 'Lazy Load Images/Video', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 10,
        title: 'Keyset Cursor Pagination & ML Ranking',
        summary: 'Paginate by before_post_id (not OFFSET) and re-rank top candidates.',
        paragraphs: [
          'SQL OFFSET shifts awkwardly when new posts insert above! Keyset cursor pagination (?before=snowflake_id) stays rock-solid while an optional ML ranker scores top 200 candidate IDs.',
        ],
        code: {
          language: 'http',
          title: 'Keyset Cursor Feed Pagination',
          code: `GET /v1/feed?limit=20&before=81920491029412`,
        },
        nodes: [
          node('cand', 'cache', 230, 265, 'Top 200 Candidates'),
          node('ml', 'worker', 700, 265, 'ML Ranker + Cursor Slice', { highlighted: true }),
        ],
        edges: [edge('e1', 'cand', 'ml', { tone: 'active' })],
      }),
      step({
        step: 11,
        title: 'End-to-End News Feed Architecture',
        summary: 'Complete publish, hybrid fan-out, hydration, and media CDN design.',
        paragraphs: [
          'Together, hybrid fan-out, ID-only Redis timelines, batch hydration, and CDN delivery keep both posting and reading fast for hundreds of millions of daily active users.',
        ],
        nodes: [
          node('pub', 'mobile', 120, 150, 'Author'),
          node('rdr', 'mobile', 120, 380, 'Reader'),
          node('ps', 'server', 390, 150, 'Post Svc + Queue'),
          node('fs', 'server', 390, 380, 'Feed Hydration Svc', { highlighted: true }),
          node('red', 'cache', 740, 265, 'Redis Timelines + Post Cache'),
          node('db', 'database', 740, 110, 'Sharded Posts DB'),
          node('cdn', 'cdn', 740, 430, 'Media CDN'),
        ],
        edges: [
          edge('e1', 'pub', 'ps', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'ps', 'db', { tone: 'success' }),
          edge('e3', 'ps', 'red', { label: 'Async Push (Non-VIP)', tone: 'active' }),
          edge('e4', 'rdr', 'fs', { tone: 'success', packet: { color: 'res' } }),
          edge('e5', 'fs', 'red', { tone: 'success', bidirectional: true }),
          edge('e6', 'rdr', 'cdn', { dashed: true, tone: 'default' }),
        ],
      }),
    ],
  },

  'chat-system': {
    slug: 'chat-system',
    steps: [
      step({
        step: 1,
        title: 'Requirements & Scale (50M DAU, 40B Msgs/Day)',
        summary: 'Real-time 1:1 & group chat, strict ordering, offline sync, receipts, presence.',
        paragraphs: [
          'Unlike social feeds, chat demands bidirectional instant delivery, strict per-conversation message ordering, Sent/Delivered/Read states, multi-device sync, and online/last-seen presence.',
        ],
        nodes: [
          node('a', 'mobile', 200, 265, 'Alice Phone'),
          node('b', 'mobile', 740, 265, 'Bob Phone + Laptop', { highlighted: true }),
        ],
        edges: [edge('e1', 'a', 'b', { label: '<100ms Real-Time Chat', tone: 'success', bidirectional: true })],
        metrics: [{ label: 'Msgs/Day', value: '40B', tone: 'neutral' }, { label: 'Avg QPS', value: '~460k', tone: 'warn' }],
      }),
      step({
        step: 2,
        title: 'Dual Protocol Architecture (HTTPS + WebSockets)',
        summary: 'Use stateless REST for auth/settings and persistent WebSockets for messaging.',
        paragraphs: [
          'Login, profile edits, and media pre-signing work cleanly over normal HTTPS APIs. Once signed in, the app opens a single long-lived WebSocket connection to a Chat Gateway.',
        ],
        nodes: [
          node('c', 'mobile', 170, 265, 'Chat Client'),
          node('api', 'server', 640, 150, 'Stateless HTTPS (Auth/Profile)'),
          node('ws', 'gateway', 640, 380, 'Stateful WS Chat Server', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'c', 'api', { label: 'HTTPS REST', tone: 'default' }),
          edge('e2', 'c', 'ws', { label: 'Persistent WebSocket', tone: 'success', bidirectional: true, packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Service Discovery & Socket Routing Registry',
        summary: 'Track which stateful Chat Server holds each connected user’s open socket.',
        paragraphs: [
          'When Alice connects to WS-3 and Bob connects to WS-7, a fast Redis routing map records alice -> WS-3 and bob -> WS-7 so messages know exactly which gateway holds Bob’s socket.',
        ],
        nodes: [
          node('a', 'mobile', 140, 150, 'Alice -> WS-3'),
          node('ws3', 'gateway', 440, 150, 'WS Gateway 3'),
          node('ws7', 'gateway', 440, 380, 'WS Gateway 7', { highlighted: true }),
          node('reg', 'registry', 800, 265, 'Session Route Map', { subLabel: 'bob -> WS-7' }),
        ],
        edges: [
          edge('e1', 'a', 'ws3', { tone: 'success' }),
          edge('e2', 'ws3', 'reg', { label: 'Register', tone: 'active' }),
          edge('e3', 'ws7', 'reg', { label: 'Register Bob', tone: 'active' }),
        ],
      }),
      step({
        step: 4,
        title: '1:1 Message Delivery Flow (Both Online)',
        summary: 'Mint Snowflake ID -> persist -> ACK Sent -> route to recipient’s WS Gateway.',
        paragraphs: [
          'Alice sends text -> WS-3 assigns a time-sortable Snowflake message_id, persists the message, sends Sent ✓ back to Alice, looks up Bob’s gateway (WS-7), and delivers via Queue/PubSub.',
        ],
        nodes: [
          node('a', 'mobile', 110, 265, 'Alice'),
          node('ws3', 'gateway', 350, 265, 'WS-3 (+Snowflake)'),
          node('q', 'stream', 590, 265, 'Msg Sync / PubSub', { highlighted: true }),
          node('ws7', 'gateway', 800, 265, 'WS-7'),
          node('b', 'mobile', 940, 265, 'Bob'),
        ],
        edges: [
          edge('e1', 'a', 'ws3', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'ws3', 'q', { tone: 'active', packet: { color: 'req' } }),
          edge('e3', 'q', 'ws7', { tone: 'success', packet: { color: 'res' } }),
          edge('e4', 'ws7', 'b', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 5,
        title: 'Message Storage: Wide-Column KV (Cassandra / ScyllaDB)',
        summary: 'Partition by channel_id, cluster by Snowflake message_id DESC.',
        paragraphs: [
          'Chat workloads are massive append-heavy streams where 99% of reads request the newest 50 messages of one conversation! Partitioning by channel_id with Snowflake clustering makes history reads sequential and O(1).',
        ],
        code: {
          language: 'sql',
          title: 'Cassandra Chat Messages Schema',
          code: `CREATE TABLE messages (\n  channel_id BIGINT,\n  message_id BIGINT,  -- Snowflake (chronological!)\n  sender_id  BIGINT,\n  body       TEXT,\n  PRIMARY KEY ((channel_id), message_id)\n) WITH CLUSTERING ORDER BY (message_id DESC);`,
        },
        nodes: [
          node('ws', 'server', 200, 265, 'Chat Service'),
          node('cas', 'database', 690, 265, 'Cassandra Partitioned Store', { subLabel: 'PK: (channel_id, msg_id)', highlighted: true }),
        ],
        edges: [edge('e1', 'ws', 'cas', { label: 'Append-Fast LSM', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 6,
        title: 'Offline Recipient & Push Notifications',
        summary: 'Queue unread messages in Inbox Sync and wake device via APNs/FCM.',
        paragraphs: [
          'If Bob is offline (no WS route exists), Message Sync stores the undelivered pointer in Bob’s sync inbox and invokes Apple APNs / Google FCM to wake his phone screen.',
        ],
        nodes: [
          node('q', 'queue', 180, 265, 'Bob Offline Inbox', { queueDepth: 35 }),
          node('pn', 'service', 520, 265, 'APNs / FCM Push', { highlighted: true }),
          node('b', 'mobile', 840, 265, 'Bob Phone (Woken Up)', { status: 'degraded' }),
        ],
        edges: [
          edge('e1', 'q', 'pn', { tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'pn', 'b', { label: 'Push Alert', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 7,
        title: 'Multi-Device Sync via cur_max_msg_id',
        summary: 'Each device (Phone, Laptop) tracks its own highest synced message_id.',
        paragraphs: [
          'Bob’s laptop was closed all weekend while his phone read chats. When Laptop reconnects, it sends {last_msg_id: 9012} and pulls ONLY messages > 9012 directly from the Sync Service.',
        ],
        nodes: [
          node('ph', 'mobile', 190, 160, 'Phone (cur_id=9500)'),
          node('lp', 'browser', 190, 370, 'Laptop (cur_id=9012)', { highlighted: true }),
          node('sync', 'database', 700, 265, 'Sync WHERE msg_id > 9012', { status: 'healthy' }),
        ],
        edges: [edge('e1', 'lp', 'sync', { label: 'Delta Sync!', tone: 'success', bidirectional: true, packet: { color: 'res' } })],
      }),
      step({
        step: 8,
        title: 'Sent, Delivered & Read Receipts (✓ -> ✓✓)',
        summary: 'Recipient client ACKs back through the gateway to update sender UI state.',
        paragraphs: [
          'Single tick (✓) = stored on server. Double tick (✓✓) = Bob’s WebSocket received payload. Blue ✓✓ = Bob opened the thread and sent a read cursor update.',
        ],
        nodes: [
          node('a', 'mobile', 180, 265, 'Alice Sees Blue ✓✓', { status: 'healthy', highlighted: true }),
          node('b', 'mobile', 720, 265, 'Bob Reads -> Sends ACK'),
        ],
        edges: [edge('e1', 'b', 'a', { label: 'READ_ACK(msg_id)', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 9,
        title: 'Small Group Chat vs Large Channels',
        summary: 'Copy to each inbox for small groups (<500); read shared channel timeline for huge rooms.',
        paragraphs: [
          'For a 12-person family chat, pushing msg_id into 12 member sync queues is tiny and fast. For a 100,000-member Discord/Slack channel, store once under channel_id and let active viewers pull!',
        ],
        nodes: [
          node('sm', 'queue', 240, 265, 'Small Group (<500): Fan-Out'),
          node('lg', 'database', 700, 265, 'Large Channel (50k): Shared Pull', { highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 10,
        title: 'Media Attachments in Chat',
        summary: 'Upload photos/videos to S3 via Presigned URL; send only tiny URL over WebSocket.',
        paragraphs: [
          'Never push 20 MB videos through WebSocket chat frames (head-of-line blocking!). Upload to S3 over HTTPS first, then send {type:"image", thumb, cdn_url} cleanly over the WebSocket.',
        ],
        nodes: [
          node('a', 'mobile', 160, 265, 'Alice'),
          node('s3', 'storage', 500, 140, 'S3 + CDN (20MB Video)'),
          node('ws', 'gateway', 500, 380, 'WS Frame (150B URL)', { highlighted: true }),
          node('b', 'mobile', 840, 265, 'Bob'),
        ],
        edges: [
          edge('e1', 'a', 's3', { label: '1. HTTPS Upload', tone: 'active' }),
          edge('e2', 'a', 'ws', { label: '2. Send URL', tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'ws', 'b', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 11,
        title: 'Presence System Without a Heartbeat Storm',
        summary: 'Use Redis 30s TTL heartbeats + lazy fetch / debounced Pub/Sub status flips.',
        paragraphs: [
          'Broadcasting "Alice is online!" every 15 seconds to 500 friends creates massive wasted traffic! Instead, heartbeat updates Redis TTL=30s silently; only publish when online/offline actually flips, or query batch presence lazily when opening a screen.',
        ],
        nodes: [
          node('a', 'mobile', 170, 265, 'Heartbeat every 15s'),
          node('prs', 'cache', 500, 265, 'Presence Redis (TTL=30s)', { highlighted: true }),
          node('f', 'mobile', 830, 265, 'Friends (Notified on Flip Only)'),
        ],
        edges: [
          edge('e1', 'a', 'prs', { label: 'SETEX 30s', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'prs', 'f', { label: 'Pub on State Change', tone: 'success', dashed: true }),
        ],
      }),
      step({
        step: 12,
        title: 'Complete Production Chat Architecture',
        summary: 'Integrating WS Gateways, Sync Queues, Cassandra, S3/CDN, Push, and Presence.',
        paragraphs: [
          'Every piece of this system—Load Balancers, Stateful WebSockets + Pub/Sub, Consistent/Snowflake IDs, Wide-Column LSM Storage, Presigned Media Uploads, and Presence Heartbeats—combines concepts from all 9 modules!',
        ],
        nodes: [
          node('c', 'mobile', 110, 265, 'Clients'),
          node('ws', 'gateway', 350, 265, 'WS Gateways', { highlighted: true }),
          node('msg', 'stream', 610, 140, 'Msg Sync + Queue'),
          node('prs', 'cache', 610, 390, 'Presence + Route Map'),
          node('cas', 'database', 870, 140, 'Cassandra History'),
          node('pn', 'service', 870, 390, 'Push + S3/CDN'),
        ],
        edges: [
          edge('e1', 'c', 'ws', { bidirectional: true, tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'ws', 'msg', { tone: 'active', packet: { color: 'req' } }),
          edge('e3', 'ws', 'prs', { tone: 'active' }),
          edge('e4', 'msg', 'cas', { tone: 'success', packet: { color: 'res' } }),
          edge('e5', 'msg', 'pn', { dashed: true, tone: 'warn' }),
        ],
      }),
    ],
  },
};

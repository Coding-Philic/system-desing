import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS_PART_A: Record<string, LessonContent> = {
  'sql-vs-nosql': {
    slug: 'sql-vs-nosql',
    steps: [
      step({
        step: 1,
        title: 'Relational SQL Model (Normalized Tables)',
        summary: 'Data lives in strict rows and columns linked by foreign keys.',
        paragraphs: [
          'Relational databases (PostgreSQL, MySQL) enforce schemas at write time. Entities split into normalized tables (Users, Orders, OrderItems) so each fact is stored once without duplication.',
        ],
        nodes: [
          node('u', 'database', 200, 270, 'Users Table', { subLabel: 'id, email' }),
          node('o', 'database', 510, 270, 'Orders Table', { subLabel: 'id, user_id (FK)', highlighted: true }),
          node('i', 'database', 820, 270, 'Items Table', { subLabel: 'order_id, sku' }),
        ],
        edges: [
          edge('e1', 'u', 'o', { label: '1 : N', tone: 'active' }),
          edge('e2', 'o', 'i', { label: '1 : N', tone: 'active' }),
        ],
      }),
      step({
        step: 2,
        title: 'The Power of JOINs & ACID Guarantees',
        summary: 'Ad-hoc queries and strict transactions protect financial integrity.',
        paragraphs: [
          'SQL lets you ask unexpected questions without migrating data, while ACID guarantees atomic multi-row updates (e.g., debiting account A and crediting account B safely).',
        ],
        code: {
          language: 'sql',
          title: 'ACID Relational Join',
          code: `SELECT u.email, SUM(o.total_cents)\nFROM users u\nJOIN orders o ON o.user_id = u.id\nGROUP BY u.id;`,
        },
        nodes: [
          node('app', 'server', 200, 270, 'Billing App'),
          node('sql', 'database', 640, 270, 'PostgreSQL (ACID)', { subLabel: 'JOIN + Tx Safe', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'sql', { label: 'BEGIN ... COMMIT', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 3,
        title: 'When Relational Scaling Hits Friction',
        summary: 'Distributed JOINs across sharded tables hurt latency; schemas resist rapid churn.',
        paragraphs: [
          'Once a single relational box hits terabytes or extreme write throughput, sharding breaks cross-table JOINs and foreign keys—motivating specialized NoSQL data models.',
        ],
        nodes: [
          node('app', 'server', 170, 270, 'App Server'),
          node('s1', 'database', 620, 160, 'Shard 1 (Users)'),
          node('s2', 'database', 620, 380, 'Shard 2 (Orders)', { status: 'degraded' }),
        ],
        edges: [
          edge('e1', 'app', 's1', { tone: 'warn' }),
          edge('e2', 'app', 's2', { label: 'Cross-Shard JOIN Slow!', tone: 'error' }),
        ],
      }),
      step({
        step: 4,
        title: 'NoSQL 1: Key-Value Stores',
        summary: 'Ultra-fast O(1) lookup by opaque primary key (Redis, DynamoDB).',
        paragraphs: [
          'Key-Value databases behave like distributed hash maps. You trade SQL joins and arbitrary secondary filtering for predictable sub-millisecond reads and effortless horizontal partitioning.',
        ],
        nodes: [
          node('app', 'server', 200, 270, 'App Server'),
          node('kv', 'cache', 640, 270, 'Key-Value Store', { subLabel: 'key: "sess:99" -> blob', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'kv', { label: 'GET(key) <1ms', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 5,
        title: 'NoSQL 2: Document Databases',
        summary: 'Store self-contained JSON/BSON documents (MongoDB, Firestore).',
        paragraphs: [
          'Document stores co-locate an entire aggregate (an order plus its shipping address and line items) in one nested JSON object—reading a whole screen in 1 seek without joins.',
        ],
        code: {
          language: 'json',
          title: 'Embedded Order Document',
          code: `{\n  "_id": "ord_812",\n  "userId": 42,\n  "items": [{ "sku": "KB-01", "qty": 1 }],\n  "shipping": { "city": "Tokyo" }\n}`,
        },
        nodes: [
          node('app', 'server', 200, 270, 'App Server'),
          node('doc', 'database', 640, 270, 'Document DB', { subLabel: 'Nested JSON Aggregate', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'doc', { label: '1 Single Read', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 6,
        title: 'NoSQL 3: Wide-Column Stores',
        summary: 'Partition + clustering keys handle massive append-heavy streams (Cassandra, ScyllaDB).',
        paragraphs: [
          'Wide-column databases excel at time-series, IoT telemetry, and chat histories—distributing partitions across rings with masterless write availability.',
        ],
        nodes: [
          node('app', 'server', 170, 270, 'Ingest Fleet'),
          node('wc1', 'database', 620, 160, 'Cassandra Node 1'),
          node('wc2', 'database', 620, 380, 'Cassandra Node 2', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'app', 'wc1', { label: 'Partition A', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'app', 'wc2', { label: 'Partition B', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 7,
        title: 'NoSQL 4: Graph Databases',
        summary: 'First-class edges traverse multi-hop relationships rapidly (Neo4j).',
        paragraphs: [
          'Recursive SQL self-joins bog down on 4-hop social network ("friends-of-friends") or fraud-ring queries. Graph DBs follow direct pointer adjacency in memory.',
        ],
        nodes: [
          node('a', 'client', 220, 270, 'Alice'),
          node('b', 'client', 500, 140, 'Bob', { highlighted: true }),
          node('c', 'client', 500, 400, 'Carol'),
          node('d', 'client', 780, 270, 'Dave (2nd Hop)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'a', 'b', { label: 'FOLLOWS', tone: 'active' }),
          edge('e2', 'b', 'd', { label: 'WORKS_WITH', tone: 'success' }),
          edge('e3', 'a', 'c', { label: 'LIKED', tone: 'default' }),
        ],
      }),
      step({
        step: 8,
        title: 'ACID vs BASE Philosophy',
        summary: 'Strong transactional correctness vs high availability & eventual convergence.',
        paragraphs: [
          'SQL prioritizes ACID (Atomicity, Consistency, Isolation, Durability). Many distributed NoSQL engines embrace BASE (Basically Available, Soft state, Eventually consistent) to survive partitions.',
        ],
        nodes: [
          node('acid', 'lock', 270, 270, 'ACID (SQL)', { subLabel: 'Strict Invariants' }),
          node('base', 'cdn', 700, 270, 'BASE (NoSQL)', { subLabel: 'Eventual Convergence', highlighted: true }),
        ],
        edges: [edge('e1', 'acid', 'base', { label: 'Consistency <-> Scale Trade-off', bidirectional: true, dashed: true })],
      }),
      step({
        step: 9,
        title: 'Polyglot Persistence in Production',
        summary: 'Pick the right tool per workload inside the same architecture.',
        paragraphs: [
          'Large systems rarely use a single database. You might store billing ledgers in PostgreSQL, sessions in Redis, chat logs in Cassandra, and full-text product search in Elasticsearch.',
        ],
        nodes: [
          node('app', 'server', 180, 270, 'Platform API', { highlighted: true }),
          node('pg', 'database', 640, 120, 'Postgres (Billing)'),
          node('red', 'cache', 640, 270, 'Redis (Hot Cache)'),
          node('es', 'registry', 640, 420, 'Elastic (Search)'),
        ],
        edges: [
          edge('e1', 'app', 'pg', { tone: 'success' }),
          edge('e2', 'app', 'red', { tone: 'active' }),
          edge('e3', 'app', 'es', { tone: 'default' }),
        ],
      }),
    ],
  },

  indexes: {
    slug: 'indexes',
    steps: [
      step({
        step: 1,
        title: 'An Unindexed Heap Table',
        summary: 'Rows live appended in insertion order across thousands of disk pages.',
        paragraphs: [
          'Without an index, a database stores rows chronologically as they arrive across 8KB/16KB pages—giving zero clue where email="ada@dev.io" lives.',
        ],
        nodes: [
          node('q', 'server', 180, 270, 'Query: email=?'),
          node('p1', 'storage', 460, 170, 'Page 1..1000'),
          node('p2', 'storage', 740, 350, 'Page 49,210 (Ada)', { highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 2,
        title: 'Full Table Scan — O(N) Pain',
        summary: 'The engine reads every single disk page from start to end.',
        paragraphs: [
          'Scanning 10 million rows sequentially wastes disk I/O, evicts hot pages from the buffer pool, and causes 1–3 second API timeouts.',
        ],
        nodes: [
          node('q', 'server', 160, 270, 'Sequential Scan'),
          node('p1', 'storage', 430, 270, 'Pages 1..49,209', { status: 'overloaded' }),
          node('p2', 'storage', 740, 270, 'Page 49,210 Found', { status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'q', 'p1', { label: 'Read All!', tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'p1', 'p2', { tone: 'error' }),
        ],
        metrics: [{ label: 'Page Reads', value: '50,000', tone: 'bad' }, { label: 'Time', value: '1,800 ms', tone: 'bad' }],
      }),
      step({
        step: 3,
        title: 'Introducing the B+Tree Index',
        summary: 'Sorted multi-way balanced tree keeps height tiny (3–4 levels for 100M+ rows).',
        paragraphs: [
          'A B+Tree stores sorted keys in internal branch pages with high fan-out (~500 keys per node), pointing down to linked leaf pages that hold pointers to table rows.',
        ],
        nodes: [
          node('root', 'registry', 500, 120, 'Root [A-Z]', { highlighted: true }),
          node('b1', 'registry', 280, 260, 'Branch [A-M]'),
          node('b2', 'registry', 720, 260, 'Branch [N-Z]'),
          node('l1', 'storage', 200, 410, 'Leaf [ada] -> Row'),
          node('l2', 'storage', 420, 410, 'Leaf [bob] -> Row'),
        ],
        edges: [
          edge('e1', 'root', 'b1', { tone: 'active' }),
          edge('e2', 'root', 'b2', { tone: 'default' }),
          edge('e3', 'b1', 'l1', { tone: 'success' }),
          edge('e4', 'b1', 'l2', { tone: 'default' }),
        ],
      }),
      step({
        step: 4,
        title: 'Fast Index Seek — O(log N)',
        summary: '3 page hops jump straight to Ada’s row in ~2 milliseconds.',
        paragraphs: [
          'With fan-out 500, a 3-level B+Tree indexes 125 million rows! Only 3 cached page lookups locate Ada’s row pointer immediately.',
        ],
        nodes: [
          node('root', 'registry', 500, 120, 'Root (Hop 1)', { highlighted: true }),
          node('b1', 'registry', 280, 260, 'Branch (Hop 2)', { highlighted: true }),
          node('l1', 'storage', 280, 420, 'Leaf (Hop 3)', { highlighted: true }),
          node('row', 'database', 680, 420, 'Table Row', { status: 'healthy', highlighted: true }),
        ],
        edges: [
          edge('e1', 'root', 'b1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'b1', 'l1', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'l1', 'row', { label: 'Heap Fetch', tone: 'success', packet: { color: 'res' } }),
        ],
        metrics: [{ label: 'Page Reads', value: '4', tone: 'good' }, { label: 'Time', value: '1.8 ms', tone: 'good' }],
      }),
      step({
        step: 5,
        title: 'Range Scans via Linked Leaf Nodes',
        summary: 'B+Tree leaves link horizontally for fast BETWEEN and ORDER BY queries.',
        paragraphs: [
          'Because leaf pages form a doubly-linked sorted list, WHERE created_at >= "2026-01-01" seeks once to the start key and walks right sequentially.',
        ],
        nodes: [
          node('l1', 'storage', 200, 280, 'Leaf Jan 01', { highlighted: true }),
          node('l2', 'storage', 500, 280, 'Leaf Jan 02', { highlighted: true }),
          node('l3', 'storage', 800, 280, 'Leaf Jan 03', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'l1', 'l2', { label: 'Next Leaf', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'l2', 'l3', { label: 'Next Leaf', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Hash Indexes (Equality Only)',
        summary: 'O(1) hash bucket lookup, but useless for ranges or sorting.',
        paragraphs: [
          'Hash indexes compute hash(key) -> bucket for instant exact equality (=), yet cannot answer > , < , or prefix LIKE "ad%" because hashing destroys sort order.',
        ],
        nodes: [
          node('k', 'server', 200, 270, 'WHERE id = 42'),
          node('h', 'cache', 620, 270, 'Hash Bucket [0x9f]', { subLabel: 'O(1) Equality Only', highlighted: true }),
        ],
        edges: [edge('e1', 'k', 'h', { label: '= Match', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 7,
        title: 'Composite Indexes & Leftmost Prefix Rule',
        summary: 'Index (country, city) accelerates country filters, NOT city-only filters.',
        paragraphs: [
          'Think of a phone book sorted by (LastName, FirstName). Searching by LastName alone works cleanly; searching by FirstName alone forces scanning the entire book!',
        ],
        code: {
          language: 'sql',
          title: 'Composite Index Column Order',
          code: `CREATE INDEX idx_users_loc ON users(country, city);\n-- Uses index: WHERE country = 'JP' AND city = 'Tokyo'\n-- Uses index: WHERE country = 'JP'\n-- MISSES index: WHERE city = 'Tokyo'`,
        },
        nodes: [
          node('ok', 'database', 270, 260, '(country, city)', { subLabel: 'Leftmost Prefix HIT', status: 'healthy', highlighted: true }),
          node('miss', 'database', 720, 260, '(city only)', { subLabel: 'Index Ignored!', status: 'down' }),
        ],
        edges: [],
      }),
      step({
        step: 8,
        title: 'Covering Indexes (Index-Only Scans)',
        summary: 'Store queried columns inside the index leaf to skip the table heap.',
        paragraphs: [
          'If your query only selects email and name, including name in the index (INCLUDE (name)) satisfies the entire query directly inside the B+Tree leaf!',
        ],
        nodes: [
          node('leaf', 'registry', 300, 270, 'Leaf: (email, name)', { subLabel: 'Index-Only Scan!', highlighted: true }),
          node('heap', 'database', 730, 270, 'Table Heap (Skipped!)', { status: 'follower' }),
        ],
        edges: [],
      }),
      step({
        step: 9,
        title: 'The Write Penalty (Write Amplification)',
        summary: 'Every additional index slows down INSERT, UPDATE, and DELETE.',
        paragraphs: [
          'Having 8 indexes on one busy table means inserting 1 row requires updating the table heap PLUS 8 separate B+Tree structures—multiplying disk writes and lock contention.',
        ],
        nodes: [
          node('w', 'server', 170, 270, '1 INSERT'),
          node('tbl', 'database', 500, 270, 'Table Heap', { status: 'degraded' }),
          node('i1', 'registry', 790, 140, 'Idx 1 Updated'),
          node('i2', 'registry', 790, 270, 'Idx 2 Updated'),
          node('i3', 'registry', 790, 400, 'Idx 3..N Updated'),
        ],
        edges: [
          edge('e1', 'w', 'tbl', { tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'tbl', 'i1', { tone: 'warn' }),
          edge('e3', 'tbl', 'i2', { tone: 'warn' }),
          edge('e4', 'tbl', 'i3', { tone: 'warn' }),
        ],
      }),
      step({
        step: 10,
        title: 'Always Verify with EXPLAIN ANALYZE',
        summary: 'Inspect the real query planner instead of guessing.',
        paragraphs: [
          'Low-cardinality columns (like boolean is_active) or wrapping indexed columns in functions (LOWER(email)) often trick the planner into full scans. Always check EXPLAIN ANALYZE.',
        ],
        nodes: [
          node('app', 'server', 240, 270, 'EXPLAIN ANALYZE'),
          node('plan', 'registry', 680, 270, 'Index Cond Scan', { subLabel: 'Cost: 0.43..8.45', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'plan', { tone: 'success', packet: { color: 'res' } })],
      }),
    ],
  },

  'storage-engines': {
    slug: 'storage-engines',
    steps: [
      step({
        step: 1,
        title: 'Memory Volatility & Disk Persistence',
        summary: 'RAM loses state on power loss; durable engines must survive crashes.',
        paragraphs: [
          'Updating data purely in RAM gives sub-microsecond speed, yet a sudden crash wipes uncommitted writes. Storage engines balance durability with fast sequential vs random disk I/O.',
        ],
        nodes: [
          node('ram', 'cache', 260, 260, 'Volatile RAM', { subLabel: 'Lost on Crash!', status: 'degraded' }),
          node('disk', 'storage', 700, 260, 'NVMe / Disk', { subLabel: 'Durable Storage', highlighted: true }),
        ],
        edges: [edge('e1', 'ram', 'disk', { label: 'fsync()', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 2,
        title: 'Write-Ahead Log (WAL)',
        summary: 'Append every change sequentially to a log before acknowledging.',
        paragraphs: [
          'Appending sequentially to a Write-Ahead Log is orders of magnitude faster than random disk seeks. If the server crashes mid-operation, replaying the WAL on boot restores consistency.',
        ],
        nodes: [
          node('w', 'server', 170, 260, 'Write Tx'),
          node('wal', 'queue', 490, 260, 'Append-Only WAL', { subLabel: 'Sequential fsync()', highlighted: true }),
          node('mem', 'cache', 800, 260, 'Buffer / MemTable'),
        ],
        edges: [
          edge('e1', 'w', 'wal', { label: '1. Log First', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'wal', 'mem', { label: '2. Apply RAM', tone: 'active' }),
        ],
      }),
      step({
        step: 3,
        title: 'B-Tree Engine Write Path (InnoDB / Postgres)',
        summary: 'Update fixed 16KB pages in place inside the Buffer Pool.',
        paragraphs: [
          'Page-oriented B-Tree engines locate the exact 16KB leaf page on disk, load it into the RAM Buffer Pool, mutate bytes in place, and flush dirty pages asynchronously in the background.',
        ],
        nodes: [
          node('bp', 'cache', 260, 260, 'Buffer Pool (16KB Pages)'),
          node('disk', 'database', 700, 260, 'Random Page Flush', { highlighted: true }),
        ],
        edges: [edge('e1', 'bp', 'disk', { label: 'Random 16KB Writes', tone: 'warn', packet: { color: 'warn' } })],
        customWidget: { kind: 'btree-vs-lsm' },
      }),
      step({
        step: 4,
        title: 'B-Tree Page Splits & Fragmentation',
        summary: 'Inserting random keys into full leaf pages forces costly 2-page splits.',
        paragraphs: [
          'When a 16KB leaf page fills up, inserting a mid-range key (like a random UUIDv4!) splits the page into two half-empty pages—causing random I/O and write amplification.',
        ],
        nodes: [
          node('full', 'storage', 240, 260, 'Full Page [100%]', { status: 'overloaded' }),
          node('p1', 'storage', 680, 160, 'Split Page A [50%]'),
          node('p2', 'storage', 680, 360, 'Split Page B [50%]', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'full', 'p1', { tone: 'warn' }),
          edge('e2', 'full', 'p2', { tone: 'warn' }),
        ],
      }),
      step({
        step: 5,
        title: 'LSM-Tree Write Path (RocksDB / Cassandra)',
        summary: 'Write to WAL + sorted RAM MemTable with zero random disk seeks.',
        paragraphs: [
          'Log-Structured Merge-Trees turn all writes into ultra-fast sequential appends! Writes append to the WAL and insert into an in-memory sorted SkipList/Red-Black tree called the MemTable.',
        ],
        nodes: [
          node('w', 'server', 160, 260, 'High-Speed Writes'),
          node('wal', 'queue', 440, 160, 'WAL (Sequential)'),
          node('mem', 'cache', 440, 360, 'Sorted MemTable (RAM)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'w', 'wal', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'w', 'mem', { tone: 'success', packet: { color: 'res' } }),
        ],
        customWidget: { kind: 'btree-vs-lsm' },
      }),
      step({
        step: 6,
        title: 'Flushing MemTable -> Immutable SSTables',
        summary: 'Full MemTables stream directly to disk as sorted immutable files.',
        paragraphs: [
          'Once the MemTable reaches ~64 MB, it freezes and flushes sequentially to disk as a Level-0 Sorted String Table (SSTable). Updates and deletes simply write newer timestamped entries or tombstones!',
        ],
        nodes: [
          node('mem', 'cache', 220, 260, 'Frozen MemTable'),
          node('sst', 'storage', 660, 260, 'Immutable L0 SSTable', { subLabel: 'Sorted + Read-Only', highlighted: true }),
        ],
        edges: [edge('e1', 'mem', 'sst', { label: 'Sequential Flush', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 7,
        title: 'The LSM Read Challenge',
        summary: 'A key might reside in MemTable, L0, L1, or L2 SSTables.',
        paragraphs: [
          'Because writes never overwrite old SSTables in place, reading a key may require checking the MemTable and multiple SSTable levels from newest to oldest—slowing down reads compared to a single B-Tree.',
        ],
        nodes: [
          node('r', 'server', 150, 260, 'GET key=42'),
          node('mem', 'cache', 420, 150, 'MemTable (Miss)'),
          node('l0', 'storage', 650, 260, 'SST L0 (Miss)'),
          node('l1', 'storage', 840, 380, 'SST L1 (Found!)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'r', 'mem', { tone: 'warn' }),
          edge('e2', 'r', 'l0', { tone: 'warn' }),
          edge('e3', 'r', 'l1', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Bloom Filters Eliminate Unnecessary Disk Seeks',
        summary: 'Tiny RAM bitsets instantly rule out SSTables that definitely lack the key.',
        paragraphs: [
          'Before touching disk for an SSTable, the engine checks its RAM Bloom Filter. It may have tiny false positives, yet 0% false negatives—immediately skipping 99% of irrelevant SSTables!',
        ],
        nodes: [
          node('r', 'server', 180, 260, 'GET nonexistent'),
          node('bf', 'lock', 490, 260, 'RAM Bloom Filter', { subLabel: 'Definitely NOT in SST!', highlighted: true }),
          node('sst', 'storage', 820, 260, 'Disk SSTable (0 I/O!)'),
        ],
        edges: [edge('e1', 'r', 'bf', { label: '0 Disk Seeks', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 9,
        title: 'Background Compaction',
        summary: 'Merge-sort SSTables asynchronously, pruning dead tombstones and stale values.',
        paragraphs: [
          'Background threads merge overlapping SSTable files into larger sorted levels (L1 -> L2), reclaiming disk space from overwritten values and deleted tombstones while keeping reads bounded.',
        ],
        nodes: [
          node('s1', 'storage', 220, 170, 'L0 SSTable A'),
          node('s2', 'storage', 220, 360, 'L0 SSTable B'),
          node('l1', 'database', 690, 265, 'Compacted L1 SSTable', { subLabel: 'Deduplicated + Sorted', highlighted: true }),
        ],
        edges: [
          edge('e1', 's1', 'l1', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 's2', 'l1', { tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 10,
        title: 'Read vs Write vs Space Amplification (RUM)',
        summary: 'B-Trees optimize read speed; LSM-Trees optimize write throughput & compression.',
        paragraphs: [
          'No engine beats every axis simultaneously: B-Trees favor read-heavy OLTP workloads; LSM-Trees shine for write-heavy logging, metrics, RocksDB, and Cassandra.',
        ],
        nodes: [
          node('bt', 'database', 270, 260, 'B-Tree (InnoDB / PG)', { subLabel: 'Fast Reads' }),
          node('lsm', 'storage', 700, 260, 'LSM-Tree (RocksDB)', { subLabel: 'Fast Sequential Writes', highlighted: true }),
        ],
        edges: [],
      }),
    ],
  },

  replication: {
    slug: 'replication',
    steps: [
      step({
        step: 1,
        title: 'Single Database Ceiling & Risk',
        summary: 'One DB handles all reads/writes and represents a fatal SPOF.',
        paragraphs: [
          'If your single primary database server loses a disk or runs out of read IOPS under reporting/feed traffic, the entire product goes offline.',
        ],
        nodes: [
          node('app', 'server', 200, 270, 'App Fleet', { subLabel: 'Reads + Writes' }),
          node('db', 'database', 660, 270, 'Single Primary DB', { status: 'overloaded', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'db', { label: 'All Queries', tone: 'warn', packet: { color: 'warn' } })],
      }),
      step({
        step: 2,
        title: 'Leader-Follower (Primary-Replica) Replication',
        summary: 'Writes hit Leader; Leader streams WAL/Binlog to Read Replicas.',
        paragraphs: [
          'One designated Leader accepts all writes and streams change logs to Followers. Read-heavy queries spread across multiple Read Replicas.',
        ],
        nodes: [
          node('app', 'server', 150, 270, 'App Fleet'),
          node('lead', 'database', 480, 160, 'Primary (Leader)', { status: 'leader', subLabel: 'Writes + Some Reads', highlighted: true }),
          node('rep1', 'replica', 780, 160, 'Replica 1', { status: 'follower', subLabel: 'Reads' }),
          node('rep2', 'replica', 780, 380, 'Replica 2', { status: 'follower', subLabel: 'Reads' }),
        ],
        edges: [
          edge('e1', 'app', 'lead', { label: 'Writes', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'app', 'rep2', { label: 'Reads', tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'lead', 'rep1', { label: 'WAL Stream', tone: 'active', dashed: true }),
          edge('e4', 'lead', 'rep2', { label: 'WAL Stream', tone: 'active', dashed: true }),
        ],
      }),
      step({
        step: 3,
        title: 'Synchronous Replication',
        summary: 'Leader blocks client ACK until Replica commits to disk.',
        paragraphs: [
          'Synchronous replication guarantees zero data loss if the Leader catches fire—but every write pays the slowest replica’s network RTT, and a crashed replica stalls writes unless using semi-sync quorum.',
        ],
        nodes: [
          node('app', 'server', 160, 270, 'Writer (Waiting)'),
          node('lead', 'database', 470, 270, 'Leader', { status: 'leader' }),
          node('rep', 'replica', 790, 270, 'Sync Replica', { status: 'follower', highlighted: true }),
        ],
        edges: [
          edge('e1', 'app', 'lead', { label: 'COMMIT', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lead', 'rep', { label: 'Must ACK First!', tone: 'warn', bidirectional: true, packet: { color: 'warn' } }),
        ],
      }),
      step({
        step: 4,
        title: 'Asynchronous Replication',
        summary: 'Leader commits immediately and ships logs asynchronously.',
        paragraphs: [
          'Most cloud read replicas run asynchronously so writes stay ultra-fast. The trade-off: if the Leader dies permanently before shipping the latest 200ms of WAL, those recent writes vanish.',
        ],
        nodes: [
          node('app', 'server', 160, 270, 'Writer (Fast ACK!)'),
          node('lead', 'database', 470, 270, 'Leader', { status: 'leader', highlighted: true }),
          node('rep', 'replica', 790, 270, 'Async Replica', { subLabel: 'Lag: ~150ms', status: 'degraded' }),
        ],
        edges: [
          edge('e1', 'app', 'lead', { label: 'Fast 200 OK', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lead', 'rep', { label: 'Async Stream', dashed: true, tone: 'warn' }),
        ],
      }),
      step({
        step: 5,
        title: 'Replication Lag Anomaly: Read-Your-Own-Write Bug',
        summary: 'User saves a comment on Leader, refreshes on lagging Replica, and sees nothing!',
        paragraphs: [
          'Under load, async replica lag can jump from 50ms to 5 seconds. A user updating their profile on the Leader immediately refreshes from Replica 2 and thinks their save failed.',
        ],
        nodes: [
          node('u', 'browser', 150, 270, 'Alice', { status: 'degraded', subLabel: 'Where is my post?!' }),
          node('lead', 'database', 540, 150, 'Leader (Has Post)', { status: 'leader' }),
          node('rep', 'replica', 540, 390, 'Lagging Replica (Stale!)', { status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'u', 'lead', { label: '1. POST /bio', tone: 'success' }),
          edge('e2', 'u', 'rep', { label: '2. GET /bio (Old!)', tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Fixing Read-Your-Own-Writes',
        summary: 'Route the author’s own recent reads to the Leader or track monotonic LSN.',
        paragraphs: [
          'Pin a user’s reads to the Leader for 5–10 seconds after they write, or return the write’s Log Sequence Number (LSN) in a cookie so replicas wait until caught up to that LSN.',
        ],
        nodes: [
          node('u', 'browser', 170, 270, 'Alice (Cookie: LSN=940)'),
          node('lead', 'database', 640, 270, 'Leader (Reads Recent Writes)', { status: 'leader', highlighted: true }),
        ],
        edges: [edge('e1', 'u', 'lead', { label: 'Fresh Read Guaranteed', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 7,
        title: 'Automatic Failover & Promotion',
        summary: 'When Leader dies, orchestrator promotes the most caught-up Replica.',
        paragraphs: [
          'If Leader stops heartbeating, a consensus monitor (Patroni/Orchestrator) promotes Replica 1 to become the new Leader and updates DNS/proxy routing—fencing off the old Leader to prevent split-brain.',
        ],
        nodes: [
          node('lead', 'database', 320, 160, 'Old Leader (DEAD)', { status: 'down' }),
          node('rep1', 'database', 320, 380, 'Replica 1 -> NEW LEADER', { status: 'leader', highlighted: true }),
          node('rep2', 'replica', 740, 380, 'Replica 2 (Follows New)'),
        ],
        edges: [edge('e1', 'rep1', 'rep2', { label: 'New WAL Stream', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 8,
        title: 'Multi-Leader (Multi-Region) Replication',
        summary: 'Accept local low-latency writes in both US and EU, syncing asynchronously.',
        paragraphs: [
          'Multi-leader gives every continent local write latency and works offline—but two leaders updating the exact same row concurrently create write conflicts requiring LWW timestamps or CRDTs!',
        ],
        nodes: [
          node('us', 'database', 240, 260, 'US-East Leader', { status: 'leader', subLabel: 'title="A"' }),
          node('eu', 'database', 720, 260, 'EU-West Leader', { status: 'leader', subLabel: 'title="B" (Conflict!)', highlighted: true }),
        ],
        edges: [edge('e1', 'us', 'eu', { label: 'Async Conflict!', tone: 'warn', bidirectional: true, dashed: true, packet: { color: 'warn' } })],
      }),
      step({
        step: 9,
        title: 'Leaderless Replication & Dynamo Quorums (W + R > N)',
        summary: 'Clients write/read to N nodes directly; quorum math guarantees overlap.',
        paragraphs: [
          'In Dynamo/Cassandra, there is no single Leader. Writing to W=2 of N=3 replicas and reading from R=2 ensures at least 1 overlapping node holds the newest version!',
        ],
        code: {
          language: 'text',
          title: 'Dynamo Quorum Condition',
          code: `N = 3 replicas, W = 2 write ACKs, R = 2 read nodes\nW + R > N  (2 + 2 > 3) => Strict Read/Write Overlap!`,
        },
        nodes: [
          node('c', 'server', 160, 270, 'Coordinator'),
          node('n1', 'database', 640, 120, 'Replica 1 (v2)', { highlighted: true }),
          node('n2', 'database', 640, 270, 'Replica 2 (v2)', { highlighted: true }),
          node('n3', 'database', 640, 420, 'Replica 3 (v1 stale)'),
        ],
        edges: [
          edge('e1', 'c', 'n1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'c', 'n2', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 10,
        title: 'Choosing a Replication Topology',
        summary: 'Start with Leader-Follower; move to Multi-Leader or Quorum only when required.',
        paragraphs: [
          'Single-leader replication handles 95% of OLTP applications cleanly without conflict-resolution nightmares. Reserve multi-leader for global active-active or offline-first collaboration.',
        ],
        nodes: [
          node('sl', 'database', 200, 260, 'Single Leader', { subLabel: 'Default OLTP Choice', highlighted: true }),
          node('ml', 'database', 500, 260, 'Multi-Leader', { subLabel: 'Geo / Offline Sync' }),
          node('ll', 'database', 800, 260, 'Leaderless Quorum', { subLabel: 'Max Write Avail' }),
        ],
        edges: [],
      }),
    ],
  },

  sharding: {
    slug: 'sharding',
    steps: [
      step({
        step: 1,
        title: 'Hitting the Single-Writer Database Ceiling',
        summary: 'Read replicas can’t scale writes or petabyte datasets beyond one machine.',
        paragraphs: [
          'Even with 10 read replicas, every write still funnels through one Leader. Eventually write IOPS or total disk size (e.g., 50 TB) outgrows the largest single node.',
        ],
        nodes: [
          node('app', 'server', 200, 270, 'App Fleet', { subLabel: '80k Write QPS' }),
          node('db', 'database', 660, 270, 'Single Primary', { subLabel: 'Disk 99% / Write Wall', status: 'overloaded', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'db', { label: 'Write Bottleneck', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 2,
        title: 'Vertical Partitioning (Splitting Tables)',
        summary: 'Move distinct tables (Users, Analytics, Billing) onto separate DB servers.',
        paragraphs: [
          'Vertical partitioning separates independent tables by domain without altering app logic deeply—buying runway until one single table itself grows too big.',
        ],
        nodes: [
          node('app', 'server', 180, 270, 'App Fleet'),
          node('u', 'database', 640, 150, 'Users DB'),
          node('a', 'database', 640, 390, 'Events DB', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'app', 'u', { tone: 'success' }),
          edge('e2', 'app', 'a', { tone: 'active' }),
        ],
      }),
      step({
        step: 3,
        title: 'Horizontal Partitioning (Sharding)',
        summary: 'Split rows of the same massive table across multiple independent shards.',
        paragraphs: [
          'Each shard holds the identical schema yet owns a disjoint subset of rows—multiplying both storage capacity and write throughput linearly.',
        ],
        nodes: [
          node('r', 'loadbalancer', 200, 270, 'Shard Router', { highlighted: true }),
          node('s1', 'database', 680, 120, 'Shard 1 (Rows A)'),
          node('s2', 'database', 680, 270, 'Shard 2 (Rows B)'),
          node('s3', 'database', 680, 420, 'Shard 3 (Rows C)'),
        ],
        edges: [
          edge('e1', 'r', 's1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'r', 's2', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'r', 's3', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 4,
        title: 'Strategy 1: Range-Based Sharding',
        summary: 'Partition by contiguous key ranges (A–H, I–P, Q–Z or timestamps).',
        paragraphs: [
          'Range sharding makes range scans blazingly fast, yet sequential keys (like timestamps or active user IDs) direct 100% of new writes onto the newest shard alone!',
        ],
        nodes: [
          node('r', 'loadbalancer', 200, 270, 'Range Router'),
          node('s1', 'database', 680, 130, 'Jan–Mar (Cold)'),
          node('s2', 'database', 680, 270, 'Apr–Jun (Cold)'),
          node('s3', 'database', 680, 410, 'Jul–Now (HOT!)', { status: 'overloaded', highlighted: true }),
        ],
        edges: [edge('e1', 'r', 's3', { label: 'All New Writes', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 5,
        title: 'Strategy 2: Hash-Based Sharding',
        summary: 'Compute hash(shard_key) % N to spread writes evenly.',
        paragraphs: [
          'Hashing user_id or order_id breaks alphabetical/time clustering so every shard receives uniform write traffic—at the cost of losing cross-key range scans.',
        ],
        nodes: [
          node('r', 'loadbalancer', 200, 270, 'hash(user_id) % 3', { highlighted: true }),
          node('s1', 'database', 680, 120, 'Shard 0 (33%)'),
          node('s2', 'database', 680, 270, 'Shard 1 (33%)'),
          node('s3', 'database', 680, 420, 'Shard 2 (33%)'),
        ],
        edges: [
          edge('e1', 'r', 's1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'r', 's2', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'r', 's3', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Strategy 3: Directory / Lookup Sharding',
        summary: 'Maintain a small lookup table mapping tenant_id -> shard_id.',
        paragraphs: [
          'A lookup directory makes moving a massive enterprise customer to a dedicated shard easy without re-hashing everyone—though the directory itself must be cached & highly available.',
        ],
        nodes: [
          node('app', 'server', 170, 270, 'App Server'),
          node('dir', 'registry', 460, 160, 'Shard Directory', { subLabel: 'acme -> Shard 2', highlighted: true }),
          node('s2', 'database', 780, 340, 'Dedicated Shard 2'),
        ],
        edges: [
          edge('e1', 'app', 'dir', { label: 'Lookup', tone: 'active' }),
          edge('e2', 'app', 's2', { label: 'Direct Route', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 7,
        title: 'Hot Shard ("Celebrity Key") Problem',
        summary: 'Even hash sharding breaks if one single key receives 50% of all traffic.',
        paragraphs: [
          'If a viral celebrity with 80M followers lives on Shard 2, hashing celebrity_id always hits Shard 2—overloading it while Shard 1 and Shard 3 sit cool.',
        ],
        nodes: [
          node('r', 'loadbalancer', 200, 270, 'Hash Router'),
          node('s1', 'database', 680, 130, 'Shard 1 (5% load)'),
          node('s2', 'database', 680, 270, 'Shard 2 (CELEBRITY!)', { status: 'overloaded', highlighted: true }),
          node('s3', 'database', 680, 410, 'Shard 3 (5% load)'),
        ],
        edges: [edge('e1', 'r', 's2', { label: '90% Traffic', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 8,
        title: 'Mitigating Hot Keys with Key Salting',
        summary: 'Append random suffix _0.._9 to spread hot keys across shards.',
        paragraphs: [
          'For extreme hot keys, add a 2-digit random salt (celeb_42#0..9) on writes to spread updates across 10 shards—then aggregate those 10 sub-keys on read.',
        ],
        nodes: [
          node('r', 'loadbalancer', 200, 270, 'Salted Router'),
          node('s1', 'database', 680, 130, 'Shard 1 (celeb#0..3)'),
          node('s2', 'database', 680, 270, 'Shard 2 (celeb#4..6)'),
          node('s3', 'database', 680, 410, 'Shard 3 (celeb#7..9)'),
        ],
        edges: [
          edge('e1', 'r', 's1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'r', 's2', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'r', 's3', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 9,
        title: 'Sharding Pain Points: Cross-Shard Joins & Resharding',
        summary: 'Non-shard-key queries scatter-gather everywhere; resharding % N is hard.',
        paragraphs: [
          'Querying by email when sharded by user_id forces querying every single shard ("scatter-gather"). And changing N=3 -> N=4 shards via modulo requires massive live data movement.',
        ],
        nodes: [
          node('app', 'server', 180, 270, 'Scatter-Gather'),
          node('s1', 'database', 650, 130, 'Shard 1'),
          node('s2', 'database', 650, 270, 'Shard 2'),
          node('s3', 'database', 650, 410, 'Shard 3'),
        ],
        edges: [
          edge('e1', 'app', 's1', { tone: 'warn' }),
          edge('e2', 'app', 's2', { tone: 'warn' }),
          edge('e3', 'app', 's3', { tone: 'warn' }),
        ],
      }),
      step({
        step: 10,
        title: 'Golden Rule: Exhaust Simpler Scaling First',
        summary: 'Optimize indexes, caching, read replicas, and archiving before sharding.',
        paragraphs: [
          'Sharding permanently complicates joins, transactions, backups, and migrations. Only shard once vertical scaling, caching, and replicas genuinely cannot hold your dataset or write QPS.',
        ],
        nodes: [
          node('idx', 'registry', 180, 270, '1. Indexes'),
          node('cch', 'cache', 420, 270, '2. Redis Cache'),
          node('rep', 'replica', 660, 270, '3. Replicas'),
          node('sh', 'database', 880, 270, '4. Shard Last', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'idx', 'cch', { tone: 'success' }),
          edge('e2', 'cch', 'rep', { tone: 'success' }),
          edge('e3', 'rep', 'sh', { tone: 'active' }),
        ],
      }),
    ],
  },

  'consistent-hashing': {
    slug: 'consistent-hashing',
    steps: [
      step({
        step: 1,
        title: 'Modulo Hashing at Fixed N',
        summary: 'hash(key) % 3 balances keys cleanly while N=3 stays constant.',
        paragraphs: [
          'Distributing cache keys across 3 Redis servers via hash(key) % 3 is fast and balanced—as long as the number of servers never changes.',
        ],
        nodes: [
          node('r', 'loadbalancer', 200, 270, 'hash(k) % 3'),
          node('s0', 'cache', 660, 130, 'Cache 0'),
          node('s1', 'cache', 660, 270, 'Cache 1'),
          node('s2', 'cache', 660, 410, 'Cache 2'),
        ],
        edges: [
          edge('e1', 'r', 's0', { tone: 'success' }),
          edge('e2', 'r', 's1', { tone: 'success' }),
          edge('e3', 'r', 's2', { tone: 'success' }),
        ],
      }),
      step({
        step: 2,
        title: 'Node Crash Causes a Cache Remapping Storm!',
        summary: 'Changing % 3 to % 2 invalidates ~67%–75% of all cached keys.',
        paragraphs: [
          'When Cache 2 dies, your app switches to hash(key) % 2. Suddenly almost every key maps to a brand-new server—causing a massive cache-miss avalanche onto the database!',
        ],
        nodes: [
          node('r', 'loadbalancer', 200, 270, 'hash(k) % 2 (Shifted!)', { status: 'overloaded' }),
          node('s0', 'cache', 660, 160, 'Cache 0 (67% Miss!)', { status: 'degraded', highlighted: true }),
          node('s1', 'cache', 660, 380, 'Cache 1 (67% Miss!)', { status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'r', 's0', { label: 'Keys Scrambled!', tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'r', 's1', { tone: 'error', packet: { color: 'err' } }),
        ],
        metrics: [{ label: 'Keys Remapped', value: '~70%', tone: 'bad' }],
      }),
      step({
        step: 3,
        title: 'Introducing the Hash Ring',
        summary: 'Bend the 32-bit hash space [0 .. 2^32 - 1] into a continuous circle.',
        paragraphs: [
          'Consistent hashing maps both servers and keys onto the same circular ring. Now changing server count doesn’t alter the modulo divisor!',
        ],
        nodes: [
          node('ring', 'cdn', 500, 260, 'Hash Ring (0 .. 2^32-1)', { scale: 1.25, highlighted: true }),
        ],
        edges: [],
        customWidget: { kind: 'hash-ring' },
      }),
      step({
        step: 4,
        title: 'Hashing Servers onto the Ring',
        summary: 'Place Server A, B, and C at their hash(server_ip) positions.',
        paragraphs: [
          'Each cache node hashes its identifier (e.g., 10.0.1.1) onto an angle around the circle.',
        ],
        nodes: [
          node('sa', 'cache', 500, 120, 'Server A (45°)'),
          node('sb', 'cache', 740, 340, 'Server B (165°)'),
          node('sc', 'cache', 260, 340, 'Server C (285°)'),
        ],
        edges: [
          edge('e1', 'sa', 'sb', { dashed: true }),
          edge('e2', 'sb', 'sc', { dashed: true }),
          edge('e3', 'sc', 'sa', { dashed: true }),
        ],
        customWidget: { kind: 'hash-ring' },
      }),
      step({
        step: 5,
        title: 'Clockwise Key Lookup',
        summary: 'Hash a key onto the ring, then walk clockwise to the first server.',
        paragraphs: [
          'To locate user:101, hash it onto the circle and walk clockwise until hitting the first server marker—handled efficiently in O(log V) via binary search.',
        ],
        nodes: [
          node('k', 'client', 220, 260, 'Key: user:101 (112°)'),
          node('sb', 'cache', 700, 260, 'First Clockwise: Server B', { highlighted: true }),
        ],
        edges: [edge('e1', 'k', 'sb', { label: 'Walk Clockwise ->', tone: 'success', packet: { color: 'res' } })],
        customWidget: { kind: 'hash-ring' },
      }),
      step({
        step: 6,
        title: 'Adding a Server Moves Only ~k/N Keys',
        summary: 'Inserting Server D between A and B affects ONLY the slice before D.',
        paragraphs: [
          'When Server D joins at 120°, only keys falling between Server A (45°) and Server D (120°) migrate from B to D. All keys owned by A and C stay completely untouched!',
        ],
        nodes: [
          node('sa', 'cache', 200, 260, 'Server A (Untouched)'),
          node('sd', 'cache', 500, 260, 'NEW Server D', { status: 'healthy', highlighted: true }),
          node('sb', 'cache', 800, 260, 'Server B (Shares Slice)'),
        ],
        edges: [edge('e1', 'sb', 'sd', { label: 'Only 1 Slice Moves!', tone: 'active', packet: { color: 'req' } })],
        metrics: [{ label: 'Keys Moved', value: '~25% (1/N)', tone: 'good' }],
      }),
      step({
        step: 7,
        title: 'Removing a Failed Server Minimizes Blast Radius',
        summary: 'Only the crashed node’s keys spill clockwise to its immediate neighbor.',
        paragraphs: [
          'If Server B crashes, only B’s own keys shift clockwise to Server C—preserving ~67%–90% cache hit rates across the cluster!',
        ],
        nodes: [
          node('sb', 'cache', 280, 260, 'Server B (Down)', { status: 'down' }),
          node('sc', 'cache', 700, 260, 'Server C (Absorbs B)', { highlighted: true }),
        ],
        edges: [edge('e1', 'sb', 'sc', { label: 'Only B’s Keys Move', tone: 'warn', packet: { color: 'warn' } })],
      }),
      step({
        step: 8,
        title: 'The Non-Uniform Skew Problem',
        summary: 'With only 3 physical nodes, random hashes leave one node owning half the ring.',
        paragraphs: [
          'Few points on a circle cluster unevenly by pure chance—causing Server A to hold 60% of keys while Server C holds 12%.',
        ],
        nodes: [
          node('sa', 'cache', 260, 260, 'Server A (60% Skew!)', { status: 'overloaded', highlighted: true }),
          node('sc', 'cache', 700, 260, 'Server C (12% Load)'),
        ],
        edges: [],
      }),
      step({
        step: 9,
        title: 'Virtual Nodes (VNodes) Solve Skew',
        summary: 'Give each physical server 100–200 virtual markers scattered around the ring.',
        paragraphs: [
          'By hashing S1#1, S1#2, ... S1#150 onto the ring, each server owns dozens of small interleaved arcs. Key variance drops below ~5%, and beefier servers can simply take more vnodes!',
        ],
        nodes: [
          node('s1', 'cache', 220, 170, 'S1 (150 vnodes)'),
          node('s2', 'cache', 220, 360, 'S2 (150 vnodes)'),
          node('ring', 'cdn', 680, 265, 'Balanced Ring (<5% Skew)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 's1', 'ring', { tone: 'success' }),
          edge('e2', 's2', 'ring', { tone: 'success' }),
        ],
        customWidget: { kind: 'hash-ring' },
      }),
      step({
        step: 10,
        title: 'Interactive Consistent Hashing Lab',
        summary: 'Experiment with adding servers and adjusting Virtual Nodes below.',
        paragraphs: [
          'Drag the VNodes slider from 1 to 6 and add/remove servers in the interactive ring below to observe how virtual nodes smooth out key ownership across the cluster.',
        ],
        code: {
          language: 'python',
          title: 'Binary Search Ring Lookup',
          code: `idx = bisect_right(sorted_ring_hashes, hash_key(key))\nnode = ring[sorted_ring_hashes[idx % len(sorted_ring_hashes)]]`,
        },
        nodes: [
          node('c', 'client', 220, 260, 'Router'),
          node('ring', 'cache', 680, 260, 'VNode Hash Ring', { highlighted: true }),
        ],
        edges: [edge('e1', 'c', 'ring', { label: 'O(log V)', tone: 'success', packet: { color: 'res' } })],
        customWidget: { kind: 'hash-ring' },
      }),
    ],
  },
};

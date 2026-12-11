import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS_PART_B: Record<string, LessonContent> = {
  'unique-ids': {
    slug: 'unique-ids',
    steps: [
      step({
        step: 1,
        title: 'Single-DB AUTO_INCREMENT Baseline',
        summary: 'A monolithic database generates clean 1, 2, 3... sequential integers.',
        paragraphs: [
          'On a single PostgreSQL or MySQL database, SERIAL / AUTO_INCREMENT primary keys are effortless: compact 64-bit integers, naturally time-ordered, and B-tree friendly.',
        ],
        nodes: [
          node('app', 'server', 210, 270, 'App Server'),
          node('db', 'database', 690, 270, 'Single Primary DB', { subLabel: 'Next ID: 1, 2, 3...', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'db', { label: 'INSERT -> id=4', tone: 'success', packet: { color: 'res' } })],
        metrics: [{ label: 'ID Size', value: '64-bit', tone: 'good' }, { label: 'Coord', value: '1 DB', tone: 'neutral' }],
      }),
      step({
        step: 2,
        title: 'Central Sequence Bottleneck & SPOF',
        summary: 'Multiple app tiers stall waiting on one central database round-trip.',
        paragraphs: [
          'Once write traffic scales across regions or services, every entity creation must wait on a network lock against one central ID-issuing table. If that DB node blips, the whole company stops minting IDs.',
        ],
        nodes: [
          node('a1', 'server', 180, 150, 'App Region US'),
          node('a2', 'server', 180, 390, 'App Region EU'),
          node('db', 'database', 690, 270, 'Central Sequence DB', { status: 'overloaded', subLabel: 'Lock Contention + SPOF', highlighted: true }),
        ],
        edges: [
          edge('e1', 'a1', 'db', { tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'a2', 'db', { tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Multi-Shard Primary Key Collisions',
        summary: 'Local AUTO_INCREMENT on independent shards generates duplicate IDs!',
        paragraphs: [
          'When you shard a table onto Shard A and Shard B, both databases independently start counting at 1, 2, 3—causing catastrophic primary key collisions in analytics warehouses and cross-shard references.',
        ],
        nodes: [
          node('s1', 'database', 240, 170, 'Shard A', { subLabel: 'Generates id = 42', status: 'degraded' }),
          node('s2', 'database', 240, 370, 'Shard B', { subLabel: 'Generates id = 42', status: 'degraded' }),
          node('dw', 'storage', 720, 270, 'Merged Table / Cache', { subLabel: 'COLLISION: id=42!', status: 'down', highlighted: true }),
        ],
        edges: [
          edge('e1', 's1', 'dw', { label: 'id=42', tone: 'error', packet: { color: 'err' } }),
          edge('e2', 's2', 'dw', { label: 'id=42', tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 4,
        title: 'The Auto-Increment Stride (+k) Trap',
        summary: 'Setting Shard 1 = odd (1,3,5) and Shard 2 = even (2,4,6) breaks on resharding.',
        paragraphs: [
          'Step increments (+k) avoid immediate collision for a fixed number of shards, yet break completely if you add a 3rd shard later, leak creation volume, and produce non-monotonic time order across uneven shards.',
        ],
        nodes: [
          node('s1', 'database', 220, 170, 'Shard 1 (+2)', { subLabel: '1, 3, 5, 7...' }),
          node('s2', 'database', 220, 370, 'Shard 2 (+2)', { subLabel: '2, 4, 6, 8...' }),
          node('s3', 'database', 690, 270, 'Add Shard 3?!', { status: 'down', subLabel: 'Cannot cleanly fit +3!', highlighted: true }),
        ],
        edges: [edge('e1', 's1', 's3', { dashed: true, tone: 'error' })],
      }),
      step({
        step: 5,
        title: 'Flickr Ticket Servers',
        summary: 'Dedicated DB servers issuing batched ID ranges via REPLACE INTO.',
        paragraphs: [
          'Flickr solved shard collisions using two dedicated Ticket Server DBs (odd/even stride). While battle-tested, every new batch still requires a network call to a centralized ticket cluster.',
        ],
        code: {
          language: 'sql',
          title: 'Flickr Ticket Server Pattern',
          code: `REPLACE INTO Tickets64 (stub) VALUES ('a');\nSELECT LAST_INSERT_ID();`,
        },
        nodes: [
          node('app', 'server', 180, 270, 'App Servers'),
          node('t1', 'database', 640, 170, 'Ticket DB 1 (Odd)', { highlighted: true }),
          node('t2', 'database', 640, 370, 'Ticket DB 2 (Even)'),
        ],
        edges: [
          edge('e1', 'app', 't1', { label: 'Network Round Trip', tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'app', 't2', { dashed: true, tone: 'default' }),
        ],
      }),
      step({
        step: 6,
        title: 'UUID v4 (128-Bit Random)',
        summary: 'Generate 128-bit IDs locally in RAM with zero coordination.',
        paragraphs: [
          'UUID v4 uses 122 random bits. Any machine on Earth can generate 550e8400-e29b-41d4-a716-446655440000 offline with effectively zero chance of collision.',
        ],
        nodes: [
          node('a1', 'server', 240, 170, 'App Node 1', { subLabel: '550e8400-e29b...', highlighted: true }),
          node('a2', 'server', 240, 370, 'App Node 2', { subLabel: '9c11a8f0-41d2...', highlighted: true }),
          node('no', 'registry', 700, 270, 'Zero Coordination!', { status: 'healthy' }),
        ],
        edges: [],
        metrics: [{ label: 'Size', value: '128-bit (16B)', tone: 'warn' }, { label: 'Sortable?', value: 'No', tone: 'bad' }],
      }),
      step({
        step: 7,
        title: 'Why Random UUID v4 Hurts Database Performance',
        summary: '128-bit bloat + pure randomness causes B-Tree page splits & cache thrashing.',
        paragraphs: [
          'UUIDv4 is double the size of 64-bit integers and completely random. Every INSERT jumps to an arbitrary B-tree leaf page—evicting hot working-set pages from RAM and triggering heavy random SSD writes.',
        ],
        callout: {
          type: 'warning',
          title: 'B-Tree Fragmentation Penalty',
          body: 'Random UUIDv4 primary keys on large InnoDB/Postgres tables can degrade insert throughput by 3x–10x compared to sequential keys.',
        },
        nodes: [
          node('u', 'server', 170, 270, 'Random UUIDv4'),
          node('p1', 'storage', 650, 140, 'Leaf Page #812 (Split!)', { status: 'overloaded' }),
          node('p2', 'storage', 650, 270, 'Leaf Page #019 (Split!)', { status: 'overloaded', highlighted: true }),
          node('p3', 'storage', 650, 400, 'Leaf Page #994 (Split!)', { status: 'overloaded' }),
        ],
        edges: [
          edge('e1', 'u', 'p1', { tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'u', 'p2', { tone: 'error', packet: { color: 'err' } }),
          edge('e3', 'u', 'p3', { tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Twitter Snowflake: The 64-Bit Time-Sortable Layout',
        summary: 'Pack Sign + Timestamp + Datacenter + Worker + Sequence into 64 compact bits.',
        paragraphs: [
          'Twitter Snowflake generates globally unique, roughly time-ordered 64-bit integers locally inside each server’s memory—eliminating central bottlenecks AND keeping B-Tree inserts strictly sequential.',
          'Notice how 1 sign bit stays 0, 41 bits encode millisecond time, 10 bits encode datacenter + machine ID, and 12 bits form a per-millisecond counter.',
        ],
        code: {
          language: 'typescript',
          title: 'Snowflake 64-Bit Bitwise Composition',
          code: `const id =\n  ((BigInt(nowMs - EPOCH) & 0x1ffffffffffn) << 22n) |\n  ((BigInt(datacenterId) & 0x1fn) << 17n) |\n  ((BigInt(workerId) & 0x1fn) << 12n) |\n  (BigInt(sequence) & 0xfffn);`,
        },
        nodes: [
          node('dc1', 'server', 200, 170, 'DC 1 / Worker 3', { subLabel: 'Local RAM Minting', highlighted: true }),
          node('dc2', 'server', 200, 370, 'DC 2 / Worker 7', { subLabel: 'Zero Network Calls', highlighted: true }),
          node('db', 'database', 730, 270, 'Sharded DBs', { subLabel: 'Sequential B-Tree Appends', status: 'healthy' }),
        ],
        edges: [
          edge('e1', 'dc1', 'db', { label: '64-bit int', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'dc2', 'db', { label: '64-bit int', tone: 'success', packet: { color: 'res' } }),
        ],
        customWidget: { kind: 'bit-field-strip', props: { activeSegment: 'all' } },
        metrics: [
          { label: 'Size', value: '64-bit int', tone: 'good' },
          { label: 'Coord', value: 'None at runtime', tone: 'good' },
          { label: 'B-Tree', value: 'Sequential', tone: 'good' },
        ],
      }),
      step({
        step: 9,
        title: 'Deep Dive: Sign Bit & 41-Bit Timestamp',
        summary: 'Custom Epoch gives ~69.7 years of sortable millisecond timestamps.',
        paragraphs: [
          '2^41 milliseconds ≈ 2.199 × 10^12 ms ≈ 69.7 years. Using a custom system launch epoch (e.g., 2024-01-01) instead of 1970 prevents wasting 54 years of bit range!',
        ],
        nodes: [
          node('ts', 'dns', 490, 260, '41-Bit Timestamp', { subLabel: '69.7 Years Capacity', highlighted: true }),
        ],
        edges: [],
        customWidget: { kind: 'bit-field-strip', props: { activeSegment: 'ts' } },
      }),
      step({
        step: 10,
        title: 'Deep Dive: Node IDs (10b) & Sequence (12b)',
        summary: '1,024 distinct nodes generating up to 4,096 IDs per millisecond each.',
        paragraphs: [
          '5 datacenter bits + 5 worker bits uniquely identify 32 × 32 = 1,024 nodes. Inside each millisecond, the 12-bit sequence counter increments 0..4095—yielding over 4 million IDs/sec per cluster!',
        ],
        nodes: [
          node('dc', 'server', 260, 260, 'DC + Worker (10b)', { subLabel: '1,024 Nodes' }),
          node('seq', 'cache', 700, 260, 'Sequence (12b)', { subLabel: '4,096 IDs / ms / node', highlighted: true }),
        ],
        edges: [edge('e1', 'dc', 'seq', { label: 'Local Counter', tone: 'active' })],
        customWidget: { kind: 'bit-field-strip', props: { activeSegment: 'seq' } },
      }),
      step({
        step: 11,
        title: 'Critical Failure Modes: Clock Skew & Worker Leases',
        summary: 'Guard against NTP backward clock jumps and duplicate machine IDs.',
        paragraphs: [
          'If NTP steps a server’s clock backward, Snowflake could reuse an earlier timestamp and collide! Workers must detect backwards clock drift (refuse or spin-wait until time catches up) and obtain unique worker IDs via ZooKeeper/etcd leases on startup.',
        ],
        callout: {
          type: 'warning',
          title: 'Clock Drift Protection',
          body: 'If currentTimestamp < lastTimestamp: wait out tiny drift (<5ms) or fail fast and alert rather than emitting duplicate IDs.',
        },
        nodes: [
          node('zk', 'registry', 220, 260, 'etcd / ZooKeeper', { subLabel: 'Unique Worker Lease' }),
          node('srv', 'server', 680, 260, 'Generator Node', { subLabel: 'NTP Backward Jump!', status: 'degraded', highlighted: true }),
        ],
        edges: [edge('e1', 'zk', 'srv', { label: 'Assign Worker #11', tone: 'success' })],
      }),
      step({
        step: 12,
        title: 'Modern Alternatives: UUID v7 & ULID',
        summary: 'Get RFC-standard 128-bit UUID compatibility WITH sequential B-Tree friendliness.',
        paragraphs: [
          'If your database or framework natively expects 128-bit UUID strings without running a worker ID registry, UUID v7 (RFC 9562) and ULID embed a 48-bit Unix millisecond timestamp at the front followed by 74+ random bits—giving monotonic B-Tree inserts with zero node-ID coordination.',
        ],
        nodes: [
          node('sf', 'cache', 250, 260, 'Snowflake (64-bit)', { subLabel: 'Smallest RAM / Needs Worker ID' }),
          node('u7', 'database', 710, 260, 'UUID v7 / ULID (128-bit)', { subLabel: 'Time-Ordered + Zero Coord', highlighted: true }),
        ],
        edges: [],
      }),
    ],
  },

  'cap-consistency': {
    slug: 'cap-consistency',
    steps: [
      step({
        step: 1,
        title: 'Healthy Replicated Cluster',
        summary: 'Without network failures, both Consistency and Availability work smoothly.',
        paragraphs: [
          'Two replicated nodes stay synchronized over a fast network link. Client 1 writes x=5 to Node A, Node A replicates to Node B, and Client 2 reads the fresh value 5.',
        ],
        nodes: [
          node('c1', 'client', 140, 200, 'Writer (x=5)'),
          node('na', 'database', 430, 200, 'Node A (x=5)', { status: 'healthy' }),
          node('nb', 'database', 430, 380, 'Node B (x=5)', { status: 'healthy' }),
          node('c2', 'client', 760, 380, 'Reader -> 5'),
        ],
        edges: [
          edge('e1', 'c1', 'na', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'na', 'nb', { label: 'Sync', tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'nb', 'c2', { tone: 'success' }),
        ],
      }),
      step({
        step: 2,
        title: 'Network Partition Strikes (P)',
        summary: 'Cables cut or switches drop packets between Node A and Node B.',
        paragraphs: [
          'In real distributed networks, switches fail, GC freezes nodes, or fibers get cut. Node A and Node B are both alive, yet cannot communicate with each other.',
        ],
        nodes: [
          node('na', 'database', 280, 270, 'Node A (x=5)', { status: 'degraded', highlighted: true }),
          node('nb', 'database', 700, 270, 'Node B (x=5)', { status: 'degraded', highlighted: true }),
        ],
        edges: [edge('e1', 'na', 'nb', { label: 'NETWORK PARTITION (CUT)', tone: 'error', dashed: true })],
      }),
      step({
        step: 3,
        title: 'A Write Lands During the Partition',
        summary: 'Client 1 updates x=9 on Node A while Node B remains unreachable.',
        paragraphs: [
          'Node A updates its local copy to x=9, yet replication packets to Node B drop into the void.',
        ],
        nodes: [
          node('c1', 'client', 140, 270, 'Writer (x=9)'),
          node('na', 'database', 420, 270, 'Node A (x=9)', { highlighted: true }),
          node('nb', 'database', 780, 270, 'Node B (Still x=5!)', { status: 'degraded' }),
        ],
        edges: [
          edge('e1', 'c1', 'na', { label: 'Write x=9', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'na', 'nb', { label: 'Dropped!', tone: 'error', dashed: true, packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 4,
        title: 'The CAP Dilemma on Node B',
        summary: 'Client 2 asks Node B for x. Return stale 5, or refuse the request?',
        paragraphs: [
          'During a partition, every distributed store faces an unavoidable binary choice: guarantee linearizable Consistency (C) OR 100% Availability (A).',
        ],
        nodes: [
          node('nb', 'database', 320, 270, 'Node B (x=5)', { highlighted: true }),
          node('c2', 'client', 720, 270, 'Reader asks x?', { status: 'degraded' }),
        ],
        edges: [edge('e1', 'c2', 'nb', { label: 'GET x -> 5 or Error?', tone: 'warn', packet: { color: 'warn' } })],
      }),
      step({
        step: 5,
        title: 'Choice 1: CP (Consistency over Availability)',
        summary: 'Node B rejects requests (503) rather than serving potentially stale data.',
        paragraphs: [
          'CP databases (etcd, ZooKeeper, HBase, Spanner) guarantee every read reflects the latest global write—sacrificing availability on the minority/isolated side of a partition.',
        ],
        nodes: [
          node('nb', 'database', 320, 270, 'CP Node B (Halted)', { status: 'down', highlighted: true }),
          node('c2', 'client', 720, 270, 'Client Gets 503', { status: 'down' }),
        ],
        edges: [edge('e1', 'nb', 'c2', { label: '503 Unavailable (Safe!)', tone: 'error', packet: { color: 'err' } })],
        metrics: [{ label: 'Stale Reads', value: '0%', tone: 'good' }, { label: 'Minority Side', value: 'Offline', tone: 'bad' }],
      }),
      step({
        step: 6,
        title: 'Choice 2: AP (Availability over Consistency)',
        summary: 'Node B stays online and serves x=5, reconciling later when healed.',
        paragraphs: [
          'AP systems (Cassandra, DynamoDB eventual mode) ensure every non-crashed node always replies—accepting temporary divergence that heals via timestamps or CRDTs after reconnection.',
        ],
        nodes: [
          node('nb', 'database', 320, 270, 'AP Node B (Online)', { status: 'healthy', highlighted: true }),
          node('c2', 'client', 720, 270, 'Client Gets x=5 (Stale)'),
        ],
        edges: [edge('e1', 'nb', 'c2', { label: '200 OK (Stale x=5)', tone: 'warn', packet: { color: 'warn' } })],
        metrics: [{ label: 'Availability', value: '100%', tone: 'good' }, { label: 'Freshness', value: 'Eventual', tone: 'warn' }],
      }),
      step({
        step: 7,
        title: 'Why "CA" Databases Cannot Exist Distributed',
        summary: 'Partitions are physical realities, not optional toggles.',
        paragraphs: [
          'People often say "pick 2 of 3: C, A, P." Because real networks drop packets, you cannot choose to ignore P. You only pick C vs A *when* P happens.',
        ],
        nodes: [
          node('p', 'cdn', 490, 260, 'Network Partition Happens', { status: 'degraded', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 8,
        title: 'PACELC: What Happens When There Is NO Partition?',
        summary: 'Even in healthy weather (Else), Consistency still trades off against Latency!',
        paragraphs: [
          'Daniel Abadi’s PACELC theorem extends CAP: If Partitioned -> choose A or C; Else (normal operation) -> choose Latency (skip cross-region sync) vs Consistency (pay WAN RTT for synchronous consensus).',
        ],
        nodes: [
          node('us', 'database', 240, 260, 'US Primary'),
          node('eu', 'database', 740, 260, 'EU Replica', { highlighted: true }),
        ],
        edges: [edge('e1', 'us', 'eu', { label: 'Sync C costs +90ms Latency', tone: 'warn', bidirectional: true })],
      }),
      step({
        step: 9,
        title: 'The Consistency Spectrum',
        summary: 'Strong Linearizable -> Causal -> Read-Your-Writes -> Eventual.',
        paragraphs: [
          'Real systems tune per-operation consistency: Causal consistency guarantees replies always appear after their parent posts, while view counters happily use Eventual consistency.',
        ],
        nodes: [
          node('lin', 'lock', 190, 260, 'Linearizable', { subLabel: 'Strictest' }),
          node('cau', 'service', 490, 260, 'Causal / Session', { subLabel: 'Cause -> Effect', highlighted: true }),
          node('ev', 'cdn', 790, 260, 'Eventual', { subLabel: 'Fastest' }),
        ],
        edges: [
          edge('e1', 'lin', 'cau', { tone: 'default' }),
          edge('e2', 'cau', 'ev', { tone: 'default' }),
        ],
      }),
      step({
        step: 10,
        title: 'Matching Trade-offs to Business Domain',
        summary: 'Inventory & payments demand CP; social likes & analytics thrive on AP.',
        paragraphs: [
          'Double-charging a wallet or overselling the last concert ticket requires CP/strong serialization. Showing 10,412 vs 10,415 likes works infinitely faster as AP.',
        ],
        nodes: [
          node('cp', 'lock', 270, 260, 'CP: Wallets & Stock', { status: 'healthy' }),
          node('ap', 'cache', 700, 260, 'AP: Carts & Feeds', { status: 'healthy', highlighted: true }),
        ],
        edges: [],
      }),
    ],
  },

  'consensus-leaders': {
    slug: 'consensus-leaders',
    steps: [
      step({
        step: 1,
        title: 'The Split-Brain Hazard',
        summary: 'Two nodes simultaneously believing they are Leader corrupt data.',
        paragraphs: [
          'If a network blip breaks heartbeats between Node 1 and Node 2 and both self-promote to Leader, clients write conflicting updates to both—causing unrecoverable divergence.',
        ],
        nodes: [
          node('n1', 'database', 250, 260, 'Node 1: "I am Leader!"', { status: 'down' }),
          node('n2', 'database', 710, 260, 'Node 2: "I am Leader!"', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'n1', 'n2', { label: 'SPLIT BRAIN!', tone: 'error', dashed: true })],
      }),
      step({
        step: 2,
        title: 'Majority Quorum (⌊N/2⌋ + 1) Solves Split Brain',
        summary: 'A candidate must secure strict majority votes to lead.',
        paragraphs: [
          'In a 5-node cluster, quorum = 3. Any two disjoint partitions cannot both have 3 nodes—mathematically guaranteeing at most ONE leader can ever exist in any term.',
        ],
        nodes: [
          node('n1', 'server', 200, 160, 'N1'),
          node('n2', 'server', 200, 360, 'N2'),
          node('n3', 'server', 640, 140, 'N3 (Quorum 3/5)', { highlighted: true }),
          node('n4', 'server', 640, 270, 'N4 (Quorum 3/5)', { highlighted: true }),
          node('n5', 'server', 640, 400, 'N5 (Quorum 3/5)', { highlighted: true }),
        ],
        edges: [],
        customWidget: { kind: 'raft-cluster' },
      }),
      step({
        step: 3,
        title: 'Why Consensus Clusters Use Odd Sizes (3, 5, 7)',
        summary: '4 nodes tolerates only 1 crash (same as 3!), whereas 5 tolerates 2.',
        paragraphs: [
          'With N=4, majority is 3—meaning losing 2 nodes kills quorum (same 1-failure tolerance as N=3, while paying extra replication overhead!). Always deploy 3 or 5 nodes.',
        ],
        nodes: [
          node('c3', 'registry', 220, 260, '3 Nodes', { subLabel: 'Quorum 2 (Tolerates 1 fail)' }),
          node('c5', 'registry', 700, 260, '5 Nodes', { subLabel: 'Quorum 3 (Tolerates 2 fails)', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 4,
        title: 'Raft Roles & Election Terms',
        summary: 'Every node is Follower, Candidate, or Leader inside monotonically rising Terms.',
        paragraphs: [
          'Raft divides time into numbered Terms (Term 1, 2, 3...). All nodes start as Followers with randomized election timeouts (e.g., 150–300 ms).',
        ],
        nodes: [
          node('f1', 'server', 200, 260, 'Follower (t=180ms)'),
          node('f2', 'server', 500, 260, 'Follower (t=245ms)'),
          node('f3', 'server', 800, 260, 'Follower (t=155ms)', { highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 5,
        title: 'Election Timeout Triggers RequestVote',
        summary: 'First Follower whose timer expires becomes Candidate and asks peers for votes.',
        paragraphs: [
          'Node 3 times out at 155 ms, bumps Term 1 -> 2, votes for itself, and broadcasts RequestVote(term=2, lastLogIndex) to peers.',
        ],
        nodes: [
          node('n3', 'server', 240, 260, 'Candidate N3 (Term 2)', { status: 'leader', highlighted: true }),
          node('n1', 'server', 700, 160, 'Peer N1 -> Vote Yes'),
          node('n2', 'server', 700, 360, 'Peer N2 -> Vote Yes'),
        ],
        edges: [
          edge('e1', 'n3', 'n1', { label: 'RequestVote', tone: 'active', bidirectional: true, packet: { color: 'req' } }),
          edge('e2', 'n3', 'n2', { label: 'RequestVote', tone: 'active', bidirectional: true, packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Leader Elected & Heartbeats Suppress Challengers',
        summary: 'Winning majority makes N3 Leader; periodic AppendEntries reset follower timers.',
        paragraphs: [
          'Once N3 collects quorum votes, it becomes Leader and emits lightweight heartbeats every ~50ms so followers reset their election clocks.',
        ],
        nodes: [
          node('n3', 'database', 240, 260, 'Leader N3 (Term 2)', { status: 'leader', highlighted: true }),
          node('n1', 'replica', 700, 150, 'Follower N1'),
          node('n2', 'replica', 700, 370, 'Follower N2'),
        ],
        edges: [
          edge('e1', 'n3', 'n1', { label: 'Heartbeat', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'n3', 'n2', { label: 'Heartbeat', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 7,
        title: 'Log Replication & Majority Commit',
        summary: 'Write commits once replicated to a strict majority of followers.',
        paragraphs: [
          'Client sends SET x=7 -> Leader appends entry locally -> replicates via AppendEntries -> once majority ACKs, entry becomes Committed and Leader answers client.',
        ],
        nodes: [
          node('c', 'client', 140, 260, 'Client'),
          node('l', 'database', 460, 260, 'Leader (Commits @ 3/5)', { status: 'leader', highlighted: true }),
          node('f', 'replica', 790, 260, 'Majority Followers'),
        ],
        edges: [
          edge('e1', 'c', 'l', { label: 'SET x=7', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'l', 'f', { label: 'AppendEntries', tone: 'success', bidirectional: true, packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Split Vote Recovery via Randomized Jitter',
        summary: 'If two candidates tie, randomized election backoff resolves next term.',
        paragraphs: [
          'Rarely, two nodes time out identically and split votes 2–2. Neither reaches majority; both wait a fresh random 150–300 ms and try Term 3 cleanly.',
        ],
        nodes: [
          node('c1', 'server', 260, 260, 'Candidate A (2 votes)', { status: 'degraded' }),
          node('c2', 'server', 700, 260, 'Candidate B (2 votes)', { status: 'degraded' }),
        ],
        edges: [edge('e1', 'c1', 'c2', { label: 'Random Backoff -> Term 3', dashed: true, tone: 'warn' })],
      }),
      step({
        step: 9,
        title: 'Interactive Raft Failure & Re-Election Lab',
        summary: 'Kill the Leader below and trigger a quorum re-election.',
        paragraphs: [
          'Try killing 1 or 2 nodes in the interactive cluster below: quorum holds and a new Leader takes over cleanly. Kill 3 nodes and watch the cluster halt to uphold CP safety!',
        ],
        nodes: [
          node('n1', 'database', 240, 260, 'Crashed Leader', { status: 'down' }),
          node('n2', 'database', 690, 260, 'New Leader Elected', { status: 'leader', highlighted: true }),
        ],
        edges: [edge('e1', 'n1', 'n2', { label: 'Failover', tone: 'warn', dashed: true })],
        customWidget: { kind: 'raft-cluster' },
      }),
      step({
        step: 10,
        title: 'Where Consensus Runs in Real Systems',
        summary: 'Use etcd/ZooKeeper/KRaft for cluster metadata & locks, not bulk data.',
        paragraphs: [
          'Consensus requires multiple network round trips per commit—so keep it for critical control-plane tasks: Kubernetes state (etcd), Kafka KRaft controller, and distributed Worker ID leases.',
        ],
        nodes: [
          node('k8s', 'registry', 220, 260, 'etcd / ZooKeeper', { subLabel: 'Metadata & Leases', highlighted: true }),
          node('kaf', 'stream', 700, 260, 'Kafka KRaft / DBs', { subLabel: 'Uses Leader Election' }),
        ],
        edges: [edge('e1', 'k8s', 'kaf', { label: 'Elects & Coordinates', tone: 'success' })],
      }),
    ],
  },

  'transactions-isolation': {
    slug: 'transactions-isolation',
    steps: [
      step({
        step: 1,
        title: 'ACID Transactions (All or Nothing)',
        summary: 'Wrap multi-step updates in BEGIN ... COMMIT so partial failures rollback.',
        paragraphs: [
          'If debiting $100 from Account A succeeds yet crediting Account B crashes, Atomicity rolls Account A right back—leaving money conserved.',
        ],
        nodes: [
          node('app', 'server', 200, 260, 'Transfer Service'),
          node('db', 'database', 660, 260, 'ACID Database', { subLabel: 'A(-100) + B(+100) Atomic', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'db', { label: 'BEGIN ... COMMIT', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 2,
        title: 'Concurrency Anomaly 1: Dirty Read',
        summary: 'Tx A reads uncommitted $500 from Tx B before Tx B rolls back!',
        paragraphs: [
          'At Read Uncommitted, Tx A sees data that never officially existed—leading to invalid refunds or phantom shipments if Tx B aborts.',
        ],
        nodes: [
          node('ta', 'server', 200, 170, 'Tx A (Reads $500!)'),
          node('tb', 'server', 200, 360, 'Tx B (ROLLBACK!)', { status: 'down' }),
          node('db', 'database', 680, 265, 'Uncommitted Row', { status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'tb', 'db', { label: 'Uncommitted Write', tone: 'error' }),
          edge('e2', 'ta', 'db', { label: 'Dirty Read!', tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Concurrency Anomaly 2: Non-Repeatable Read',
        summary: 'Reading the same row twice inside one transaction returns two different numbers.',
        paragraphs: [
          'Under Read Committed, Tx A reads balance=$100, Tx B updates and commits balance=$200, and Tx A reads again inside the same transaction and gets $200!',
        ],
        nodes: [
          node('ta', 'server', 220, 260, 'Tx A: Read #1=$100, #2=$200', { status: 'degraded', highlighted: true }),
          node('tb', 'server', 700, 260, 'Tx B Committed In-Between'),
        ],
        edges: [edge('e1', 'tb', 'ta', { label: 'Mid-Tx Change', tone: 'warn', dashed: true })],
      }),
      step({
        step: 4,
        title: 'Concurrency Anomaly 3: Phantom Read',
        summary: 'A newly inserted row matches Tx A’s range query mid-transaction.',
        paragraphs: [
          'Even if existing rows stay locked, a concurrent Tx B inserting a brand-new row matching WHERE status="OPEN" alters Tx A’s range COUNT(*)!',
        ],
        nodes: [
          node('ta', 'server', 240, 260, 'Tx A Range Scan (3 -> 4)', { status: 'degraded' }),
          node('tb', 'server', 700, 260, 'Tx B Inserts New Row', { highlighted: true }),
        ],
        edges: [edge('e1', 'tb', 'ta', { label: 'Phantom Row Appears', tone: 'warn' })],
      }),
      step({
        step: 5,
        title: 'SQL Isolation Levels Spectrum',
        summary: 'Read Uncommitted -> Read Committed -> Repeatable Read -> Serializable.',
        paragraphs: [
          'Stronger isolation stops more race conditions while adding lock waits or retry overhead. PostgreSQL defaults to Read Committed; MySQL InnoDB defaults to Repeatable Read.',
        ],
        nodes: [
          node('ru', 'database', 150, 260, 'Read Uncomm.'),
          node('rc', 'database', 380, 260, 'Read Comm.'),
          node('rr', 'database', 610, 260, 'Repeatable Read', { highlighted: true }),
          node('sr', 'lock', 850, 260, 'Serializable'),
        ],
        edges: [
          edge('e1', 'ru', 'rc', { tone: 'default' }),
          edge('e2', 'rc', 'rr', { tone: 'active' }),
          edge('e3', 'rr', 'sr', { tone: 'success' }),
        ],
      }),
      step({
        step: 6,
        title: 'MVCC: Readers Never Block Writers',
        summary: 'Multi-Version Concurrency Control keeps timestamped row versions.',
        paragraphs: [
          'Instead of locking readers out while a writer updates a row, Postgres/InnoDB creates a new row version (v2) while existing transactions safely continue reading snapshot v1!',
        ],
        nodes: [
          node('r', 'client', 180, 170, 'Reader Tx (Sees v1)'),
          node('w', 'server', 180, 360, 'Writer Tx (Writes v2)'),
          node('mv', 'database', 660, 265, 'MVCC Row [v1 -> v2]', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'r', 'mv', { label: 'Snapshot v1', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'w', 'mv', { label: 'Append v2', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 7,
        title: 'The Subtle Bug: Write Skew',
        summary: 'Two on-call doctors check count >= 2 in Snapshot Isolation and both go off-duty!',
        paragraphs: [
          'Snapshot Isolation prevents dirty and non-repeatable reads, yet fails Write Skew when two transactions read overlapping conditions and update *disjoint* rows. Only Serializable (SSI) or explicit SELECT FOR UPDATE prevents it.',
        ],
        nodes: [
          node('d1', 'client', 220, 160, 'Dr. Alice (Reads 2 -> Off)', { status: 'degraded' }),
          node('d2', 'client', 220, 370, 'Dr. Bob (Reads 2 -> Off)', { status: 'degraded' }),
          node('db', 'database', 700, 265, '0 Doctors On Call!', { status: 'down', highlighted: true }),
        ],
        edges: [
          edge('e1', 'd1', 'db', { tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'd2', 'db', { tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Pessimistic Locking vs Optimistic Concurrency',
        summary: 'Lock rows upfront (FOR UPDATE) vs check version number at commit.',
        paragraphs: [
          'Pessimistic locking blocks concurrent writers upfront—great under high contention. Optimistic Concurrency reads version=7 and appends WHERE version=7 on UPDATE—zero lock blocking when conflicts are rare.',
        ],
        code: {
          language: 'sql',
          title: 'Optimistic Compare-And-Swap Update',
          code: `UPDATE inventory\nSET stock = stock - 1, version = version + 1\nWHERE sku = 'GPU-90' AND stock > 0 AND version = 7;`,
        },
        nodes: [
          node('pes', 'lock', 270, 260, 'SELECT FOR UPDATE', { subLabel: 'Locks Row Early' }),
          node('opt', 'database', 700, 260, 'WHERE version = 7', { subLabel: 'Retry on 0 Rows Updated', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 9,
        title: 'Two-Phase Commit (2PC) Across Shards',
        summary: 'Phase 1: Prepare & Lock; Phase 2: Global Commit.',
        paragraphs: [
          'To commit atomically across Shard A and Shard B, a Coordinator sends PREPARE. Only if BOTH shards write logs, lock rows, and vote YES does the Coordinator send COMMIT.',
        ],
        nodes: [
          node('coord', 'gateway', 200, 265, 'Tx Coordinator', { highlighted: true }),
          node('s1', 'database', 680, 160, 'Shard A (Vote YES)'),
          node('s2', 'database', 680, 370, 'Shard B (Vote YES)'),
        ],
        edges: [
          edge('e1', 'coord', 's1', { label: '1. PREPARE / 2. COMMIT', tone: 'active', bidirectional: true }),
          edge('e2', 'coord', 's2', { label: '1. PREPARE / 2. COMMIT', tone: 'active', bidirectional: true }),
        ],
      }),
      step({
        step: 10,
        title: 'Why 2PC Is a Blocking Protocol',
        summary: 'If Coordinator crashes after Prepare, shards stay locked holding resources.',
        paragraphs: [
          'Once a participant replies YES, it promises to honor COMMIT or ABORT—and cannot unlock rows unilaterally if the Coordinator dies! That is why distributed microservices prefer Sagas.',
        ],
        nodes: [
          node('coord', 'gateway', 220, 265, 'Coordinator CRASHED', { status: 'down' }),
          node('s1', 'database', 680, 265, 'Shards Stuck Locked!', { status: 'overloaded', highlighted: true }),
        ],
        edges: [edge('e1', 'coord', 's1', { label: 'No Commit/Abort!', tone: 'error', dashed: true })],
      }),
    ],
  },

  'files-media': {
    slug: 'files-media',
    steps: [
      step({
        step: 1,
        title: 'The Anti-Pattern: Storing Blobs Inside SQL',
        summary: 'Large videos/images bloat DB storage, ruin buffer pools, and stall app threads.',
        paragraphs: [
          'Streaming 200 MB photos or videos through API application workers into SQL BLOB columns ties up web server RAM, explodes backup times, and costs 10x more than object storage.',
        ],
        nodes: [
          node('c', 'mobile', 150, 265, '500MB Video'),
          node('api', 'server', 460, 265, 'API Thread Blocked', { status: 'overloaded' }),
          node('db', 'database', 780, 265, 'SQL DB Bloated!', { status: 'down', highlighted: true }),
        ],
        edges: [
          edge('e1', 'c', 'api', { tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'api', 'db', { label: 'BLOB', tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 2,
        title: 'Separate Metadata (SQL) from Blobs (Object Storage)',
        summary: 'Store lightweight metadata rows in SQL and raw bytes in S3/GCS.',
        paragraphs: [
          'Object stores (AWS S3, GCS, R2) provide 99.999999999% (11 nines) durability and infinite cheap capacity, while Postgres keeps fast queryable metadata (owner, mime_type, s3_key).',
        ],
        nodes: [
          node('api', 'server', 200, 265, 'API Server'),
          node('db', 'database', 680, 150, 'Postgres (Metadata KB)'),
          node('s3', 'storage', 680, 380, 'S3 Object Store (Bytes TB)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'api', 'db', { label: 's3_key, size', tone: 'success' }),
          edge('e2', 'api', 's3', { label: 'Large Objects', tone: 'active' }),
        ],
      }),
      step({
        step: 3,
        title: 'Step 1 of Upload: Request a Presigned URL',
        summary: 'API verifies permissions and mints a short-lived signed S3 PUT URL.',
        paragraphs: [
          'The mobile client sends POST /uploads/init with filename and size. The API checks quota/auth and generates a cryptographically signed 5-minute S3 upload URL—without touching a single media byte!',
        ],
        nodes: [
          node('c', 'mobile', 180, 265, 'Client App'),
          node('api', 'server', 640, 265, 'API Server', { subLabel: 'Mints Signed PUT URL', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 'api', { label: '1. POST /init -> Signed URL', tone: 'active', bidirectional: true, packet: { color: 'req' } })],
      }),
      step({
        step: 4,
        title: 'Step 2: Direct Client-to-S3 Upload',
        summary: 'Client uploads bytes directly to Object Storage, bypassing app servers!',
        paragraphs: [
          'Now your API tier handles 0% of media bandwidth! Tens of thousands of concurrent users stream gigabytes directly into S3 edge endpoints in parallel.',
        ],
        nodes: [
          node('c', 'mobile', 180, 265, 'Client App'),
          node('api', 'server', 500, 140, 'API (Idle & Free!)'),
          node('s3', 'storage', 740, 320, 'S3 Object Storage', { subLabel: 'Direct Upload!', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's3', { label: '2. Direct PUT Stream', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 5,
        title: 'Large Files: Multipart Chunked Uploads',
        summary: 'Split a 4GB video into 10MB chunks for parallel upload & single-chunk resume.',
        paragraphs: [
          'On flaky cellular networks, failing at 98% of a single HTTP PUT would restart from 0%. Multipart uploads send numbered 5–10 MB parts in parallel and retry only missing chunks.',
        ],
        nodes: [
          node('c', 'mobile', 180, 265, 'Client (Parts 1..400)'),
          node('s3', 'storage', 680, 265, 'S3 Multipart Assembler', { subLabel: 'Retry Only Part #19!', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's3', { label: 'Parallel Chunks', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 6,
        title: 'Upload Completion Event',
        summary: 'S3 emits ObjectCreated event into a durable queue.',
        paragraphs: [
          'Once upload finishes, S3 notifies SQS/Kafka so background media pipelines trigger asynchronously without delaying the user’s UI confirmation.',
        ],
        nodes: [
          node('s3', 'storage', 200, 265, 'S3 Bucket'),
          node('q', 'queue', 660, 265, 'Media Jobs Queue', { subLabel: 'ObjectCreated', highlighted: true }),
        ],
        edges: [edge('e1', 's3', 'q', { label: 'Event', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 7,
        title: 'Async Transcoding & Thumbnail Workers',
        summary: 'Generate WebP thumbnails and adaptive HLS bitrates (480p/720p/1080p).',
        paragraphs: [
          'Dedicated FFmpeg/Image workers strip EXIF GPS data for privacy, produce mobile-friendly WebP variants, and segment videos into 4-second HLS/DASH chunks.',
        ],
        nodes: [
          node('q', 'queue', 180, 265, 'Jobs Queue'),
          node('w', 'worker', 490, 265, 'Transcode Workers', { subLabel: 'WebP + HLS 1080p', highlighted: true }),
          node('s3', 'storage', 800, 265, 'Processed S3 Bucket'),
        ],
        edges: [
          edge('e1', 'q', 'w', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'w', 's3', { label: 'Save Renditions', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 8,
        title: 'CDN Media Delivery',
        summary: 'Serve processed immutable segments globally from Edge PoPs.',
        paragraphs: [
          'Viewers fetch video chunks and images straight from the closest CDN PoP at <15 ms latency—leaving S3 completely shielded.',
        ],
        nodes: [
          node('v', 'browser', 160, 265, 'Global Viewers'),
          node('cdn', 'cdn', 490, 265, 'Edge CDN PoPs', { subLabel: '99% Cache Hit', highlighted: true }),
          node('s3', 'storage', 820, 265, 'S3 Origin'),
        ],
        edges: [
          edge('e1', 'v', 'cdn', { label: 'Stream HLS', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'cdn', 's3', { dashed: true, tone: 'default' }),
        ],
      }),
      step({
        step: 9,
        title: 'Securing Private Media with Signed CDN URLs',
        summary: 'Authorize access in API, then issue time-limited signed CDN tokens.',
        paragraphs: [
          'Never make private user files public on S3! Keep S3 private behind Origin Access Control and emit short-lived Signed CloudFront URLs or Cookies after verifying permissions.',
        ],
        nodes: [
          node('v', 'browser', 170, 265, 'Authorized Viewer'),
          node('cdn', 'cdn', 540, 265, 'CDN Verifies Signature', { highlighted: true }),
          node('s3', 'lock', 830, 265, 'Private S3 Bucket'),
        ],
        edges: [
          edge('e1', 'v', 'cdn', { label: '?Expires=...&Signature=...', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'cdn', 's3', { label: 'OAC Auth', tone: 'active' }),
        ],
      }),
    ],
  },
};

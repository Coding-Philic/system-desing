import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS: Record<string, LessonContent> = {
  'how-a-request-travels': {
    slug: 'how-a-request-travels',
    steps: [
      step({
        step: 1,
        title: 'User Enters a URL',
        summary: 'The browser prepares an HTTPS request to api.example.com/feed.',
        paragraphs: [
          'Every distributed system interaction starts on a client device. When a user navigates to https://api.example.com/feed, the browser cannot connect using the human-readable domain name alone.',
          'Before sending a single byte of HTTP payload, the client must resolve an IP address, open a reliable TCP transport stream, and negotiate TLS encryption.',
        ],
        nodes: [
          node('browser', 'browser', 150, 280, 'User Browser', {
            subLabel: 'api.example.com',
            highlighted: true,
          }),
        ],
        edges: [],
        metrics: [{ label: 'Elapsed', value: '0 ms', tone: 'neutral' }],
      }),
      step({
        step: 2,
        title: 'Local DNS Cache Check',
        summary: 'Browser and OS caches are inspected before touching the network.',
        paragraphs: [
          'The browser checks its in-memory DNS cache, then asks the operating system stub resolver (/etc/hosts and OS cache).',
          'On a cache miss, the client must contact a Recursive DNS Resolver—typically operated by your ISP, 1.1.1.1, or 8.8.8.8.',
        ],
        nodes: [
          node('browser', 'browser', 150, 280, 'User Browser', {
            subLabel: 'Local Cache: MISS',
            highlighted: true,
          }),
          node('resolver', 'dns', 430, 160, 'Recursive DNS', {
            subLabel: '1.1.1.1',
          }),
        ],
        edges: [
          edge('e1', 'browser', 'resolver', {
            label: 'Query: api.example.com?',
            tone: 'active',
            packet: { color: 'req' },
          }),
        ],
        metrics: [{ label: 'Elapsed', value: '1 ms', tone: 'neutral' }],
      }),
      step({
        step: 3,
        title: 'Recursive Resolver Queries Root & TLD',
        summary: 'If uncached, DNS walks Root (.) -> .com TLD -> Authoritative NS.',
        paragraphs: [
          'When the recursive resolver lacks a cached entry, it traverses the global DNS hierarchy: Root servers point to .com Top-Level Domain (TLD) servers, which point to example.com’s Authoritative Nameserver.',
        ],
        nodes: [
          node('browser', 'browser', 130, 290, 'User Browser'),
          node('resolver', 'dns', 390, 210, 'Recursive DNS', { highlighted: true }),
          node('root', 'dns', 690, 110, 'Root + .com TLD'),
          node('auth', 'dns', 690, 270, 'Authoritative NS', { subLabel: 'A: 93.184.216.34' }),
        ],
        edges: [
          edge('e1', 'browser', 'resolver', { tone: 'default' }),
          edge('e2', 'resolver', 'root', { label: 'Iterative UDP', tone: 'active', packet: { color: 'req' } }),
          edge('e3', 'resolver', 'auth', { label: 'example.com?', tone: 'active', packet: { color: 'req' } }),
        ],
        metrics: [{ label: 'Elapsed', value: '15 ms', tone: 'neutral' }],
      }),
      step({
        step: 4,
        title: 'IP Address Returned & Cached',
        summary: 'The browser receives 93.184.216.34 along with a TTL.',
        paragraphs: [
          'The authoritative nameserver returns the IPv4/IPv6 record plus a Time-To-Live (TTL), e.g., 300 seconds. Both the recursive resolver and the browser cache this answer so subsequent visits skip the lookup.',
        ],
        nodes: [
          node('browser', 'browser', 150, 280, 'User Browser', {
            subLabel: 'IP: 93.184.216.34',
            highlighted: true,
          }),
          node('resolver', 'dns', 430, 160, 'Recursive DNS', { subLabel: 'Cached TTL 300s' }),
          node('lb', 'loadbalancer', 680, 280, 'Edge Load Balancer', { subLabel: '93.184.216.34' }),
        ],
        edges: [
          edge('e1', 'resolver', 'browser', {
            label: '93.184.216.34',
            tone: 'success',
            dashed: true,
            packet: { color: 'res' },
          }),
        ],
        metrics: [{ label: 'Elapsed', value: '18 ms', tone: 'good' }],
      }),
      step({
        step: 5,
        title: 'TCP 3-Way Handshake',
        summary: 'SYN -> SYN-ACK -> ACK establishes a reliable byte stream.',
        paragraphs: [
          'HTTP requires reliable, ordered delivery over TCP (or QUIC for HTTP/3). The browser opens a socket to port 443 via SYN, the edge server replies SYN-ACK, and the browser confirms with ACK.',
        ],
        bullets: [
          'Costs 1 full network Round-Trip Time (RTT) before TLS or HTTP starts.',
          'Connection pooling / keep-alive avoids repeating this cost on later API calls.',
        ],
        nodes: [
          node('browser', 'browser', 180, 280, 'User Browser', { highlighted: true }),
          node('lb', 'loadbalancer', 640, 280, 'Edge Load Balancer', { subLabel: 'Port 443' }),
        ],
        edges: [
          edge('e1', 'browser', 'lb', {
            label: 'SYN -> SYN-ACK -> ACK',
            tone: 'active',
            bidirectional: true,
            packet: { color: 'req' },
          }),
        ],
        metrics: [{ label: 'Elapsed', value: '33 ms', tone: 'neutral' }],
      }),
      step({
        step: 6,
        title: 'TLS 1.3 Encryption Handshake',
        summary: 'Client and server verify certificates and derive shared session keys.',
        paragraphs: [
          'With TCP connected, TLS 1.3 negotiates cipher suites, sends the server’s X.509 certificate chain, and completes an ephemeral Diffie-Hellman (ECDHE) key exchange in just 1 RTT.',
        ],
        nodes: [
          node('browser', 'browser', 180, 280, 'User Browser', { subLabel: 'Cert Verified' }),
          node('tls', 'lock', 410, 280, 'TLS 1.3 Tunnel', { subLabel: 'AES-256-GCM', highlighted: true }),
          node('lb', 'loadbalancer', 650, 280, 'Edge Load Balancer'),
        ],
        edges: [
          edge('e1', 'browser', 'tls', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'tls', 'lb', { label: 'Encrypted Channel', tone: 'success', packet: { color: 'res' } }),
        ],
        metrics: [{ label: 'Elapsed', value: '55 ms', tone: 'good' }],
      }),
      step({
        step: 7,
        title: 'HTTP Request Dispatched',
        summary: 'Browser transmits GET /feed with headers and authorization cookies.',
        paragraphs: [
          'The browser writes the HTTP request frame into the encrypted TLS socket. Headers include Host, Accept-Encoding, User-Agent, and auth tokens.',
        ],
        code: {
          language: 'http',
          title: 'HTTP/2 Request Frame',
          code: `GET /feed HTTP/2\nHost: api.example.com\nAuthorization: Bearer eyJhbGciOi...\nAccept: application/json`,
        },
        nodes: [
          node('browser', 'browser', 170, 280, 'User Browser'),
          node('lb', 'loadbalancer', 520, 280, 'Edge Load Balancer', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'browser', 'lb', {
            label: 'GET /feed',
            tone: 'active',
            packet: { color: 'req' },
          }),
        ],
        metrics: [{ label: 'Elapsed', value: '62 ms', tone: 'neutral' }],
      }),
      step({
        step: 8,
        title: 'Load Balancer Terminates TLS & Routes',
        summary: 'Reverse proxy inspects HTTP path and forwards internally to App Server 2.',
        paragraphs: [
          'The L7 Load Balancer terminates TLS, inspects the URL path /feed, enforces rate limits, and forwards the request over an internal VPC keep-alive connection to a healthy application instance.',
        ],
        nodes: [
          node('browser', 'browser', 130, 280, 'User Browser'),
          node('lb', 'loadbalancer', 400, 280, 'L7 Load Balancer', { highlighted: true }),
          node('app1', 'server', 680, 170, 'App Server 1'),
          node('app2', 'server', 680, 380, 'App Server 2', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'browser', 'lb', { tone: 'default' }),
          edge('e2', 'lb', 'app2', { label: 'Internal HTTP', tone: 'active', packet: { color: 'req' } }),
        ],
        metrics: [{ label: 'Elapsed', value: '68 ms', tone: 'neutral' }],
      }),
      step({
        step: 9,
        title: 'Application Server Authenticates & Executes Logic',
        summary: 'Middleware verifies session claims and prepares data queries.',
        paragraphs: [
          'App Server 2 parses the request, validates the JWT signature or session store, checks permissions, and determines which records are needed to construct the user’s feed.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 200, 280, 'Load Balancer'),
          node('app2', 'server', 500, 280, 'App Server 2', {
            subLabel: 'Auth OK • +4ms',
            highlighted: true,
          }),
          node('db', 'database', 800, 280, 'Primary DB'),
        ],
        edges: [
          edge('e1', 'lb', 'app2', { tone: 'default' }),
        ],
        metrics: [{ label: 'Elapsed', value: '72 ms', tone: 'neutral' }],
      }),
      step({
        step: 10,
        title: 'Database Query & Execution',
        summary: 'App server queries Postgres via a connection pool.',
        paragraphs: [
          'App Server 2 borrows an open connection from its PgBouncer/pool and executes an indexed SQL query. Database execution uses CPU, buffer pool RAM, or NVMe disk seeks.',
        ],
        code: {
          language: 'sql',
          title: 'Indexed Feed Query',
          code: `SELECT id, author_id, body, created_at\nFROM posts\nWHERE author_id = ANY($1)\nORDER BY created_at DESC LIMIT 20;`,
        },
        nodes: [
          node('lb', 'loadbalancer', 200, 280, 'Load Balancer'),
          node('app2', 'server', 500, 280, 'App Server 2'),
          node('db', 'database', 800, 280, 'Primary DB', {
            subLabel: 'Index Scan • 24ms',
            highlighted: true,
          }),
        ],
        edges: [
          edge('e1', 'lb', 'app2', { tone: 'default' }),
          edge('e2', 'app2', 'db', { label: 'SQL SELECT', tone: 'active', packet: { color: 'req' } }),
        ],
        metrics: [{ label: 'Elapsed', value: '96 ms', tone: 'neutral' }],
      }),
      step({
        step: 11,
        title: 'Response Serialization & Delivery',
        summary: 'App server compresses JSON (gzip/brotli) and streams 200 OK to browser.',
        paragraphs: [
          'The database streams rows back to App Server 2, which serializes and compresses JSON, writes HTTP 200 OK through the Load Balancer, and the browser renders the feed.',
        ],
        nodes: [
          node('browser', 'browser', 140, 280, 'User Browser', {
            subLabel: '200 OK Rendered',
            highlighted: true,
          }),
          node('lb', 'loadbalancer', 400, 280, 'Load Balancer'),
          node('app2', 'server', 640, 280, 'App Server 2'),
          node('db', 'database', 870, 280, 'Primary DB'),
        ],
        edges: [
          edge('e1', 'db', 'app2', { label: 'Rows', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'app2', 'lb', { label: 'JSON (gzip)', tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'lb', 'browser', { label: '200 OK', tone: 'success', packet: { color: 'res' } }),
        ],
        metrics: [{ label: 'Total RTT', value: '112 ms', tone: 'good' }],
      }),
      step({
        step: 12,
        title: 'Cumulative Latency Breakdown',
        summary: 'Seeing where every millisecond went guides optimization.',
        paragraphs: [
          'Notice that network setup (DNS + TCP + TLS) took roughly half of the cold request! Keeping connections alive, caching at the edge, and indexing SQL queries attack different slices of this waterfall.',
        ],
        nodes: [
          node('browser', 'browser', 140, 280, 'Browser', { subLabel: '0ms' }),
          node('dns', 'dns', 320, 150, 'DNS', { subLabel: '15ms' }),
          node('lb', 'loadbalancer', 430, 280, 'TCP+TLS+LB', { subLabel: '45ms' }),
          node('app2', 'server', 650, 280, 'App Server', { subLabel: '16ms' }),
          node('db', 'database', 860, 280, 'Database', { subLabel: '24ms' }),
        ],
        edges: [
          edge('e1', 'browser', 'dns', { dashed: true, tone: 'default' }),
          edge('e2', 'browser', 'lb', { tone: 'active', packet: { color: 'req' } }),
          edge('e3', 'lb', 'app2', { tone: 'success' }),
          edge('e4', 'app2', 'db', { tone: 'success' }),
        ],
        customWidget: { kind: 'waterfall-trace', props: { mode: 'request' } },
        metrics: [
          { label: 'Cold Request', value: '112 ms', tone: 'good' },
          { label: 'Warm Keep-Alive', value: '~57 ms', tone: 'good' },
        ],
      }),
    ],
  },

  'latency-throughput': {
    slug: 'latency-throughput',
    steps: [
      step({
        step: 1,
        title: 'What Is Latency?',
        summary: 'Latency is the duration for a single request from start to finish.',
        paragraphs: [
          'Latency measures how long one operation takes—typically in milliseconds (ms) or microseconds (μs). A request spending 12 ms inside a server has 12 ms of server latency.',
        ],
        nodes: [
          node('c', 'client', 200, 280, 'Client'),
          node('s', 'server', 620, 280, 'API Server', { subLabel: 'Processing: 12ms', highlighted: true }),
        ],
        edges: [
          edge('e1', 'c', 's', { label: '1 Request -> 12 ms', tone: 'active', packet: { color: 'req' } }),
        ],
        metrics: [{ label: 'Latency', value: '12 ms', tone: 'good' }],
      }),
      step({
        step: 2,
        title: 'What Is Throughput?',
        summary: 'Throughput measures how many operations complete per unit of time.',
        paragraphs: [
          'Throughput is expressed in Requests Per Second (RPS), Queries Per Second (QPS), or MB/s. Increasing concurrency or adding worker cores raises throughput even if individual request latency stays 12 ms.',
        ],
        nodes: [
          node('c1', 'client', 180, 180, 'Clients A'),
          node('c2', 'client', 180, 380, 'Clients B'),
          node('s', 'server', 600, 280, '8-Core Server', { subLabel: '660 req/sec', highlighted: true }),
        ],
        edges: [
          edge('e1', 'c1', 's', { label: '330 RPS', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'c2', 's', { label: '330 RPS', tone: 'active', packet: { color: 'req' } }),
        ],
        metrics: [
          { label: 'Throughput', value: '660 RPS', tone: 'good' },
          { label: 'Latency', value: '12 ms', tone: 'good' },
        ],
      }),
      step({
        step: 3,
        title: 'Bandwidth vs Latency',
        summary: 'Bandwidth is pipe width; latency is travel time from end to end.',
        paragraphs: [
          'Think of a 10-lane highway versus speed limit: adding lanes increases bandwidth (total cars per hour) without reducing the travel time for a single car traveling cross-country.',
        ],
        nodes: [
          node('c', 'client', 180, 280, 'Sender'),
          node('net', 'cdn', 480, 280, '10 Gbps Fiber', { subLabel: 'High Bandwidth, 70ms RTT', highlighted: true }),
          node('s', 'server', 780, 280, 'Receiver'),
        ],
        edges: [
          edge('e1', 'c', 'net', { label: '10 Gbps', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'net', 's', { label: '70 ms Physics Limit', tone: 'warn' }),
        ],
        metrics: [{ label: 'Bandwidth', value: '10 Gbps', tone: 'good' }, { label: 'Min Latency', value: '70 ms', tone: 'neutral' }],
      }),
      step({
        step: 4,
        title: 'Why Averages Lie',
        summary: 'A single 2,000ms outlier hides behind a flattering mean.',
        paragraphs: [
          'If 99 requests finish in 10 ms and 1 request hits a garbage collection pause of 2,000 ms, the arithmetic mean is ~30 ms—making dashboards look healthy while your 1% worst requests time out!',
        ],
        callout: {
          type: 'warning',
          title: 'Never Alert on Average Latency',
          body: 'Means obscure tail outliers. Always track percentiles: P50, P95, P99, and P99.9.',
        },
        nodes: [
          node('s', 'server', 480, 280, 'API Server', { subLabel: 'Mean: 30ms (Misleading!)', status: 'degraded', highlighted: true }),
        ],
        edges: [],
        metrics: [
          { label: 'Mean', value: '30 ms', tone: 'warn' },
          { label: 'P99', value: '2,000 ms', tone: 'bad' },
        ],
      }),
      step({
        step: 5,
        title: 'Understanding Percentiles (P50, P95, P99)',
        summary: 'P99 means 99% of requests are faster than this threshold.',
        paragraphs: [
          'P50 (median) represents the typical user experience. P99 captures the slowest 1%—often your heaviest power users with the largest shopping carts or longest timelines.',
        ],
        nodes: [
          node('p50', 'server', 220, 270, 'P50 Median', { subLabel: '14 ms', status: 'healthy' }),
          node('p95', 'server', 500, 270, 'P95', { subLabel: '48 ms', status: 'healthy' }),
          node('p99', 'server', 780, 270, 'P99 Tail', { subLabel: '210 ms', status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'p50', 'p95', { tone: 'default' }),
          edge('e2', 'p95', 'p99', { tone: 'warn' }),
        ],
        customWidget: { kind: 'percentile-chart' },
      }),
      step({
        step: 6,
        title: 'Approaching Resource Saturation',
        summary: 'Little’s Law: L = λ × W links concurrency, arrival rate, and latency.',
        paragraphs: [
          'When arrival rate approaches worker capacity (e.g., 85%–95% utilization), incoming requests no longer execute immediately—they begin waiting in an in-memory queue.',
        ],
        nodes: [
          node('c', 'client', 150, 280, 'Heavy Traffic', { subLabel: '92% Capacity' }),
          node('q', 'queue', 460, 280, 'Request Queue', { queueDepth: 68, status: 'degraded', highlighted: true }),
          node('s', 'server', 770, 280, 'Worker Pool', { subLabel: 'CPU 92%', status: 'degraded' }),
        ],
        edges: [
          edge('e1', 'c', 'q', { tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'q', 's', { tone: 'warn', packet: { color: 'warn' } }),
        ],
        metrics: [{ label: 'Utilization', value: '92%', tone: 'warn' }, { label: 'P99', value: '390 ms', tone: 'warn' }],
      }),
      step({
        step: 7,
        title: 'The Queueing Hockey Stick',
        summary: 'Above ~80% utilization, wait time explodes non-linearly.',
        paragraphs: [
          'By queueing theory, wait time scales proportionally to ρ / (1 - ρ). Pushing a cluster from 85% to 98% utilization doesn’t slow latency by 13%—it multiplies tail latency by 10x!',
        ],
        nodes: [
          node('c', 'client', 150, 280, 'Traffic Spike'),
          node('q', 'queue', 460, 280, 'Backlogged Queue', { queueDepth: 96, status: 'overloaded', highlighted: true }),
          node('s', 'server', 770, 280, 'Saturated Server', { subLabel: 'CPU 99%', status: 'down' }),
        ],
        edges: [
          edge('e1', 'c', 'q', { label: 'Overload', tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'q', 's', { tone: 'error' }),
        ],
        customWidget: { kind: 'percentile-chart' },
        metrics: [{ label: 'P99', value: '2,400 ms', tone: 'bad' }],
      }),
      step({
        step: 8,
        title: 'Tail Latency Amplification in Fan-Out',
        summary: 'Calling 10 downstream services makes the slow 1% happen 10% of the time.',
        paragraphs: [
          'If a page load fans out to 10 microservices in parallel and waits for all of them, the probability that at least one hits its 1% P99 spike is 1 - 0.99^10 ≈ 9.6%.',
        ],
        nodes: [
          node('gw', 'gateway', 190, 280, 'API Aggregator', { highlighted: true }),
          node('s1', 'service', 580, 120, 'User Svc', { subLabel: '8ms' }),
          node('s2', 'service', 580, 280, 'Cart Svc', { subLabel: '9ms' }),
          node('s3', 'service', 580, 440, 'Recs Svc (P99!)', { subLabel: '410ms', status: 'overloaded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'gw', 's1', { tone: 'success' }),
          edge('e2', 'gw', 's2', { tone: 'success' }),
          edge('e3', 'gw', 's3', { label: 'Blocks Whole Page!', tone: 'error', packet: { color: 'err' } }),
        ],
        metrics: [{ label: 'Page Latency', value: '410 ms (max)', tone: 'bad' }],
      }),
      step({
        step: 9,
        title: 'SLI, SLO, and SLA',
        summary: 'Measure SLIs, target internal SLOs, and promise external SLAs.',
        paragraphs: [
          'An SLI (Indicator) is the metric (e.g., P99 latency). An SLO (Objective) is your engineering target (99.9% < 200ms). An SLA (Agreement) is the legal customer contract with looser headroom (99.5%).',
        ],
        nodes: [
          node('sli', 'server', 200, 280, 'SLI (Measurement)', { subLabel: 'P99 = 142ms' }),
          node('slo', 'registry', 500, 280, 'SLO (Internal Target)', { subLabel: '< 200ms @ 99.9%', highlighted: true }),
          node('sla', 'lock', 800, 280, 'SLA (Contract)', { subLabel: '< 500ms @ 99.5%' }),
        ],
        edges: [
          edge('e1', 'sli', 'slo', { label: 'Evaluates', tone: 'success' }),
          edge('e2', 'slo', 'sla', { label: 'Error Budget Buffer', tone: 'active' }),
        ],
        metrics: [{ label: 'Error Budget', value: '43.2 min/mo', tone: 'good' }],
      }),
      step({
        step: 10,
        title: 'Interactive Utilization Simulator',
        summary: 'Experiment with utilization vs P50/P95/P99 latency below.',
        paragraphs: [
          'Use the slider below to verify why production autoscalers target 60%–70% CPU utilization instead of 95%. Keeping headroom preserves low tail latency during unexpected traffic bursts.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 250, 280, 'Autoscaler', { subLabel: 'Target 65% CPU', highlighted: true }),
          node('s1', 'server', 640, 190, 'Node 1 (62%)'),
          node('s2', 'server', 640, 370, 'Node 2 (64%)'),
        ],
        edges: [
          edge('e1', 'lb', 's1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lb', 's2', { tone: 'success', packet: { color: 'res' } }),
        ],
        customWidget: { kind: 'percentile-chart' },
      }),
    ],
  },

  'napkin-math': {
    slug: 'napkin-math',
    steps: [
      step({
        step: 1,
        title: 'Why Back-of-Envelope Estimation Matters',
        summary: 'Order-of-magnitude math prevents over-engineering or under-provisioning.',
        paragraphs: [
          'Before choosing Cassandra over a single PostgreSQL node, you need rough orders of magnitude for QPS, RAM, disk, and bandwidth. You never need 4 decimal places—being within 2x–3x tells you which architecture class fits.',
        ],
        nodes: [
          node('req', 'client', 220, 280, 'Product Spec', { subLabel: '10M DAU' }),
          node('calc', 'server', 520, 280, 'Napkin Math', { subLabel: 'QPS + Storage + Net', highlighted: true }),
          node('arch', 'database', 800, 280, 'Right-Sized Arch'),
        ],
        edges: [
          edge('e1', 'req', 'calc', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'calc', 'arch', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 2,
        title: 'Powers of 2 & Seconds Per Day',
        summary: 'Memorize 1 day ≈ 10^5 seconds and KB -> MB -> GB -> TB -> PB.',
        paragraphs: [
          'There are 86,400 seconds in a day; rounding to 100,000 (10^5) makes mental division instant. 1 million requests/day ≈ 10 req/sec (exact: 11.57).',
        ],
        code: {
          language: 'text',
          title: 'Essential Engineering Constants',
          code: `1 day = 86,400 s  ≈ 10^5 s\n1M req/day        ≈ 12 QPS\n100M req/day      ≈ 1,200 QPS\n1 KB = 10^3 B | 1 MB = 10^6 B | 1 GB = 10^9 B | 1 TB = 10^12 B`,
        },
        nodes: [
          node('t', 'dns', 280, 280, '86,400 s/day', { subLabel: '≈ 100,000 (10^5)' }),
          node('b', 'storage', 680, 280, 'Byte Scale', { subLabel: '10^3 steps', highlighted: true }),
        ],
        edges: [edge('e1', 't', 'b', { label: 'Multiply', tone: 'active' })],
      }),
      step({
        step: 3,
        title: 'Latency Numbers Every Engineer Should Know',
        summary: 'RAM is ~1,000x faster than SSD and ~1,000,000x faster than cross-region RTT.',
        paragraphs: [
          'L1 cache takes ~1 ns, main RAM ~100 ns, NVMe SSD read ~100 μs, same-datacenter network hop ~0.5 ms, and cross-continent packet round-trip ~150 ms.',
        ],
        nodes: [
          node('ram', 'cache', 180, 280, 'RAM Lookup', { subLabel: '100 ns', status: 'healthy' }),
          node('ssd', 'storage', 480, 280, 'NVMe SSD', { subLabel: '100 μs (1,000x)', status: 'healthy' }),
          node('wan', 'cdn', 780, 280, 'US ↔ EU RTT', { subLabel: '150 ms (1,500,000x)', status: 'degraded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'ram', 'ssd', { tone: 'default' }),
          edge('e2', 'ssd', 'wan', { tone: 'warn' }),
        ],
      }),
      step({
        step: 4,
        title: 'Step 1: Estimate Average QPS',
        summary: 'Translate Daily Active Users (DAU) into Queries Per Second.',
        paragraphs: [
          'Suppose an app has 10 million DAU and each user performs 20 read requests per day: 10M × 20 = 200M requests/day. Dividing by 10^5 seconds gives 2,000 average QPS.',
        ],
        nodes: [
          node('dau', 'client', 200, 280, '10M DAU', { subLabel: '× 20 req/day' }),
          node('avg', 'loadbalancer', 620, 280, '2,000 Avg QPS', { subLabel: '200M / 10^5 s', highlighted: true }),
        ],
        edges: [edge('e1', 'dau', 'avg', { label: '200M / day', tone: 'active', packet: { color: 'req' } })],
        metrics: [{ label: 'Avg QPS', value: '2,000', tone: 'good' }],
      }),
      step({
        step: 5,
        title: 'Step 2: Account for Peak Traffic (2x–3x)',
        summary: 'Traffic is never flat; design compute for evening/event peaks.',
        paragraphs: [
          'Users cluster around waking hours and breaking events. Multiplying average QPS by 3x yields 6,000 Peak QPS. Always size servers and rate limits for Peak!',
        ],
        nodes: [
          node('avg', 'server', 240, 280, '2,000 Avg QPS'),
          node('peak', 'loadbalancer', 640, 280, '6,000 Peak QPS', { subLabel: '3x Peak Multiplier', status: 'degraded', highlighted: true }),
        ],
        edges: [edge('e1', 'avg', 'peak', { label: '× 3 Peak', tone: 'warn', packet: { color: 'warn' } })],
        metrics: [{ label: 'Peak QPS', value: '6,000', tone: 'warn' }],
      }),
      step({
        step: 6,
        title: 'Step 3: Size Application Servers',
        summary: 'Divide Peak QPS by per-instance capacity and add N+2 redundancy.',
        paragraphs: [
          'If one tuned API server handles ~1,500 QPS safely at 65% CPU, 6,000 / 1,500 = 4 servers minimum—plus 2 extra nodes for rolling deploys and AZ failure resilience (6 nodes total).',
        ],
        nodes: [
          node('lb', 'loadbalancer', 200, 280, '6,000 Peak QPS'),
          node('s1', 'server', 600, 170, '3 Nodes (AZ-1)', { subLabel: '1,500 QPS ea' }),
          node('s2', 'server', 600, 390, '3 Nodes (AZ-2)', { subLabel: 'Redundant' }),
        ],
        edges: [
          edge('e1', 'lb', 's1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lb', 's2', { tone: 'success', packet: { color: 'res' } }),
        ],
        metrics: [{ label: 'Cluster Size', value: '6 Servers', tone: 'good' }],
      }),
      step({
        step: 7,
        title: 'Step 4: Estimate 5-Year Storage',
        summary: 'Daily write volume × 365 × 5 determines single DB vs sharded storage.',
        paragraphs: [
          'Suppose 5M new posts/day at 2 KB each = 10 GB/day. Over 5 years (~1,825 days), that is ~18.25 TB—easily fitting on 1–2 modern NVMe DB clusters before replication, or ~55 TB with 3x replicas.',
        ],
        nodes: [
          node('w', 'server', 200, 280, '5M Writes / day', { subLabel: '2 KB / row' }),
          node('db', 'database', 640, 280, '18.2 TB (5 Yrs)', { subLabel: '55 TB w/ 3x replicas', highlighted: true }),
        ],
        edges: [edge('e1', 'w', 'db', { label: '10 GB / day', tone: 'active', packet: { color: 'req' } })],
        metrics: [{ label: '5-Yr Raw', value: '18.2 TB', tone: 'good' }],
      }),
      step({
        step: 8,
        title: 'Step 5: Bandwidth Egress Calculation',
        summary: 'Peak QPS × Response Payload × 8 bits/byte = Network Mbps/Gbps.',
        paragraphs: [
          'At 6,000 Peak QPS with an average 4 KB JSON payload, egress throughput is 24 MB/s × 8 = 192 Mbps. Media/video payloads change this dramatically—requiring a CDN!',
        ],
        nodes: [
          node('api', 'server', 220, 280, '6,000 QPS × 4 KB'),
          node('net', 'cdn', 640, 280, '192 Mbps Egress', { subLabel: '24 MB/sec', highlighted: true }),
        ],
        edges: [edge('e1', 'api', 'net', { label: '24 MB/s', tone: 'active', packet: { color: 'req' } })],
        metrics: [{ label: 'Peak Bandwidth', value: '192 Mbps', tone: 'good' }],
      }),
      step({
        step: 9,
        title: 'Step 6: Cache Sizing (80/20 Pareto Rule)',
        summary: '20% of hot items typically serve 80% of daily read traffic.',
        paragraphs: [
          'If daily read corpus is 40 GB, caching the hottest 20% requires just 8 GB of Redis RAM—comfortably fitting on a single memory-optimized cache node.',
        ],
        nodes: [
          node('read', 'server', 200, 280, '40 GB Daily Reads'),
          node('redis', 'cache', 620, 280, '8 GB Redis RAM', { subLabel: 'Hot 20% Working Set', highlighted: true }),
        ],
        edges: [edge('e1', 'read', 'redis', { label: '80% Hit Rate', tone: 'success', packet: { color: 'res' } })],
        metrics: [{ label: 'Cache RAM', value: '8 GB', tone: 'good' }],
      }),
      step({
        step: 10,
        title: 'Interactive Capacity Calculator',
        summary: 'Tweak DAU, payload, and peak multiplier to calculate architecture numbers live.',
        paragraphs: [
          'Experiment with the interactive sliders below to build intuition for how scale jumps from millions to tens of millions of daily users.',
        ],
        nodes: [
          node('c', 'client', 200, 280, 'Workloads'),
          node('lb', 'loadbalancer', 490, 280, 'Sizing Engine', { highlighted: true }),
          node('db', 'database', 780, 280, 'Target Infra'),
        ],
        edges: [
          edge('e1', 'c', 'lb', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 'db', { tone: 'success', packet: { color: 'res' } }),
        ],
        customWidget: { kind: 'capacity-calculator' },
      }),
    ],
  },
};

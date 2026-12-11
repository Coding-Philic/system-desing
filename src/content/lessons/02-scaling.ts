import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS: Record<string, LessonContent> = {
  'vertical-vs-horizontal': {
    slug: 'vertical-vs-horizontal',
    steps: [
      step({
        step: 1,
        title: 'Single Server Baseline',
        summary: 'A monolith box running app and database comfortably at early traffic.',
        paragraphs: [
          'Every product should start simple. A single 4-vCPU server running both your application code and database handles hundreds of requests per second with zero distributed coordination overhead.',
        ],
        nodes: [
          node('c', 'client', 200, 280, 'Early Users', { subLabel: '200 QPS' }),
          node('s', 'server', 600, 280, 'Single Server', { subLabel: '4 vCPU • 16 GB', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { tone: 'success', packet: { color: 'res' } })],
        metrics: [{ label: 'Complexity', value: 'Low', tone: 'good' }],
      }),
      step({
        step: 2,
        title: 'Traffic Outgrows One Box',
        summary: 'CPU hits 100%, queues fill, and requests drop.',
        paragraphs: [
          'When marketing or organic growth pushes load to 5,000 QPS, CPU saturates, garbage collection pauses lengthen, and incoming TCP connections begin timing out.',
        ],
        nodes: [
          node('c', 'client', 200, 280, 'Traffic Surge', { subLabel: '5,000 QPS' }),
          node('s', 'server', 600, 280, 'Saturated Server', { subLabel: 'CPU 100%', status: 'overloaded', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { label: '504 Timeout', tone: 'error', packet: { color: 'err' } })],
        metrics: [{ label: 'Error Rate', value: '28%', tone: 'bad' }],
      }),
      step({
        step: 3,
        title: 'Vertical Scaling (Scale Up)',
        summary: 'Upgrade hardware on the same machine: bigger CPU, RAM, and NVMe.',
        paragraphs: [
          'Vertical scaling replaces your modest box with a powerhouse (e.g., 64 vCPU, 512 GB RAM). Your code needs zero architectural changes and keeps ultra-fast local memory IPC.',
        ],
        nodes: [
          node('c', 'client', 200, 280, 'Users', { subLabel: '5,000 QPS' }),
          node('s', 'server', 620, 280, 'Mega Server', { subLabel: '64 vCPU • 512 GB', scale: 1.32, highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { tone: 'success', packet: { color: 'res' } })],
        metrics: [{ label: 'Code Changes', value: 'None', tone: 'good' }],
      }),
      step({
        step: 4,
        title: 'The Hardware Ceiling & Exponential Cost',
        summary: 'Top-end bare metal hardware gets dramatically pricier per core.',
        paragraphs: [
          'Beyond a point, doubling CPU/RAM costs 4x–8x more money—and eventually you hit physical motherboard/PCIe limits. Plus, resizing an instance typically requires reboot downtime.',
        ],
        nodes: [
          node('s', 'server', 500, 280, 'Maxed Box', { subLabel: '$12k/mo Hardware Wall', scale: 1.4, status: 'degraded', highlighted: true }),
        ],
        edges: [],
        metrics: [{ label: 'Cost Curve', value: 'Exponential', tone: 'warn' }],
      }),
      step({
        step: 5,
        title: 'Single Point of Failure (SPOF)',
        summary: 'One hardware crash or kernel panic takes 100% of users offline.',
        paragraphs: [
          'Even the most expensive single machine still fails when a power supply, disk controller, or datacenter rack goes down. High availability demands redundancy.',
        ],
        nodes: [
          node('c', 'client', 200, 280, 'Users Blocked'),
          node('s', 'server', 620, 280, 'Mega Server DOWN', { subLabel: '100% Outage', scale: 1.25, status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { label: 'Connection Refused', tone: 'error', packet: { color: 'err' } })],
        metrics: [{ label: 'Availability', value: '0%', tone: 'bad' }],
      }),
      step({
        step: 6,
        title: 'Horizontal Scaling (Scale Out)',
        summary: 'Distribute traffic across a fleet of independent commodity servers.',
        paragraphs: [
          'Horizontal scaling adds more machines rather than bigger ones. A Load Balancer spreads traffic across 4–400 small instances. Losing one server leaves 75%+ capacity online!',
        ],
        nodes: [
          node('c', 'client', 140, 280, 'Users'),
          node('lb', 'loadbalancer', 390, 280, 'Load Balancer', { highlighted: true }),
          node('s1', 'server', 680, 140, 'Node 1'),
          node('s2', 'server', 680, 280, 'Node 2'),
          node('s3', 'server', 680, 420, 'Node 3'),
        ],
        edges: [
          edge('e1', 'c', 'lb', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 's1', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'lb', 's2', { tone: 'success', packet: { color: 'res' } }),
          edge('e4', 'lb', 's3', { tone: 'success', packet: { color: 'res' } }),
        ],
        metrics: [{ label: 'Cost Curve', value: 'Linear', tone: 'good' }],
      }),
      step({
        step: 7,
        title: 'The Distributed Complexity Trade-off',
        summary: 'Scale-out introduces state sharing, RPC calls, and partial failures.',
        paragraphs: [
          'Multiple servers cannot share local RAM variables. Now you must externalize sessions, handle network retries, and coordinate database writes across nodes.',
        ],
        callout: {
          type: 'tradeoff',
          title: 'Horizontal Scaling Tax',
          body: 'You gain limitless capacity and fault tolerance, in exchange for network latency and state coordination.',
        },
        nodes: [
          node('s1', 'server', 280, 180, 'Node 1', { subLabel: 'Local RAM Isolated' }),
          node('s2', 'server', 280, 380, 'Node 2', { subLabel: 'Local RAM Isolated' }),
          node('cache', 'cache', 680, 280, 'Shared Redis / DB', { highlighted: true }),
        ],
        edges: [
          edge('e1', 's1', 'cache', { label: 'Network Hop', tone: 'active' }),
          edge('e2', 's2', 'cache', { label: 'Network Hop', tone: 'active' }),
        ],
      }),
      step({
        step: 8,
        title: 'Real-World Hybrid Architecture',
        summary: 'Scale stateless apps horizontally immediately; scale DBs vertically first, then shard.',
        paragraphs: [
          'Most high-scale architectures mix both: horizontally autoscaled stateless web tiers paired with vertically scaled primary databases + read replicas, sharding data only when write IOPS/storage demand it.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 180, 280, 'Load Balancer'),
          node('s1', 'server', 440, 180, 'Stateless Fleet (Out)'),
          node('s2', 'server', 440, 380, 'Stateless Fleet (Out)'),
          node('db', 'database', 760, 280, 'Beefy DB + Replicas', { scale: 1.2, highlighted: true }),
        ],
        edges: [
          edge('e1', 'lb', 's1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lb', 's2', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 's1', 'db', { tone: 'active' }),
          edge('e4', 's2', 'db', { tone: 'active' }),
        ],
      }),
    ],
  },

  'load-balancing': {
    slug: 'load-balancing',
    steps: [
      step({
        step: 1,
        title: 'Direct Server Bottleneck',
        summary: 'Clients pointing to one IP overload a single machine.',
        paragraphs: [
          'Even if you boot 3 backend servers, DNS pointing clients to a single server IP leaves 2 servers sitting completely idle.',
        ],
        nodes: [
          node('c', 'client', 180, 280, 'Clients'),
          node('s1', 'server', 640, 150, 'Server 1', { status: 'overloaded', subLabel: '100% Load' }),
          node('s2', 'server', 640, 290, 'Server 2', { subLabel: 'Idle 0%' }),
          node('s3', 'server', 640, 430, 'Server 3', { subLabel: 'Idle 0%' }),
        ],
        edges: [edge('e1', 'c', 's1', { label: 'All Traffic', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 2,
        title: 'Introducing the Load Balancer',
        summary: 'A reverse proxy receives all client connections and distributes them.',
        paragraphs: [
          'Clients talk only to the Load Balancer’s public IP. Internally, the LB maintains connection pools to private backend servers that are never exposed directly to the public internet.',
        ],
        nodes: [
          node('c', 'client', 140, 280, 'Clients'),
          node('lb', 'loadbalancer', 420, 280, 'Load Balancer', { highlighted: true }),
          node('s1', 'server', 740, 140, 'Server 1'),
          node('s2', 'server', 740, 280, 'Server 2'),
          node('s3', 'server', 740, 420, 'Server 3'),
        ],
        edges: [
          edge('e1', 'c', 'lb', { label: 'Public VIP', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 's1', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'lb', 's2', { tone: 'success', packet: { color: 'res' } }),
          edge('e4', 'lb', 's3', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Layer 4 vs Layer 7 Load Balancing',
        summary: 'L4 routes raw TCP packets blindly; L7 inspects HTTP paths and headers.',
        paragraphs: [
          'Layer 4 LBs (NLB/IPVS) forward TCP/UDP streams purely by IP+Port at wire speed without decrypting TLS. Layer 7 LBs (ALB/NGINX/Envoy) terminate TLS and route /api/* to API pods and /media/* to media pods.',
        ],
        nodes: [
          node('c', 'client', 130, 280, 'HTTPS Traffic'),
          node('lb', 'loadbalancer', 410, 280, 'L7 ALB / NGINX', { subLabel: 'Inspects /api vs /img', highlighted: true }),
          node('api', 'server', 740, 170, 'API Pool', { subLabel: 'Path: /api/*' }),
          node('media', 'storage', 740, 390, 'Media Pool', { subLabel: 'Path: /img/*' }),
        ],
        edges: [
          edge('e1', 'c', 'lb', { label: 'TLS Terminated', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 'api', { label: '/api/*', tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'lb', 'media', { label: '/img/*', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 4,
        title: 'Algorithm 1: Round Robin',
        summary: 'Cycle sequentially: Req 1 -> S1, Req 2 -> S2, Req 3 -> S3.',
        paragraphs: [
          'Round Robin is dead-simple and works great when all servers have identical hardware specs and requests cost roughly uniform CPU time.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 240, 280, 'Round Robin LB', { highlighted: true }),
          node('s1', 'server', 680, 140, 'S1 (Req #1, #4)'),
          node('s2', 'server', 680, 280, 'S2 (Req #2, #5)'),
          node('s3', 'server', 680, 420, 'S3 (Req #3, #6)'),
        ],
        edges: [
          edge('e1', 'lb', 's1', { label: '33%', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lb', 's2', { label: '33%', tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'lb', 's3', { label: '33%', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 5,
        title: 'Algorithm 2: Weighted Round Robin',
        summary: 'Assign higher weights to larger instances in heterogeneous fleets.',
        paragraphs: [
          'If Server 1 has 3x the CPU/RAM of Servers 2 and 3, assigning weight=3 to S1 sends 60% of requests there while preventing smaller instances from overloading.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 240, 280, 'Weighted LB', { highlighted: true }),
          node('s1', 'server', 680, 140, 'S1 (Weight: 3)', { scale: 1.15 }),
          node('s2', 'server', 680, 290, 'S2 (Weight: 1)'),
          node('s3', 'server', 680, 430, 'S3 (Weight: 1)'),
        ],
        edges: [
          edge('e1', 'lb', 's1', { label: '60%', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 's2', { label: '20%', tone: 'success' }),
          edge('e3', 'lb', 's3', { label: '20%', tone: 'success' }),
        ],
      }),
      step({
        step: 6,
        title: 'Algorithm 3: Least Connections',
        summary: 'Route new requests to whichever backend has the fewest active connections.',
        paragraphs: [
          'For variable-duration requests (heavy exports, WebSockets, AI streams), Round Robin can pile slow requests onto S1. Least Connections keeps concurrency balanced cleanly.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 240, 280, 'Least Conn LB', { highlighted: true }),
          node('s1', 'server', 680, 140, 'S1 (19 active)', { status: 'degraded' }),
          node('s2', 'server', 680, 280, 'S2 (2 active)', { status: 'healthy', highlighted: true }),
          node('s3', 'server', 680, 420, 'S3 (14 active)'),
        ],
        edges: [
          edge('e1', 'lb', 's2', { label: 'Next Req -> S2', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 7,
        title: 'Algorithm 4: IP Hash & Consistent Sticky Routing',
        summary: 'Hash client IP to deterministically map a user to the same node.',
        paragraphs: [
          'Useful when maximizing local L1 cache affinity or stateful sockets—though consistent hashing is preferred over raw modulo so node crashes don’t reshuffle every user.',
        ],
        nodes: [
          node('c', 'client', 150, 280, 'IP 203.0.113.9'),
          node('lb', 'loadbalancer', 430, 280, 'hash(IP) -> S2', { highlighted: true }),
          node('s1', 'server', 740, 160, 'Server 1'),
          node('s2', 'server', 740, 340, 'Server 2', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'c', 'lb', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 's2', { label: 'Deterministic', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Active Health Checks Detect Failure',
        summary: 'LB probes /health every few seconds; Server 2 fails to respond.',
        paragraphs: [
          'Load balancers run periodic GET /health probes (and track passive 502/timeout failures). When Server 2 fails 3 consecutive probes, it is quarantined out of rotation.',
        ],
        code: {
          language: 'nginx',
          title: 'Upstream Health Check Configuration',
          code: `upstream app_pool {\n  least_conn;\n  server 10.0.1.11:8080 max_fails=3 fail_timeout=15s;\n  server 10.0.1.12:8080 max_fails=3 fail_timeout=15s;\n}`,
        },
        nodes: [
          node('lb', 'loadbalancer', 250, 280, 'Health Checker', { highlighted: true }),
          node('s1', 'server', 680, 140, 'S1: 200 OK', { status: 'healthy' }),
          node('s2', 'server', 680, 280, 'S2: CRASHED', { status: 'down', highlighted: true }),
          node('s3', 'server', 680, 420, 'S3: 200 OK', { status: 'healthy' }),
        ],
        edges: [
          edge('e1', 'lb', 's1', { label: 'OK', tone: 'success' }),
          edge('e2', 'lb', 's2', { label: 'Timeout!', tone: 'error', packet: { color: 'err' } }),
          edge('e3', 'lb', 's3', { label: 'OK', tone: 'success' }),
        ],
      }),
      step({
        step: 9,
        title: 'Automatic Traffic Rerouting',
        summary: 'Traffic smoothly drains to healthy nodes with zero user downtime.',
        paragraphs: [
          'With S2 removed from the healthy target group, all live client traffic routes seamlessly to S1 and S3 until an autoscaler replaces S2.',
        ],
        nodes: [
          node('c', 'client', 140, 280, 'Clients'),
          node('lb', 'loadbalancer', 410, 280, 'Load Balancer'),
          node('s1', 'server', 720, 150, 'Server 1', { status: 'healthy' }),
          node('s2', 'server', 720, 290, 'Server 2 (Drained)', { status: 'down' }),
          node('s3', 'server', 720, 420, 'Server 3', { status: 'healthy' }),
        ],
        edges: [
          edge('e1', 'c', 'lb', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 's1', { tone: 'success', packet: { color: 'res' } }),
          edge('e3', 'lb', 's3', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 10,
        title: 'Eliminating Load Balancer SPOF (Active-Passive / Active-Active)',
        summary: 'Pair two LBs via Virtual IP (VRRP) or DNS/Anycast.',
        paragraphs: [
          'A single load balancer is itself a Single Point of Failure! Production setups run Active-Passive pairs sharing a floating Virtual IP—or Active-Active DNS/BGP Anycast across availability zones.',
        ],
        nodes: [
          node('c', 'client', 140, 280, 'Clients'),
          node('lb1', 'loadbalancer', 420, 180, 'LB Primary (Active)', { status: 'leader', highlighted: true }),
          node('lb2', 'loadbalancer', 420, 380, 'LB Standby (Passive)', { status: 'follower' }),
          node('s1', 'server', 760, 280, 'Backend Fleet'),
        ],
        edges: [
          edge('e1', 'c', 'lb1', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb1', 'lb2', { label: 'VRRP Heartbeat', dashed: true, bidirectional: true }),
          edge('e3', 'lb1', 's1', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 11,
        title: 'Summary & Modern Reverse Proxies',
        summary: 'L4 + L7 tiers often work together in cloud-native architectures.',
        paragraphs: [
          'Cloud stacks commonly pair an ultra-fast L4 Network Load Balancer (Anycast TCP edge) in front of L7 Envoy/NGINX proxies that perform TLS termination, auth, and path routing.',
        ],
        nodes: [
          node('c', 'client', 130, 280, 'Global Clients'),
          node('l4', 'loadbalancer', 370, 280, 'L4 Edge NLB'),
          node('l7', 'gateway', 610, 280, 'L7 Envoy Fleet', { highlighted: true }),
          node('app', 'server', 850, 280, 'App Pods'),
        ],
        edges: [
          edge('e1', 'c', 'l4', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'l4', 'l7', { tone: 'active', packet: { color: 'req' } }),
          edge('e3', 'l7', 'app', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
    ],
  },

  'stateless-services': {
    slug: 'stateless-services',
    steps: [
      step({
        step: 1,
        title: 'The Stateful In-Memory Session Trap',
        summary: 'User logs into Server 1; session lives only in Server 1 RAM.',
        paragraphs: [
          'In naive web frameworks, login creates a session dictionary inside the server’s local memory and sets a session_id cookie in the browser.',
        ],
        nodes: [
          node('c', 'browser', 150, 280, 'Alice Browser'),
          node('lb', 'loadbalancer', 410, 280, 'Load Balancer'),
          node('s1', 'server', 720, 170, 'Server 1', { subLabel: 'RAM: {alice: ok}', highlighted: true }),
          node('s2', 'server', 720, 390, 'Server 2', { subLabel: 'RAM: {}' }),
        ],
        edges: [
          edge('e1', 'c', 'lb', { label: 'POST /login', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 's1', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 2,
        title: 'Next Request Hits Server 2 -> 401 Logged Out!',
        summary: 'Round Robin sends Alice’s next API call to Server 2, which has no session.',
        paragraphs: [
          'Seconds later, Alice clicks /profile. Round Robin sends her to Server 2—which looks in its empty local memory and rejects her with 401 Unauthorized!',
        ],
        nodes: [
          node('c', 'browser', 150, 280, 'Alice Browser', { status: 'down', subLabel: '401 Logged Out!' }),
          node('lb', 'loadbalancer', 410, 280, 'Round Robin'),
          node('s1', 'server', 720, 170, 'Server 1', { subLabel: 'RAM: {alice}' }),
          node('s2', 'server', 720, 390, 'Server 2', { subLabel: 'Miss! 401', status: 'down', highlighted: true }),
        ],
        edges: [
          edge('e1', 'c', 'lb', { label: 'GET /profile', tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'lb', 's2', { label: 'Session Missing!', tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Sticky Sessions (Band-Aid Fix)',
        summary: 'LB hashes user cookie to always route Alice back to Server 1.',
        paragraphs: [
          'Load balancers offer session affinity ("sticky sessions"), pinning Alice to Server 1. It works initially—until Server 1 needs a restart or traffic shifts.',
        ],
        nodes: [
          node('c', 'browser', 150, 280, 'Alice Browser'),
          node('lb', 'loadbalancer', 410, 280, 'Sticky LB', { subLabel: 'Pin: Alice -> S1', highlighted: true }),
          node('s1', 'server', 720, 170, 'Server 1', { subLabel: 'RAM: {alice}' }),
          node('s2', 'server', 720, 390, 'Server 2'),
        ],
        edges: [
          edge('e1', 'c', 'lb', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'lb', 's1', { label: 'Pinned', tone: 'warn', packet: { color: 'warn' } }),
        ],
      }),
      step({
        step: 4,
        title: 'Why Sticky Sessions Hurt Scaling',
        summary: 'Deployments wipe active sessions and heavy users skew one node.',
        paragraphs: [
          'If Server 1 restarts during a deploy or crashes, every pinned user loses their cart/session. Worse, autoscaling new nodes helps nothing for existing pinned traffic.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 260, 280, 'Sticky LB'),
          node('s1', 'server', 640, 170, 'S1 Restarting', { status: 'down', subLabel: '10k Sessions Lost!' }),
          node('s2', 'server', 640, 390, 'S2 (Underloaded)'),
        ],
        edges: [edge('e1', 'lb', 's1', { label: 'Broken Pin!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 5,
        title: 'Externalize State to Shared Redis',
        summary: 'Move session data out of app servers into a fast shared store.',
        paragraphs: [
          'When Alice logs in on Server 1, Server 1 writes session:abc -> {user: 42} into an external Redis cluster with a TTL.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 160, 280, 'Load Balancer'),
          node('s1', 'server', 440, 170, 'Stateless S1', { highlighted: true }),
          node('s2', 'server', 440, 390, 'Stateless S2'),
          node('redis', 'cache', 780, 280, 'Shared Redis', { subLabel: 'SET sess:abc 42', highlighted: true }),
        ],
        edges: [
          edge('e1', 'lb', 's1', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 's1', 'redis', { label: 'Write Session', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Any Server Can Serve Any Request',
        summary: 'Server 2 reads session:abc from Redis in <1ms and serves Alice cleanly.',
        paragraphs: [
          'Because app servers hold zero user state in local RAM, Round Robin can route every single HTTP request to a completely different server seamlessly.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 160, 280, 'Load Balancer'),
          node('s1', 'server', 440, 170, 'Stateless S1'),
          node('s2', 'server', 440, 390, 'Stateless S2', { highlighted: true }),
          node('redis', 'cache', 780, 280, 'Shared Redis', { subLabel: 'GET sess:abc -> 42' }),
        ],
        edges: [
          edge('e1', 'lb', 's2', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 's2', 'redis', { label: 'Read <1ms', tone: 'success', bidirectional: true, packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 7,
        title: 'Zero-Downtime Autoscaling & Rolling Deploys',
        summary: 'Add or replace servers at any second without logging users out.',
        paragraphs: [
          'Shared-nothing stateless tiers make auto-scaling trivial: Kubernetes or EC2 ASGs can spin up 50 containers on spikes and terminate them when quiet.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 150, 280, 'Load Balancer'),
          node('s1', 'server', 440, 130, 'Node 1 (v2)'),
          node('s2', 'server', 440, 280, 'Node 2 (v2)'),
          node('s3', 'server', 440, 430, 'Node 3 (New)', { highlighted: true }),
          node('redis', 'cache', 780, 280, 'Shared Redis + DB'),
        ],
        edges: [
          edge('e1', 'lb', 's1', { tone: 'success' }),
          edge('e2', 'lb', 's2', { tone: 'success' }),
          edge('e3', 'lb', 's3', { tone: 'success', packet: { color: 'res' } }),
          edge('e4', 's1', 'redis', { tone: 'default' }),
          edge('e5', 's2', 'redis', { tone: 'default' }),
          edge('e6', 's3', 'redis', { tone: 'default' }),
        ],
      }),
      step({
        step: 8,
        title: 'Alternative: Signed Stateless JWT Tokens',
        summary: 'Verify cryptographic signatures locally—trading instant revocation.',
        paragraphs: [
          'With signed JSON Web Tokens (JWT), the session claims travel inside the browser token itself. Any server verifies the HMAC/EdDSA signature using CPU alone, though revoking a stolen JWT early requires a short TTL or tiny Redis denylist.',
        ],
        code: {
          language: 'typescript',
          title: 'Stateless JWT Verification',
          code: `// No Redis lookup required on normal API calls:\nconst claims = verifyJwt(req.headers.authorization, PUBLIC_KEY);\nreq.userId = claims.sub;`,
        },
        nodes: [
          node('c', 'browser', 170, 280, 'Browser', { subLabel: 'Carries Signed JWT' }),
          node('s2', 'server', 640, 280, 'Any Stateless Node', { subLabel: 'Verify Signature Locally', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's2', { label: 'Bearer JWT', tone: 'success', packet: { color: 'res' } })],
      }),
    ],
  },

  caching: {
    slug: 'caching',
    steps: [
      step({
        step: 1,
        title: 'Database Read Bottleneck',
        summary: 'Repeated identical reads saturate disk and CPU on the primary DB.',
        paragraphs: [
          'Read-heavy applications frequently fetch the exact same hot profiles, product details, or configs thousands of times per second straight from disk-backed SQL.',
        ],
        nodes: [
          node('app', 'server', 220, 280, 'App Fleet', { subLabel: '10,000 Read QPS' }),
          node('db', 'database', 680, 280, 'Primary DB', { subLabel: 'CPU 97% (Slow)', status: 'overloaded', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'db', { label: '10k SQL / sec', tone: 'error', packet: { color: 'err' } })],
        metrics: [{ label: 'DB Load', value: '97%', tone: 'bad' }],
      }),
      step({
        step: 2,
        title: 'Cache-Aside (Lazy Loading) — Cache Miss',
        summary: 'Check Redis -> Miss -> Query DB -> Populate Redis -> Return.',
        paragraphs: [
          'In Cache-Aside, the app checks Redis first. On a miss, it fetches from the DB, writes the serialized result into Redis with a TTL, and returns the payload.',
        ],
        nodes: [
          node('app', 'server', 180, 280, 'App Server', { highlighted: true }),
          node('cache', 'cache', 480, 170, 'Redis Cache', { subLabel: '1. MISS -> 3. SET' }),
          node('db', 'database', 760, 340, 'Primary DB', { subLabel: '2. Query 18ms' }),
        ],
        edges: [
          edge('e1', 'app', 'cache', { label: 'GET user:42 (Miss)', tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'app', 'db', { label: 'SELECT ...', tone: 'active', packet: { color: 'req' } }),
        ],
        metrics: [{ label: 'Latency', value: '20 ms', tone: 'warn' }],
      }),
      step({
        step: 3,
        title: 'Cache-Aside — Cache Hit!',
        summary: 'Next 99% of reads return directly from RAM in <1 ms.',
        paragraphs: [
          'Subsequent requests find user:42 hot in Redis RAM and never touch the database at all—slashing DB CPU and cutting latency by 20x.',
        ],
        nodes: [
          node('app', 'server', 180, 280, 'App Server'),
          node('cache', 'cache', 500, 180, 'Redis Cache', { subLabel: 'HIT (<1 ms)', status: 'healthy', highlighted: true }),
          node('db', 'database', 760, 360, 'Primary DB', { subLabel: 'CPU 8% (Idle)' }),
        ],
        edges: [
          edge('e1', 'app', 'cache', { label: 'HIT! 0.6 ms', tone: 'success', bidirectional: true, packet: { color: 'res' } }),
        ],
        metrics: [{ label: 'Hit Ratio', value: '95%', tone: 'good' }, { label: 'Latency', value: '0.6 ms', tone: 'good' }],
      }),
      step({
        step: 4,
        title: 'Read-Through Caching',
        summary: 'Application treats cache as the sole data source; cache loads DB misses.',
        paragraphs: [
          'In Read-Through, a smart cache provider (like DAX or a repository wrapper) handles the DB fallback internally so application code stays decoupled from miss logic.',
        ],
        nodes: [
          node('app', 'server', 170, 280, 'App Server'),
          node('cache', 'cache', 490, 280, 'Read-Through Cache', { highlighted: true }),
          node('db', 'database', 800, 280, 'Primary DB'),
        ],
        edges: [
          edge('e1', 'app', 'cache', { label: 'GET key', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'cache', 'db', { label: 'Load on Miss', tone: 'default', dashed: true }),
        ],
      }),
      step({
        step: 5,
        title: 'Write-Through Caching',
        summary: 'Every write updates Cache AND Database synchronously.',
        paragraphs: [
          'Write-Through ensures the cache never holds stale data after a write—trading higher write latency (2 synchronous hops) for strong freshness.',
        ],
        nodes: [
          node('app', 'server', 170, 280, 'App Server'),
          node('cache', 'cache', 490, 280, 'Cache Updated', { highlighted: true }),
          node('db', 'database', 800, 280, 'DB Updated', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'app', 'cache', { label: '1. Write', tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'cache', 'db', { label: '2. Sync Write', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Write-Behind (Write-Back) Caching',
        summary: 'Write to fast RAM cache, return OK immediately, flush to DB async.',
        paragraphs: [
          'Write-Behind absorbs massive write bursts (e.g., view counters or IoT telemetry) by coalescing updates in RAM and batching DB flushes—at the risk of losing buffered writes if the cache node dies.',
        ],
        callout: {
          type: 'warning',
          title: 'Durability Trade-off',
          body: 'Only use Write-Behind for data where slight loss on a sudden RAM crash is acceptable (metrics, view counts)—never financial ledgers.',
        },
        nodes: [
          node('app', 'server', 170, 280, 'App Server'),
          node('cache', 'cache', 490, 280, 'Write Buffer', { subLabel: 'Fast ACK!', highlighted: true }),
          node('db', 'database', 800, 280, 'Primary DB', { subLabel: 'Async Batch Flush' }),
        ],
        edges: [
          edge('e1', 'app', 'cache', { label: 'Write <1ms', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'cache', 'db', { label: 'Async Batch', dashed: true, tone: 'warn', packet: { color: 'warn' } }),
        ],
      }),
      step({
        step: 7,
        title: 'TTL Expiration & Freshness',
        summary: 'Attach Time-To-Live (TTL) so stale cache keys eventually expire.',
        paragraphs: [
          'Phil Karlton famously noted cache invalidation is one of the hardest problems in CS. Setting an explicit TTL (e.g., 60s) bounds worst-case staleness even if an invalidation event drops.',
        ],
        nodes: [
          node('cache', 'cache', 490, 280, 'Redis Key: feed:top', { subLabel: 'TTL: 4s -> 0s (EXPIRED)', status: 'degraded', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 8,
        title: 'Eviction Policies: LRU vs LFU',
        summary: 'When RAM fills up, evict Least Recently Used or Least Frequently Used keys.',
        paragraphs: [
          'LRU drops the item untouched for the longest time (great for recency feeds). LFU tracks access frequency (protects evergreen popular items from being pushed out by one-off scans).',
        ],
        nodes: [
          node('k1', 'cache', 220, 200, 'Hot Item (10k hits)'),
          node('k2', 'cache', 500, 200, 'Recent Item (2s ago)'),
          node('k3', 'cache', 780, 200, 'Old Cold Key', { status: 'down', subLabel: 'EVICTED!', highlighted: true }),
        ],
        edges: [edge('e1', 'k2', 'k3', { label: 'Evict Tail', tone: 'error', dashed: true })],
      }),
      step({
        step: 9,
        title: 'The Cache Stampede (Thundering Herd)',
        summary: 'Hot celebrity key expires and 5,000 misses slam the DB simultaneously.',
        paragraphs: [
          'When a high-QPS key expires at t=0, thousands of concurrent app threads see a Cache Miss at the exact same millisecond and all run the expensive SQL query together!',
        ],
        nodes: [
          node('app', 'server', 170, 280, '5,000 Threads', { status: 'overloaded' }),
          node('cache', 'cache', 470, 160, 'Expired Key!', { status: 'down' }),
          node('db', 'database', 780, 310, 'DB Crushed!', { status: 'down', subLabel: '5,000x Identical SQL', highlighted: true }),
        ],
        edges: [
          edge('e1', 'app', 'cache', { label: '5k Misses', tone: 'error', packet: { color: 'err' } }),
          edge('e2', 'app', 'db', { label: 'Thundering Herd!', tone: 'error', packet: { color: 'err' } }),
        ],
      }),
      step({
        step: 10,
        title: 'Mitigating Stampedes: Singleflight Mutex & Early Refresh',
        summary: 'Only 1 request recomputes the key while peers wait or read stale.',
        paragraphs: [
          'Use a distributed lease/singleflight lock so 1 worker queries the DB and refreshes Redis while the other 4,999 callers wait briefly (or refresh probabilistically just before TTL hits zero).',
        ],
        code: {
          language: 'typescript',
          title: 'Singleflight / Mutex Coalescing',
          code: `const val = await singleflight('hot_feed', async () => {\n  const rows = await db.query('SELECT ...');\n  await redis.set('hot_feed', rows, { EX: 60 });\n  return rows;\n});`,
        },
        nodes: [
          node('app', 'server', 170, 280, '5,000 Threads'),
          node('lock', 'lock', 460, 200, 'Singleflight Lock', { subLabel: '1 Leader Rebuilds', highlighted: true }),
          node('db', 'database', 780, 280, 'Primary DB', { subLabel: '1 Query Only!', status: 'healthy' }),
        ],
        edges: [
          edge('e1', 'app', 'lock', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lock', 'db', { label: '1x SQL', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 11,
        title: 'Multi-Layer Caching Defense',
        summary: 'Combine Browser -> CDN -> Redis -> DB Buffer Pool for maximum speed.',
        paragraphs: [
          'The fastest request is one that never leaves the client. Combining HTTP Cache-Control headers, edge CDNs, Redis, and DB buffer pools creates layered protection.',
        ],
        nodes: [
          node('b', 'browser', 130, 280, 'Browser L1'),
          node('cdn', 'cdn', 360, 280, 'Edge CDN L2'),
          node('redis', 'cache', 610, 280, 'Redis L3', { highlighted: true }),
          node('db', 'database', 860, 280, 'DB Buffer L4'),
        ],
        edges: [
          edge('e1', 'b', 'cdn', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'cdn', 'redis', { tone: 'active' }),
          edge('e3', 'redis', 'db', { dashed: true, tone: 'default' }),
        ],
      }),
    ],
  },

  'content-delivery': {
    slug: 'content-delivery',
    steps: [
      step({
        step: 1,
        title: 'Speed-of-Light Distance Problem',
        summary: 'Serving Tokyo users from a Virginia server wastes 200ms+ per round trip.',
        paragraphs: [
          'Light in fiber cables moves ~200 km/ms. Sending large images, JS bundles, or videos halfway across the globe yields sluggish loading and expensive origin egress.',
        ],
        nodes: [
          node('tokyo', 'browser', 160, 280, 'User in Tokyo', { subLabel: '220 ms RTT!' }),
          node('origin', 'storage', 800, 280, 'US-East Origin', { status: 'degraded', highlighted: true }),
        ],
        edges: [edge('e1', 'tokyo', 'origin', { label: '11,000 km Ocean Hop', tone: 'warn', packet: { color: 'warn' } })],
        metrics: [{ label: 'RTT', value: '220 ms', tone: 'bad' }],
      }),
      step({
        step: 2,
        title: 'Introducing Global CDN Edge PoPs',
        summary: 'Place caching Points of Presence (PoPs) in hundreds of metro cities.',
        paragraphs: [
          'A Content Delivery Network operates reverse-proxy servers in local cities worldwide—bringing static assets and TLS termination within 5–15 ms of end users.',
        ],
        nodes: [
          node('tokyo', 'browser', 150, 170, 'Tokyo User'),
          node('london', 'browser', 150, 390, 'London User'),
          node('popT', 'cdn', 470, 170, 'Tokyo PoP', { highlighted: true }),
          node('popL', 'cdn', 470, 390, 'London PoP', { highlighted: true }),
          node('origin', 'storage', 820, 280, 'US Origin'),
        ],
        edges: [
          edge('e1', 'tokyo', 'popT', { label: '11 ms', tone: 'success' }),
          edge('e2', 'london', 'popL', { label: '9 ms', tone: 'success' }),
        ],
      }),
      step({
        step: 3,
        title: 'Anycast DNS Routing',
        summary: 'BGP Anycast routes users automatically to the nearest healthy PoP.',
        paragraphs: [
          'Multiple PoPs share the exact same Anycast IP address. Internet BGP routers naturally send each user’s packets to the topologically closest edge location.',
        ],
        nodes: [
          node('tokyo', 'browser', 160, 280, 'Tokyo User'),
          node('popT', 'cdn', 500, 280, 'Nearest Anycast PoP', { subLabel: 'Same IP Worldwide', highlighted: true }),
        ],
        edges: [edge('e1', 'tokyo', 'popT', { label: 'BGP Shortest Path', tone: 'active', packet: { color: 'req' } })],
      }),
      step({
        step: 4,
        title: 'Pull CDN: Edge Miss Flow',
        summary: 'First visitor misses at Tokyo PoP -> PoP fetches & caches from Origin.',
        paragraphs: [
          'In a Pull CDN, you configure your origin URL once. On the very first request for /hero.webp at a PoP, the edge misses, pulls from origin, and stores it locally.',
        ],
        nodes: [
          node('tokyo', 'browser', 140, 280, 'User #1'),
          node('popT', 'cdn', 470, 280, 'Tokyo PoP', { subLabel: 'MISS -> Fetch & Cache', highlighted: true }),
          node('origin', 'storage', 820, 280, 'Origin S3'),
        ],
        edges: [
          edge('e1', 'tokyo', 'popT', { label: 'GET /hero.webp', tone: 'warn', packet: { color: 'warn' } }),
          edge('e2', 'popT', 'origin', { label: 'Pull Asset', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 5,
        title: 'Pull CDN: Edge Cache Hit!',
        summary: 'Subsequent 100,000 Tokyo users download in 11ms with zero origin hits.',
        paragraphs: [
          'Every following visitor in that region hits the Tokyo PoP RAM/NVMe edge cache directly—shielding your origin from viral traffic spikes.',
        ],
        nodes: [
          node('tokyo', 'browser', 160, 280, '100k Users'),
          node('popT', 'cdn', 500, 280, 'Tokyo PoP', { subLabel: 'HIT (99%) • 11ms', status: 'healthy', highlighted: true }),
          node('origin', 'storage', 840, 280, 'Origin (Quiet)'),
        ],
        edges: [
          edge('e1', 'tokyo', 'popT', { label: 'Edge HIT 11ms', tone: 'success', bidirectional: true, packet: { color: 'res' } }),
        ],
        metrics: [{ label: 'Origin Offload', value: '99%', tone: 'good' }],
      }),
      step({
        step: 6,
        title: 'Origin Shield Collapses Global Misses',
        summary: 'A mid-tier cache consolidates 200 edge misses into 1 origin fetch.',
        paragraphs: [
          'Without an Origin Shield, 200 global PoPs requesting a newly uploaded file simultaneously hit your origin 200 times. A regional Origin Shield collapses them into a single origin request.',
        ],
        nodes: [
          node('p1', 'cdn', 180, 160, 'Tokyo PoP'),
          node('p2', 'cdn', 180, 400, 'Berlin PoP'),
          node('shield', 'cache', 510, 280, 'Origin Shield', { subLabel: 'Coalesces Misses', highlighted: true }),
          node('origin', 'storage', 830, 280, 'Origin'),
        ],
        edges: [
          edge('e1', 'p1', 'shield', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'p2', 'shield', { tone: 'active', packet: { color: 'req' } }),
          edge('e3', 'shield', 'origin', { label: '1 Single Fetch', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 7,
        title: 'Pull vs Push CDN',
        summary: 'Pull caches lazily on demand; Push pre-warms large or rare files ahead of time.',
        paragraphs: [
          'Pull CDNs require minimal management and naturally evict unused content. Push CDNs suit massive software installers or predictable launch-day assets uploaded directly to edge nodes.',
        ],
        nodes: [
          node('pull', 'cdn', 280, 280, 'Pull CDN', { subLabel: 'Lazy On-Demand' }),
          node('push', 'storage', 700, 280, 'Push CDN', { subLabel: 'Pre-Uploaded / Rare Files', highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 8,
        title: 'Cache Invalidation & Content-Hashed URLs',
        summary: 'Immutable hashed filenames beat manual cache purging.',
        paragraphs: [
          'Never serve mutable /app.js with a 1-year TTL! Instead, embed a content hash (/app.9f4a21.js) with Cache-Control: immutable, and reserve short TTLs or Purge APIs for index.html and CMS pages.',
        ],
        code: {
          language: 'http',
          title: 'Recommended CDN Cache Headers',
          code: `# Static JS/CSS/Images (content-hashed URL):\nCache-Control: public, max-age=31536000, immutable\n\n# HTML / Dynamic API edge cache:\nCache-Control: public, s-maxage=60, stale-while-revalidate=300`,
        },
        nodes: [
          node('html', 'browser', 240, 280, 'index.html', { subLabel: 'Short TTL / SWR' }),
          node('js', 'cdn', 680, 280, 'app.9f4a.js', { subLabel: 'immutable (1 yr)', highlighted: true }),
        ],
        edges: [edge('e1', 'html', 'js', { label: 'References Hash', tone: 'success' })],
      }),
      step({
        step: 9,
        title: 'Edge Compute & Dynamic Acceleration',
        summary: 'Run lightweight auth, redirects, and A/B tests directly inside the PoP.',
        paragraphs: [
          'Modern CDNs execute edge functions/workers right next to users—handling geolocation redirects, JWT checks, and persistent TCP routing back to origin.',
        ],
        nodes: [
          node('user', 'browser', 150, 280, 'User'),
          node('edge', 'gateway', 490, 280, 'Edge Worker + Cache', { subLabel: 'Auth & Geo Routing', highlighted: true }),
          node('orig', 'server', 830, 280, 'Origin API'),
        ],
        edges: [
          edge('e1', 'user', 'edge', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'edge', 'orig', { label: 'Warm Backhaul', tone: 'active', dashed: true }),
        ],
      }),
    ],
  },
};

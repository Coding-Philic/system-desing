import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS: Record<string, LessonContent> = {
  testing: {
    slug: 'testing',
    steps: [
      step({
        step: 1,
        title: 'The Testing Pyramid vs Ice Cream Cone',
        summary: 'Fast isolated unit tests form the wide base; slow E2E tests stay lean at the top.',
        paragraphs: [
          'Teams leaning solely on browser E2E suites get 45-minute flaky CI builds. Keep thousands of millisecond unit tests at the base, focused integration tests in the middle, and critical-path E2E checks on top.',
        ],
        nodes: [
          node('u', 'server', 180, 265, 'Unit Tests (ms)', { highlighted: true }),
          node('i', 'database', 500, 265, 'Integration (secs)'),
          node('e', 'browser', 820, 265, 'Critical E2E (mins)'),
        ],
        edges: [
          edge('e1', 'u', 'i', { tone: 'success' }),
          edge('e2', 'i', 'e', { tone: 'active' }),
        ],
      }),
      step({
        step: 2,
        title: 'Real Integration Tests with Ephemeral Containers',
        summary: 'Run tests against real containerized Postgres & Redis instead of brittle SQL mocks.',
        paragraphs: [
          'Mocking SQL queries misses index bugs, constraint violations, and isolation edge cases. Testcontainers spins up clean real Postgres/Redis/Kafka Docker instances in CI for reliable verification.',
        ],
        nodes: [
          node('tst', 'worker', 210, 265, 'Test Runner'),
          node('pg', 'database', 690, 170, 'Ephemeral Postgres', { highlighted: true }),
          node('red', 'cache', 690, 360, 'Ephemeral Redis'),
        ],
        edges: [
          edge('e1', 'tst', 'pg', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'tst', 'red', { tone: 'success' }),
        ],
      }),
      step({
        step: 3,
        title: 'Consumer-Driven Contract Testing (Pact)',
        summary: 'Catch breaking microservice API schema changes before deployment.',
        paragraphs: [
          'Spinning up 30 microservices together in staging is slow and fragile. Instead, Consumer A publishes a Pact JSON contract ("I expect field price_cents: int") that Provider B verifies in its own isolated CI!',
        ],
        nodes: [
          node('con', 'service', 180, 265, 'OrderSvc (Consumer)'),
          node('brk', 'registry', 500, 265, 'Contract Broker', { highlighted: true }),
          node('pro', 'service', 820, 265, 'PricingSvc (Provider)'),
        ],
        edges: [
          edge('e1', 'con', 'brk', { label: 'Publish Pact', tone: 'active' }),
          edge('e2', 'pro', 'brk', { label: 'Verify CI', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 4,
        title: 'Load, Stress & Soak Testing (k6 / Locust)',
        summary: 'Simulate realistic peak QPS + 12-hour endurance runs before Black Friday.',
        paragraphs: [
          'Load tests validate target P99 at expected Peak QPS; Stress tests push beyond breaking point to watch graceful degradation; Soak tests run for hours to catch subtle memory or connection leaks.',
        ],
        code: {
          language: 'javascript',
          title: 'k6 Load Test Thresholds',
          code: `export const options = {\n  stages: [{ duration: '2m', target: 500 }, { duration: '5m', target: 500 }],\n  thresholds: { http_req_duration: ['p(99)<200'], http_req_failed: ['rate<0.01'] },\n};`,
        },
        nodes: [
          node('k6', 'attacker', 200, 265, 'k6 Virtual Users (500/s)'),
          node('stg', 'server', 690, 265, 'Staging Cluster (P99 < 200ms)', { highlighted: true }),
        ],
        edges: [edge('e1', 'k6', 'stg', { label: 'Synthetic Peak Load', tone: 'warn', packet: { color: 'warn' } })],
      }),
      step({
        step: 5,
        title: 'Shadow Traffic (Dark Launches)',
        summary: 'Mirror real live production requests asynchronously to v2 and diff outputs.',
        paragraphs: [
          'Load tests never fully replicate messy real-world input skew. Dark launching asynchronously duplicates 5% of production traffic to a v2 candidate—comparing latency and JSON responses with zero impact on live users.',
        ],
        nodes: [
          node('gw', 'gateway', 170, 265, 'Edge Proxy'),
          node('v1', 'server', 660, 150, 'Prod v1 (Serves User)', { status: 'healthy' }),
          node('v2', 'server', 660, 380, 'Shadow v2 (Async Diff)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'gw', 'v1', { label: '100% Live', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'gw', 'v2', { label: 'Async Mirror', dashed: true, tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 6,
        title: 'Chaos Engineering (Fault Injection)',
        summary: 'Verify resilience hypotheses by injecting latency, packet drops, and node kills.',
        paragraphs: [
          'Define a steady-state hypothesis ("Checkout stays >99.9% successful if Redis drops"), inject controlled faults inside a bounded blast radius, and fix gaps uncovered before real outages strike!',
        ],
        nodes: [
          node('ch', 'attacker', 220, 265, 'Chaos Injector (+300ms / Kill)', { status: 'degraded' }),
          node('sys', 'gateway', 690, 265, 'Circuit Breakers Hold Steady!', { status: 'healthy', highlighted: true }),
        ],
        edges: [edge('e1', 'ch', 'sys', { label: 'Simulated Fault', tone: 'warn', packet: { color: 'warn' } })],
      }),
      step({
        step: 7,
        title: 'Feature Flags (Decouple Deploy from Release)',
        summary: 'Ship code safely turned OFF; roll out 1% -> 10% -> 100% with instant kill switch.',
        paragraphs: [
          'Merging incomplete work behind feature flags eliminates painful long-lived git branches. If a new feed ranking algorithm spikes errors at 5% rollout, flip the flag OFF in 1 second without redeploying!',
        ],
        nodes: [
          node('ff', 'registry', 220, 265, 'Feature Flag (5% On)', { highlighted: true }),
          node('old', 'server', 690, 160, '95% Classic Path'),
          node('new', 'server', 690, 370, '5% New Feature (Killable)'),
        ],
        edges: [
          edge('e1', 'ff', 'old', { tone: 'success' }),
          edge('e2', 'ff', 'new', { tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 8,
        title: 'Synthetic Production Monitoring',
        summary: 'Automated canary bots probe checkout/login flows every 60 seconds.',
        paragraphs: [
          'Even at 4 AM when real user traffic dips low, synthetic monitors run real Playwright/API journeys from multiple continents so breakages get caught immediately.',
        ],
        nodes: [
          node('bot', 'browser', 200, 265, 'Global Probe (60s)'),
          node('prod', 'gateway', 690, 265, 'Prod Login + Checkout OK', { status: 'healthy', highlighted: true }),
        ],
        edges: [edge('e1', 'bot', 'prod', { label: '200 OK', tone: 'success', packet: { color: 'res' } })],
      }),
    ],
  },

  'cicd-deployments': {
    slug: 'cicd-deployments',
    steps: [
      step({
        step: 1,
        title: 'Why Manual Server Deploys Fail',
        summary: 'SSHing into boxes and running npm build causes drift and outages.',
        paragraphs: [
          'Manually patching production servers creates "snowflake environments" where staging passes yet prod breaks because of mismatched Node versions or missed build steps.',
        ],
        nodes: [
          node('dev', 'browser', 200, 265, 'Manual SSH Deploy'),
          node('srv', 'server', 690, 265, 'Drifted Prod Box (Broken!)', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'dev', 'srv', { label: 'Config Drift!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 2,
        title: 'Continuous Integration (CI) Quality Gate',
        summary: 'Every PR runs lint, typecheck, tests, security scan, and builds 1 immutable image.',
        paragraphs: [
          'Automated CI verifies code quality consistently on every commit and produces an immutable, signed container image tagged by Git SHA (e.g., api:sha-9f1a2b).',
        ],
        nodes: [
          node('git', 'client', 140, 265, 'Git Push'),
          node('ci', 'worker', 480, 265, 'Lint + Test + Build', { highlighted: true }),
          node('reg', 'storage', 820, 265, 'Image Registry (sha-9f1a)'),
        ],
        edges: [
          edge('e1', 'git', 'ci', { tone: 'active', packet: { color: 'req' } }),
          edge('e2', 'ci', 'reg', { label: 'Push Digest', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Build Once, Promote Everywhere',
        summary: 'Promote the identical tested container digest Dev -> Staging -> Production.',
        paragraphs: [
          'Never rebuild source code separately for production! Inject environment variables externally and deploy the exact container digest verified in staging.',
        ],
        nodes: [
          node('dev', 'server', 180, 265, 'Dev (sha-9f1a)'),
          node('stg', 'server', 500, 265, 'Staging (sha-9f1a)'),
          node('prd', 'server', 820, 265, 'Prod (sha-9f1a)', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'dev', 'stg', { tone: 'active' }),
          edge('e2', 'stg', 'prd', { label: 'Promote Identical Image', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 4,
        title: 'Strategy 1: Rolling Deployment',
        summary: 'Replace pods gradually (25% at a time) once new pods pass readiness checks.',
        paragraphs: [
          'Kubernetes swaps v1 pods with v2 pods incrementally, waiting for /ready probes before killing old pods—requiring minimal extra hardware, though rollback takes minutes.',
        ],
        nodes: [
          node('lb', 'loadbalancer', 170, 265, 'Load Balancer'),
          node('p1', 'server', 640, 120, 'Pod 1: v2 (Ready)', { status: 'healthy', highlighted: true }),
          node('p2', 'server', 640, 265, 'Pod 2: v2 (Ready)', { status: 'healthy' }),
          node('p3', 'server', 640, 410, 'Pod 3: v1 (Draining)', { status: 'degraded' }),
        ],
        edges: [
          edge('e1', 'lb', 'p1', { tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lb', 'p2', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 5,
        title: 'Strategy 2: Blue-Green Deployment',
        summary: 'Run full v2 Green fleet beside v1 Blue; flip router instantaneously.',
        paragraphs: [
          'Warm up and smoke-test the entire Green fleet offline. When ready, flip the load balancer 100% from Blue to Green in 1 millisecond—with instant 1-second rollback if anything spikes!',
        ],
        nodes: [
          node('lb', 'loadbalancer', 180, 265, 'Router Flip (100%)', { highlighted: true }),
          node('b', 'server', 680, 160, 'Blue v1 (Warm Rollback)'),
          node('g', 'server', 680, 370, 'Green v2 (LIVE 100%)', { status: 'healthy', highlighted: true }),
        ],
        edges: [
          edge('e1', 'lb', 'g', { label: 'Active 100%', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lb', 'b', { label: 'Standby', dashed: true }),
        ],
      }),
      step({
        step: 6,
        title: 'Strategy 3: Progressive Canary Deployment',
        summary: 'Shift 1% -> 10% -> 50% -> 100% automatically while watching error/P99 SLOs.',
        paragraphs: [
          'Canary controllers (Argo Rollouts / Flagger) send 1% of live traffic to v2. If 5xx errors stay flat and P99 looks healthy, traffic climbs smoothly; if errors spike, it auto-aborts protecting 99% of users!',
        ],
        nodes: [
          node('lb', 'loadbalancer', 180, 265, 'Weighted Canary LB', { highlighted: true }),
          node('v1', 'server', 680, 160, 'Prod v1 (95% Traffic)', { status: 'healthy' }),
          node('v2', 'server', 680, 370, 'Canary v2 (5% Traffic)', { status: 'healthy', highlighted: true }),
        ],
        edges: [
          edge('e1', 'lb', 'v1', { label: '95%', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'lb', 'v2', { label: '5% Monitored', tone: 'active', packet: { color: 'req' } }),
        ],
      }),
      step({
        step: 7,
        title: 'Zero-Downtime DB Migration Trap',
        summary: 'v1 and v2 pods run SIMULTANEOUSLY during rollout—DROP/RENAME breaks v1!',
        paragraphs: [
          'During rolling or canary deploys, older v1 pods are still executing SQL! Running ALTER TABLE users RENAME COLUMN name TO full_name immediately crashes all remaining v1 requests.',
        ],
        nodes: [
          node('v1', 'server', 200, 160, 'v1 Reads "name" (CRASH!)', { status: 'down' }),
          node('v2', 'server', 200, 370, 'v2 Reads "full_name"'),
          node('db', 'database', 700, 265, 'Column Renamed Too Early!', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'v1', 'db', { label: 'Unknown column "name"!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 8,
        title: 'Expand-and-Contract DB Migrations',
        summary: 'Add nullable column -> dual-write -> backfill -> switch reads -> drop old later.',
        paragraphs: [
          'Never break backward compatibility inside one deploy! Expand schema safely first (ADD COLUMN full_name), deploy app writing both columns, backfill historical rows, deploy reads on new column, then drop old column in a later cleanup PR.',
        ],
        code: {
          language: 'sql',
          title: 'Safe Multi-Step Expand & Contract',
          code: `-- Release 1 (Expand): ALTER TABLE users ADD COLUMN full_name TEXT;\n-- Release 2 (App Dual-Write + Backfill)\n-- Release 3 (App Reads full_name only)\n-- Release 4 (Contract): ALTER TABLE users DROP COLUMN name;`,
        },
        nodes: [
          node('v1', 'server', 200, 160, 'v1 (Still Healthy!)'),
          node('v2', 'server', 200, 370, 'v2 (Dual Writes)'),
          node('db', 'database', 700, 265, 'Both Columns Coexist Safely', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'v1', 'db', { tone: 'success' }),
          edge('e2', 'v2', 'db', { tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 9,
        title: 'GitOps & Infrastructure as Code (Terraform / ArgoCD)',
        summary: 'Declare infrastructure and cluster state in Git; controllers reconcile drift.',
        paragraphs: [
          'Store VPCs, databases, and Kubernetes manifests declaratively in Git. Controllers continuously reconcile actual cloud state back to Git—giving complete audit trails and rapid disaster recovery.',
        ],
        nodes: [
          node('git', 'registry', 200, 265, 'Git Repo (Desired State)'),
          node('arg', 'gateway', 520, 265, 'ArgoCD / Terraform', { highlighted: true }),
          node('cld', 'cdn', 830, 265, 'Cloud Cluster (Synced)'),
        ],
        edges: [
          edge('e1', 'git', 'arg', { label: 'Pull Changes', tone: 'active' }),
          edge('e2', 'arg', 'cld', { label: 'Reconcile', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
    ],
  },
};

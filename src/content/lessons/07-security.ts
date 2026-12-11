import type { LessonContent } from '@/types/scene';
import { edge, node, step } from './helpers';

export const LESSONS: Record<string, LessonContent> = {
  authentication: {
    slug: 'authentication',
    steps: [
      step({
        step: 1,
        title: 'Why Plaintext or Fast SHA-256 Passwords Fail',
        summary: 'A leaked DB lets GPUs crack unsalted fast hashes at billions per second.',
        paragraphs: [
          'Storing plaintext passwords—or even fast unsalted SHA-256 hashes—exposes users immediately on a SQL breach. Modern GPUs compute tens of billions of SHA-256 guesses per second.',
        ],
        nodes: [
          node('att', 'attacker', 200, 265, 'GPU Cluster (40B/sec)', { status: 'down' }),
          node('db', 'database', 690, 265, 'Unsalted SHA-256 Leak', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'att', 'db', { label: 'Rainbow Table Crack!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 2,
        title: 'Per-User Salt + Memory-Hard Hashing (Argon2id)',
        summary: 'Add a unique random salt and tunable memory cost per password.',
        paragraphs: [
          'A random 16-byte salt per user makes identical passwords hash completely differently, defeating rainbow tables. Memory-hard Argon2id (or bcrypt) intentionally takes ~100ms, making GPU brute-force unfeasible.',
        ],
        nodes: [
          node('pw', 'browser', 190, 265, 'Password + Random Salt'),
          node('kdf', 'lock', 500, 265, 'Argon2id (~100ms)', { highlighted: true }),
          node('db', 'database', 810, 265, 'Stored Hash + Salt'),
        ],
        edges: [
          edge('e1', 'pw', 'kdf', { tone: 'active' }),
          edge('e2', 'kdf', 'db', { label: 'Safe Digest', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 3,
        title: 'Stateful Session Cookies (Instant Revocation)',
        summary: 'Opaque random session ID stored in Redis with HttpOnly, Secure, SameSite.',
        paragraphs: [
          'On login, the server generates a 128-bit random session ID in Redis and sets an HttpOnly; Secure; SameSite=Lax cookie. JavaScript (XSS) cannot read HttpOnly cookies, and deleting the Redis key revokes access instantaneously!',
        ],
        nodes: [
          node('b', 'browser', 170, 265, 'Browser (HttpOnly Cookie)'),
          node('api', 'server', 500, 265, 'API Server'),
          node('red', 'cache', 820, 265, 'Redis Session Store', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'b', 'api', { label: 'sid=9f8a...', tone: 'success', packet: { color: 'res' } }),
          edge('e2', 'api', 'red', { label: 'Lookup <1ms', tone: 'active', bidirectional: true }),
        ],
      }),
      step({
        step: 4,
        title: 'Stateless JWTs (Header.Payload.Signature)',
        summary: 'Cryptographically signed JSON claims verified locally without DB lookup.',
        paragraphs: [
          'A JWT embeds { sub, role, exp } signed with an asymmetric private key (Ed25519/RS256). Warning: the payload is Base64URL-encoded—NOT encrypted—so anyone can read claims unless using JWE!',
        ],
        code: {
          language: 'json',
          title: 'JWT Decoded Structure',
          code: `// Header:  { "alg": "RS256", "typ": "JWT" }\n// Payload: { "sub": "user_42", "role": "admin", "exp": 1796051200 }\n// Sig:     RSASHA256(base64(header) + "." + base64(payload), PRIVATE_KEY)`,
        },
        nodes: [
          node('auth', 'lock', 190, 265, 'Auth Svc (Signs)'),
          node('svc', 'server', 700, 265, 'Any Microservice (Verifies Public Key)', { highlighted: true }),
        ],
        edges: [edge('e1', 'auth', 'svc', { label: 'Signed JWT', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 5,
        title: 'Short Access Token + Refresh Token Rotation',
        summary: 'Pair 15-minute JWTs with rotating 7-day Refresh Tokens to limit theft.',
        paragraphs: [
          'Because stateless JWTs cannot easily be revoked before expiry, keep Access JWTs ultra-short (5–15 min). Store opaque Refresh Tokens in the DB and rotate them on every use—reusing an old refresh token triggers immediate family revocation!',
        ],
        nodes: [
          node('c', 'mobile', 170, 265, 'Mobile Client'),
          node('auth', 'lock', 500, 265, 'Auth Server (Rotates Refresh)', { highlighted: true }),
          node('db', 'database', 820, 265, 'Refresh Token Store'),
        ],
        edges: [
          edge('e1', 'c', 'auth', { label: 'Rotate -> New 15m JWT', tone: 'success', bidirectional: true, packet: { color: 'res' } }),
          edge('e2', 'auth', 'db', { tone: 'active' }),
        ],
      }),
      step({
        step: 6,
        title: 'OAuth 2.0 + OpenID Connect (Authorization Code + PKCE)',
        summary: 'Sign in with Google/GitHub without ever exposing user passwords to third parties.',
        paragraphs: [
          'OAuth 2.0 delegates scoped API access; OIDC adds a standardized id_token proving identity. Using Authorization Code + PKCE protects mobile and SPA clients from code interception attacks.',
        ],
        nodes: [
          node('app', 'browser', 170, 265, 'Your App'),
          node('idp', 'lock', 690, 265, 'Identity Provider (Google/Okta)', { subLabel: 'Code + PKCE -> id_token', highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'idp', { label: 'Redirect + Code Exchange', tone: 'active', bidirectional: true, packet: { color: 'req' } })],
      }),
      step({
        step: 7,
        title: 'Multi-Factor Authentication (MFA)',
        summary: 'Combine password (know) with TOTP authenticator or hardware key (have).',
        paragraphs: [
          'Even if a credential-stuffing attack steals a user’s password from another site breach, requiring a time-based 6-digit TOTP or push challenge blocks unauthorized logins.',
        ],
        nodes: [
          node('pw', 'lock', 230, 265, 'Factor 1: Password'),
          node('mfa', 'mobile', 700, 265, 'Factor 2: TOTP / Security Key', { highlighted: true }),
        ],
        edges: [edge('e1', 'pw', 'mfa', { label: 'Both Required', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 8,
        title: 'Passkeys & WebAuthn (Phishing-Resistant)',
        summary: 'Device hardware signs domain-bound challenges using asymmetric cryptography.',
        paragraphs: [
          'Passkeys store a private key inside FaceID / TouchID / YubiKey hardware. Because the browser signs the exact origin domain (e.g., bank.com), fake phishing domains (bank-login.evil.com) mathematically fail verification!',
        ],
        nodes: [
          node('dev', 'mobile', 200, 265, 'Hardware Enclave (PrivKey)'),
          node('srv', 'lock', 690, 265, 'Origin-Bound Challenge', { subLabel: 'Zero Shared Secret / Phishing-Proof', highlighted: true }),
        ],
        edges: [edge('e1', 'dev', 'srv', { label: 'Signed Challenge', tone: 'success', bidirectional: true, packet: { color: 'res' } })],
      }),
      step({
        step: 9,
        title: 'Choosing Session Cookies vs JWTs',
        summary: 'First-party web apps love HttpOnly session cookies; microservice edges love JWTs.',
        paragraphs: [
          'Use HttpOnly Redis session cookies for browser-based first-party web apps (instant logout + small header). Use short-lived JWTs for API gateways forwarding verified user identity internally.',
        ],
        nodes: [
          node('web', 'browser', 230, 265, 'Browser -> HttpOnly Session'),
          node('gw', 'gateway', 700, 265, 'Gateway Exchanges -> Internal JWT', { highlighted: true }),
        ],
        edges: [edge('e1', 'web', 'gw', { label: 'Phantom Token Pattern', tone: 'success' })],
      }),
    ],
  },

  authorization: {
    slug: 'authorization',
    steps: [
      step({
        step: 1,
        title: 'Authentication ≠ Authorization (IDOR Bug)',
        summary: 'Proving who you are does not prove which invoice you are allowed to read!',
        paragraphs: [
          'Broken Object-Level Authorization (BOLA / IDOR) is the #1 API vulnerability: logged-in User 42 requests GET /invoices/43 and the server forgets to check WHERE owner_id = current_user_id!',
        ],
        nodes: [
          node('u', 'attacker', 190, 265, 'Logged-In User #42'),
          node('api', 'server', 680, 265, 'Returns Invoice #43 (Leak!)', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'u', 'api', { label: 'Missing Owner Check!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 2,
        title: 'Access Control Lists (ACLs)',
        summary: 'Attach explicit [user_id: permission] lists straight onto each object.',
        paragraphs: [
          'Unix file permissions and simple document sharing attach ACLs directly to objects. Great for small resources, yet updating a team change across 1 million files becomes painful.',
        ],
        nodes: [
          node('doc', 'storage', 490, 265, 'Doc #99 ACL: [alice:write, bob:read]', { highlighted: true }),
        ],
        edges: [],
      }),
      step({
        step: 3,
        title: 'Role-Based Access Control (RBAC)',
        summary: 'Map Users -> Roles (Admin, Editor, Viewer) -> Permissions cleanly.',
        paragraphs: [
          'RBAC decouples individuals from raw permission strings. Promoting Bob from Viewer to Editor happens in one place instead of touching millions of object ACLs.',
        ],
        nodes: [
          node('u', 'client', 170, 265, 'User: Bob'),
          node('r', 'lock', 490, 265, 'Role: Editor', { highlighted: true }),
          node('p', 'registry', 810, 265, 'Perm: docs:write'),
        ],
        edges: [
          edge('e1', 'u', 'r', { tone: 'active' }),
          edge('e2', 'r', 'p', { tone: 'success' }),
        ],
      }),
      step({
        step: 4,
        title: 'The Role Explosion Limit',
        summary: 'Context-dependent rules ("Refund <= $100 in EU during shift") overwhelm RBAC.',
        paragraphs: [
          'Creating roles for every region, dollar limit, and department explodes into thousands of unmaintainable combinations.',
        ],
        nodes: [
          node('r1', 'lock', 230, 170, 'EU-Support-L1-$100'),
          node('r2', 'lock', 230, 360, 'US-Support-L2-$500'),
          node('exp', 'server', 700, 265, '1,400 Fragile Roles!', { status: 'overloaded', highlighted: true }),
        ],
        edges: [
          edge('e1', 'r1', 'exp', { tone: 'warn' }),
          edge('e2', 'r2', 'exp', { tone: 'warn' }),
        ],
      }),
      step({
        step: 5,
        title: 'Attribute-Based Access Control (ABAC)',
        summary: 'Evaluate dynamic runtime rules over User, Resource, Action, and Environment.',
        paragraphs: [
          'ABAC checks rich attributes dynamically: allow if user.dept == resource.dept AND tx.amount <= user.limit AND request.country == "DE".',
        ],
        nodes: [
          node('ctx', 'client', 200, 265, 'Attrs: {dept, amount, ip}'),
          node('eng', 'lock', 690, 265, 'ABAC Rule Evaluator', { highlighted: true }),
        ],
        edges: [edge('e1', 'ctx', 'eng', { label: 'Dynamic Policy Check', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 6,
        title: 'Relationship-Based Access Control (ReBAC / Zanzibar)',
        summary: 'Model Google Drive-style nested folders, orgs, and groups as graph edges.',
        paragraphs: [
          'Inspired by Google Zanzibar (and open-source SpiceDB/OpenFGA), ReBAC stores tuples like folder:eng#viewer@team:backend#member and traverses graph reachability in milliseconds.',
        ],
        nodes: [
          node('u', 'client', 150, 265, 'Alice'),
          node('grp', 'registry', 460, 265, 'member -> team:eng'),
          node('doc', 'storage', 800, 265, 'viewer -> folder/doc', { highlighted: true }),
        ],
        edges: [
          edge('e1', 'u', 'grp', { tone: 'active' }),
          edge('e2', 'grp', 'doc', { label: 'Inherits Access', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 7,
        title: 'Decoupled Policy-as-Code (Open Policy Agent)',
        summary: 'Version Rego rules in Git and enforce consistently via local sidecars.',
        paragraphs: [
          'Rather than duplicating if/else authorization checks across Go, Python, and Node services, services query a fast local OPA policy sidecar.',
        ],
        code: {
          language: 'rego',
          title: 'Open Policy Agent (Rego) Rule',
          code: `allow if {\n  input.method == "GET"\n  input.user.id == input.invoice.owner_id\n}`,
        },
        nodes: [
          node('svc', 'service', 220, 265, 'Billing Service'),
          node('opa', 'lock', 680, 265, 'OPA Policy Engine (Rego)', { highlighted: true }),
        ],
        edges: [edge('e1', 'svc', 'opa', { label: 'allow == true?', tone: 'success', bidirectional: true })],
      }),
      step({
        step: 8,
        title: 'Zero Trust & Principle of Least Privilege',
        summary: 'Never trust internal VPC traffic implicitly; scope every service & human token.',
        paragraphs: [
          'Assume the internal network could be breached: enforce mutual authentication and minimal scoped permissions per microservice, worker, and DB role.',
        ],
        nodes: [
          node('s1', 'service', 210, 265, 'Read-Only Analytics'),
          node('db', 'lock', 690, 265, 'Scoped DB Role (SELECT Only)', { highlighted: true }),
        ],
        edges: [edge('e1', 's1', 'db', { label: 'Least Privilege Enforced', tone: 'success' })],
      }),
    ],
  },

  'encryption-secrets': {
    slug: 'encryption-secrets',
    steps: [
      step({
        step: 1,
        title: 'Cleartext Traffic & Stolen Disk Hazards',
        summary: 'Unencrypted packets and raw backups expose credentials and PII trivially.',
        paragraphs: [
          'Any Wi-Fi router, compromised switch, or leaked EBS snapshot exposes raw credit cards, tokens, and personal data unless encrypted both in transit and at rest.',
        ],
        nodes: [
          node('c', 'browser', 170, 265, 'Cleartext HTTP'),
          node('att', 'attacker', 490, 150, 'Network Sniffer!', { status: 'down', highlighted: true }),
          node('s', 'server', 800, 265, 'Origin'),
        ],
        edges: [edge('e1', 'c', 's', { label: 'Readable Password!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 2,
        title: 'Symmetric Encryption (AES-256-GCM)',
        summary: 'Fast authenticated bulk encryption using one shared secret key.',
        paragraphs: [
          'AES-GCM encrypts gigabytes per second on modern CPUs with hardware AES-NI instructions and includes tamper detection (AEAD). The catch: how do two strangers agree on the key over an untrusted network?',
        ],
        nodes: [
          node('a', 'lock', 230, 265, 'Plaintext + Shared Key'),
          node('b', 'storage', 700, 265, 'AES-GCM Ciphertext + Auth Tag', { highlighted: true }),
        ],
        edges: [edge('e1', 'a', 'b', { label: 'Fast Hardware AES', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 3,
        title: 'Asymmetric Key Exchange & Perfect Forward Secrecy',
        summary: 'ECDHE establishes ephemeral TLS session keys per connection.',
        paragraphs: [
          'In TLS 1.3, servers prove identity with an X.509 certificate while ECDHE derives a temporary symmetric AES session key unique to that connection—so stealing a server’s private cert later cannot decrypt recorded past traffic!',
        ],
        nodes: [
          node('c', 'browser', 200, 265, 'Browser (Verifies Cert)'),
          node('s', 'lock', 690, 265, 'Server (Ephemeral ECDHE)', { subLabel: 'Forward Secrecy', highlighted: true }),
        ],
        edges: [edge('e1', 'c', 's', { label: 'TLS 1.3 Session Key', tone: 'success', bidirectional: true, packet: { color: 'res' } })],
      }),
      step({
        step: 4,
        title: 'Mutual TLS (mTLS) Between Internal Services',
        summary: 'Both client pod AND server pod verify signed cluster certificates.',
        paragraphs: [
          'Standard browser TLS only authenticates the server. Inside service meshes, mTLS requires both sides to present valid short-lived SPIFFE certificates—preventing rogue pods from calling internal APIs.',
        ],
        nodes: [
          node('a', 'service', 200, 265, 'Order Pod (Client Cert)'),
          node('b', 'lock', 690, 265, 'Payment Pod (Server Cert)', { highlighted: true }),
        ],
        edges: [edge('e1', 'a', 'b', { label: 'Mutual Cert Verify (mTLS)', tone: 'success', bidirectional: true, packet: { color: 'res' } })],
      }),
      step({
        step: 5,
        title: 'Encryption at Rest: Disk vs Field-Level PII',
        summary: 'Volume encryption stops stolen drives; field encryption stops SQL dump leaks.',
        paragraphs: [
          'Cloud EBS/S3 encryption protects physical media seamlessly. For ultra-sensitive SSNs, tax IDs, or API tokens, encrypt individual columns inside the app before writing to SQL so even DBAs and backups never see plaintext!',
        ],
        nodes: [
          node('app', 'server', 180, 265, 'App Encrypts SSN Field'),
          node('db', 'database', 690, 265, 'DB Stores Ciphertext Column', { highlighted: true }),
        ],
        edges: [edge('e1', 'app', 'db', { label: 'enc_ssn=0x9a4...', tone: 'success', packet: { color: 'res' } })],
      }),
      step({
        step: 6,
        title: 'Envelope Encryption (DEK + KMS KEK)',
        summary: 'Encrypt data locally with a fast DEK; wrap only the tiny DEK in cloud KMS.',
        paragraphs: [
          'Sending gigabytes over the network to AWS KMS is slow. Instead, generate a local Data Encryption Key (DEK), encrypt the file locally, ask KMS to encrypt ONLY the 32-byte DEK using the master Key Encryption Key (KEK), and store the wrapped DEK next to the file.',
        ],
        code: {
          language: 'json',
          title: 'Envelope Encrypted Record',
          code: `{\n  "kms_key_id": "kek-prod-v3",\n  "wrapped_dek": "AQICAHh8... (encrypted 32B DEK)",\n  "ciphertext": "7f9c12ab... (AES-GCM encrypted payload)"\n}`,
        },
        nodes: [
          node('app', 'server', 170, 265, 'App + Local DEK'),
          node('kms', 'lock', 500, 150, 'Cloud KMS (Master KEK)', { highlighted: true }),
          node('s3', 'storage', 790, 340, 'Payload + Wrapped DEK'),
        ],
        edges: [
          edge('e1', 'app', 'kms', { label: 'Wrap 32B DEK', tone: 'active', bidirectional: true }),
          edge('e2', 'app', 's3', { label: 'Store Ciphertext', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
      step({
        step: 7,
        title: 'Never Commit .env Secrets to Git',
        summary: 'Leaked keys in commit history get scraped by automated bots within seconds.',
        paragraphs: [
          'Public—or leaked private—repos get scanned continuously for AWS_SECRET_KEY or Stripe tokens. Use pre-commit secret scanners (Gitleaks) and remove static secrets from source control entirely.',
        ],
        nodes: [
          node('git', 'attacker', 230, 265, '.env in Git Commit!', { status: 'down' }),
          node('bot', 'attacker', 700, 265, 'Bot Scrapes in <30s!', { status: 'down', highlighted: true }),
        ],
        edges: [edge('e1', 'git', 'bot', { label: 'Compromised!', tone: 'error', packet: { color: 'err' } })],
      }),
      step({
        step: 8,
        title: 'Centralized Secrets Management (Vault / Secrets Manager)',
        summary: 'Pods authenticate via cloud IAM identity and fetch secrets directly into RAM.',
        paragraphs: [
          'Instead of baking long-lived passwords into Docker images or CI variables, containers prove identity via IAM Role / Kubernetes ServiceAccount and retrieve secrets at boot into memory.',
        ],
        nodes: [
          node('pod', 'server', 200, 265, 'App Pod (IAM Identity)'),
          node('vlt', 'lock', 690, 265, 'HashiCorp Vault / KMS', { highlighted: true }),
        ],
        edges: [edge('e1', 'pod', 'vlt', { label: 'Fetch Secret -> RAM', tone: 'success', bidirectional: true, packet: { color: 'res' } })],
      }),
      step({
        step: 9,
        title: 'Dynamic Short-Lived Secrets & Zero-Downtime Rotation',
        summary: 'Mint unique 1-hour DB credentials per pod and rotate keys cleanly with version IDs.',
        paragraphs: [
          'Vault dynamically creates temporary Postgres users expiring in 1 hour—eliminating shared static DB passwords! For encryption keys, keep old + new key versions active during gradual background re-encryption.',
        ],
        nodes: [
          node('vlt', 'lock', 190, 265, 'Vault Dynamic Engine', { highlighted: true }),
          node('pod', 'server', 520, 160, 'Pod A: user_tmp_9a (1h TTL)'),
          node('db', 'database', 820, 265, 'Postgres Grants Lease'),
        ],
        edges: [
          edge('e1', 'vlt', 'db', { label: 'Create 1h Role', tone: 'active' }),
          edge('e2', 'pod', 'db', { label: 'Scoped Auth', tone: 'success', packet: { color: 'res' } }),
        ],
      }),
    ],
  },
};

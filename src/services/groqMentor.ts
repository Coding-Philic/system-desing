import {
  generateBillionScaleBlueprint,
  normalizeNodeKind,
  verifyAndRepairArchitecture,
} from '@/engine/agentArchitect';
import { detectSystemContext } from '@/engine/architectureAnalyzer';
import type { DiagramEdge, DiagramNode, DiagramZone } from '@/types/scene';
import type {
  AgentDesignResult,
  AnalysisResult,
  GroqModelId,
  MentorMemory,
  MentorMessage,
  TrafficProfile,
} from '@/types/studio';

export type { GroqModelId };

export const GROQ_MODEL_OPTIONS: {
  id: GroqModelId;
  label: string;
  tier: string;
}[] = [
  {
    id: 'openai/gpt-oss-120b',
    label: 'GPT-OSS 120B (Flagship Agent)',
    tier: 'Best Reasoning',
  },
  {
    id: 'qwen/qwen3.8-27b',
    label: 'Qwen 3.8 27B (Architect)',
    tier: 'Structured Design',
  },
  {
    id: 'llama-3.3-70b-versatile',
    label: 'Llama 3.3 70B Versatile',
    tier: 'Proven All-Round',
  },
  {
    id: 'openai/gpt-oss-20b',
    label: 'GPT-OSS 20B (Fast MoE)',
    tier: 'Fast Structured',
  },
  {
    id: 'llama-3.1-8b-instant',
    label: 'Llama 3.1 8B Instant',
    tier: 'Ultra Fast',
  },
];

interface GroqChatRequest {
  apiKey: string;
  model: GroqModelId;
  memory: MentorMemory;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  traffic: TrafficProfile;
  analysis: AnalysisResult;
  history: MentorMessage[];
  userMessage: string;
  mode: 'goal-capture' | 'watch-review' | 'chat';
}

interface ArchitectAgentRequest {
  apiKey: string;
  model: GroqModelId;
  prompt: string;
  existingNodes?: DiagramNode[];
  existingEdges?: DiagramEdge[];
  history?: MentorMessage[];
}

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

const COACH_SYSTEM_PROMPT = `You are a Staff Systems Architect acting as a live interactive AI Mentor inside a 3D System Design Studio.
Strict rules:
1. In Coach Mode, NEVER output or dump a finished diagram JSON for the user—guide them so they build it themselves.
2. When the user states what system they want to build in Coach Mode (e.g., "Google Maps", "Uber"), acknowledge and store the goal in memory, briefly outline 3-4 key scale bottlenecks, and invite them to place components on the 3D/2D canvas.
3. During live reviews or questions, inspect the exact nodes, edges, arrow directions, DAU, QPS, and read/write mix provided. Pinpoint missing tiers (Kafka, Redis, Load Balancer, Read Replicas, Rate Limiter, CDN) and explain WHY it could crash under high throughput.
4. Keep replies concise, concrete, and actionable.`;

const AGENT_SYSTEM_PROMPT = `You are a Principal Distributed Systems Architect Agent building COMPLETE, production-grade architectures capable of handling 1 BILLION to 3+ BILLION users and 1M–3M+ peak QPS concurrently.
NEVER return a small demo! Return ONLY a valid JSON object matching this exact schema:
{
  "systemName": "Netflix Global Streaming (2B+ Users)",
  "domainSummary": "1-2 sentence architectural thesis",
  "traffic": {
    "activeUsers": 2000000000,
    "targetQps": 2000000,
    "readWriteMix": "read-heavy" | "balanced" | "write-heavy",
    "pattern": "steady" | "spike",
    "simulating": true
  },
  "zones": [
    { "id": "z-edge", "x": 68, "y": 78, "width": 175, "height": 416, "label": "Global Edge & Clients", "tone": "neutral" },
    { "id": "z-compute", "x": 256, "y": 78, "width": 280, "height": 416, "label": "Mesh & Compute", "tone": "region" },
    { "id": "z-async", "x": 549, "y": 78, "width": 175, "height": 416, "label": "Async Spine & Cache", "tone": "neutral" },
    { "id": "z-data", "x": 737, "y": 78, "width": 200, "height": 416, "label": "Sharded Storage & DR", "tone": "success" }
  ],
  "nodes": [
    { "id": "short-id", "type": "<valid kind>", "label": "Short Name", "subLabel": "Specific tech/scale", "x": 120, "y": 165 }
  ],
  "edges": [
    { "id": "e1", "from": "nodeA", "to": "nodeB", "label": "Protocol/Purpose", "tone": "active" | "success" | "warn" | "default", "bidirectional": false }
  ],
  "capacityReport": ["Scale bullet 1", "Latency bullet 2", "Write cushioning bullet 3", "Failover bullet 4"],
  "explanation": "Concise 2-3 sentence summary explaining how this handles billions of concurrent users with zero SPOFs."
}
Rules for nodes:
- Provide 12 to 16 nodes laid out neatly left-to-right across the 4 zones (x between 115 and 865, y between 105 and 450, keep >=95px spacing between nodes).
- Valid "type" values ONLY: "client", "browser", "mobile", "dns", "cdn", "loadbalancer", "gateway", "lock", "server", "service", "worker", "registry", "cache", "stream", "queue", "database", "replica", "storage".
- Include Global Edge (clients + dns + cdn), Ingress Protection (loadbalancer + gateway + lock rate-limiter), Stateless Microservices + Service Registry, Async Spine (cache + kafka stream + worker), and Durable Sharded Storage (database + multi-region replica + storage).
- NEVER connect a client/browser/mobile directly to a database/replica.`;

async function fetchGroqWithFallback(
  key: string,
  preferredModel: GroqModelId,
  bodyBase: Record<string, unknown>,
): Promise<{ content: string; modelUsed: string } | null> {
  const candidates: GroqModelId[] =
    preferredModel === 'llama-3.3-70b-versatile'
      ? ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant']
      : [preferredModel, 'llama-3.3-70b-versatile'];

  for (const model of candidates) {
    try {
      const res = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          ...bodyBase,
          model,
        }),
      });
      if (!res.ok) {
        continue;
      }
      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = data.choices?.[0]?.message?.content?.trim();
      if (content) return { content, modelUsed: model };
    } catch {
      continue;
    }
  }
  return null;
}

export async function runArchitectAgent(
  req: ArchitectAgentRequest,
): Promise<AgentDesignResult> {
  const key = req.apiKey.trim() || import.meta.env.VITE_GROQ_API_KEY?.trim() || '';

  if (!key) {
    return generateBillionScaleBlueprint(
      req.prompt,
      `Autonomous Principal Agent (${req.model} · Offline Synthesis)`,
    );
  }

  const existingSummary =
    req.existingNodes && req.existingNodes.length > 0
      ? `\nCurrent canvas already has ${req.existingNodes.length} nodes (${req.existingNodes.map((n) => `${n.id}:${n.type}:${n.label}`).join(', ')}). Only preserve/extend if user asked to modify; otherwise design a full end-to-end billion-user architecture.`
      : '';

  const result = await fetchGroqWithFallback(key, req.model, {
    messages: [
      { role: 'system', content: AGENT_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Design a complete, production-ready, billion-user system architecture for: "${req.prompt}".${existingSummary}`,
      },
    ],
    temperature: 0.25,
    max_tokens: 2400,
    response_format: { type: 'json_object' },
  });

  if (!result) {
    return generateBillionScaleBlueprint(
      req.prompt,
      `Autonomous Architect Fallback`,
    );
  }

  try {
    const cleanedJson = result.content
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const parsed = JSON.parse(cleanedJson) as {
      systemName?: string;
      domainSummary?: string;
      traffic?: Partial<TrafficProfile>;
      zones?: DiagramZone[];
      nodes?: Partial<DiagramNode>[];
      edges?: Partial<DiagramEdge>[];
      capacityReport?: string[];
      explanation?: string;
    };

    if (!Array.isArray(parsed.nodes) || parsed.nodes.length < 6) {
      return generateBillionScaleBlueprint(req.prompt, result.modelUsed);
    }

    const detected = detectSystemContext(parsed.systemName || req.prompt);
    const nodes: DiagramNode[] = parsed.nodes.map((n, idx) => ({
      id: n.id || `node-${idx + 1}`,
      type: normalizeNodeKind(n.type),
      label: n.label || `Service ${idx + 1}`,
      subLabel: n.subLabel,
      x: typeof n.x === 'number' ? n.x : 140 + (idx % 5) * 170,
      y: typeof n.y === 'number' ? n.y : 140 + Math.floor(idx / 5) * 135,
      status: 'healthy',
    }));

    const edges: DiagramEdge[] = (parsed.edges ?? [])
      .filter((e) => e.from && e.to)
      .map((e, idx) => ({
        id: e.id || `agent-e-${idx + 1}`,
        from: e.from!,
        to: e.to!,
        label: e.label || 'Data Flow',
        tone: e.tone || 'active',
        curve: 'curved',
        bidirectional: Boolean(e.bidirectional),
        packet: {
          color: e.tone === 'success' ? 'res' : e.tone === 'warn' ? 'warn' : 'req',
          loop: true,
        },
      }));

    const traffic: TrafficProfile = {
      activeUsers: Math.max(
        1_000_000_000,
        Number(parsed.traffic?.activeUsers) || 1_500_000_000,
      ),
      targetQps: Math.max(500_000, Number(parsed.traffic?.targetQps) || 1_500_000),
      readWriteMix: parsed.traffic?.readWriteMix || 'balanced',
      pattern: parsed.traffic?.pattern || 'steady',
      simulating: true,
    };

    return verifyAndRepairArchitecture({
      systemName: parsed.systemName || detected.goalPrompt || req.prompt,
      domain: detected.domain,
      domainSummary: parsed.domainSummary || detected.domainSummary,
      zones: Array.isArray(parsed.zones) ? parsed.zones : undefined,
      nodes,
      edges,
      traffic,
      capacityReport: parsed.capacityReport,
      explanation: parsed.explanation,
      modelUsed: result.modelUsed,
    });
  } catch {
    return generateBillionScaleBlueprint(req.prompt, `${result.modelUsed} -> Verified Fallback`);
  }
}

export async function callGroqMentor(req: GroqChatRequest): Promise<string> {
  const key = req.apiKey.trim() || import.meta.env.VITE_GROQ_API_KEY?.trim() || '';

  if (!key) {
    return buildLocalMentorReply(req);
  }

  const canvasSnapshot = {
    goalInMemory: req.memory.goalPrompt || 'Not set yet',
    domain: req.memory.domain,
    traffic: {
      activeUsers: req.traffic.activeUsers,
      targetQps: req.traffic.targetQps,
      effectiveWriteQps: req.analysis.effectiveWriteQps,
      effectiveReadQps: req.analysis.effectiveReadQps,
      readWriteMix: req.traffic.readWriteMix,
      pattern: req.traffic.pattern,
    },
    nodesOnCanvas: req.nodes.map((n) => ({
      id: n.id,
      type: n.type,
      label: n.label,
      status: n.status,
    })),
    edgesOnCanvas: req.edges.map((e) => ({
      from: e.from,
      to: e.to,
      label: e.label,
      bidirectional: Boolean(e.bidirectional),
    })),
    analyzerAlerts: req.analysis.alerts.map((a) => ({
      severity: a.severity,
      title: a.title,
      diagnosis: a.diagnosis,
    })),
    readinessScore: req.analysis.score,
  };

  const messages = [
    { role: 'system', content: COACH_SYSTEM_PROMPT },
    ...req.history.slice(-6).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text,
    })),
    {
      role: 'user',
      content:
        req.mode === 'goal-capture'
          ? `Goal declaration (store in memory, do NOT build for me): "${req.userMessage}". Target scale: ${req.traffic.activeUsers.toLocaleString()} users, ${req.traffic.targetQps.toLocaleString()} QPS.`
          : `Mode: ${req.mode}\nCanvas Snapshot:\n${JSON.stringify(canvasSnapshot, null, 2)}\n\nUser message: ${req.userMessage}`,
    },
  ];

  const result = await fetchGroqWithFallback(key, req.model, {
    messages,
    temperature: 0.35,
    max_tokens: 450,
  });

  return result?.content || buildLocalMentorReply(req);
}

export function buildLocalMentorReply(req: GroqChatRequest): string {
  if (req.mode === 'goal-capture') {
    const mem = detectSystemContext(req.userMessage);
    return `Got it! Stored in memory: you're designing **${mem.goalPrompt}** (${mem.domainSummary}).\n\nI won't build the diagram for you in Coach Mode—place components on the 3D/2D canvas and connect your flows. (Or switch to **AI Agent Auto-Build** anytime if you want me to architect a full billion-user topology automatically!)`;
  }

  const topAlert = req.analysis.alerts[0];
  const lower = req.userMessage.toLowerCase();

  if (lower.includes('kafka') || lower.includes('queue') || lower.includes('stream')) {
    return `At ${req.analysis.effectiveWriteQps.toLocaleString()} write QPS, synchronous database writes will exhaust connection pools during bursts. Place a **Kafka / Event Stream** node between your App Server and Primary DB so writes buffer smoothly and drain asynchronously.`;
  }

  if (lower.includes('direction') || lower.includes('arrow') || lower.includes('flow')) {
    return `Requests should flow from **Client -> Edge CDN / Load Balancer -> App Servers -> Cache / Kafka -> Database -> Replicas**. Click any arrow on the canvas and use "Flip" or "2-Way" in the inspector if an arrow points backwards.`;
  }

  if (topAlert && (topAlert.severity === 'critical' || topAlert.severity === 'warning')) {
    return `**${topAlert.title}**\n${topAlert.diagnosis}\n\n**Next Step:** ${topAlert.instruction}`;
  }

  return `Readiness Score: **${req.analysis.score}/100** (${req.analysis.status.toUpperCase()}, est. P99 ${req.analysis.estimatedP99Ms} ms). ${topAlert ? `${topAlert.title}: ${topAlert.instruction}` : 'Try cranking up Users to Billions or switching to Spike mode to stress-test your design!'}`;
}

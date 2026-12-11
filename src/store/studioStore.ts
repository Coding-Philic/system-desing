import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { detectSystemContext } from '@/engine/architectureAnalyzer';
import type { DiagramEdge, DiagramNode, DiagramZone } from '@/types/scene';
import type {
  AgentDesignResult,
  GroqModelId,
  MentorMemory,
  MentorMessage,
  MentorMode,
  SavedStudioProject,
  TrafficProfile,
} from '@/types/studio';

interface StudioState {
  zones: DiagramZone[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  traffic: TrafficProfile;
  memory: MentorMemory;
  mentorMode: MentorMode;
  messages: MentorMessage[];
  lastAgentTrace: string[];
  lastCapacityReport: string[];
  groqApiKey: string;
  groqModel: GroqModelId;
  savedProjects: SavedStudioProject[];
  setScene: (nodes: DiagramNode[], edges: DiagramEdge[], zones?: DiagramZone[]) => void;
  setTraffic: (patch: Partial<TrafficProfile>) => void;
  setGoalMemory: (goalPrompt: string) => MentorMemory;
  setMentorMode: (mode: MentorMode) => void;
  applyAgentDesign: (design: AgentDesignResult) => void;
  addMessage: (msg: Omit<MentorMessage, 'id' | 'timestamp'>) => void;
  setGroqApiKey: (key: string) => void;
  setGroqModel: (model: GroqModelId) => void;
  saveCurrentProject: (name: string) => void;
  loadProject: (id: string) => void;
  clearCanvas: () => void;
}

const DEFAULT_TRAFFIC: TrafficProfile = {
  activeUsers: 500_000,
  targetQps: 5_000,
  readWriteMix: 'balanced',
  pattern: 'steady',
  simulating: true,
};

const DEFAULT_MEMORY: MentorMemory = {
  goalPrompt: '',
  domain: 'custom',
  capturedAt: null,
  domainSummary: 'Tell the AI what system you want to design—use Coach Mode to build yourself or Agent Builder to auto-architect for billions of users.',
};

export const useStudioStore = create<StudioState>()(
  persist(
    (set, get) => ({
      zones: [],
      nodes: [],
      edges: [],
      traffic: DEFAULT_TRAFFIC,
      memory: DEFAULT_MEMORY,
      mentorMode: 'coach',
      messages: [
        {
          id: 'welcome-mentor',
          role: 'assistant',
          text: 'Welcome to System Design Studio! Switch between **Agent Builder** (describe Netflix, Uber, WhatsApp, etc. and I will architect a complete billion-user production system on the 3D/2D canvas) or **Coach Mode** (build it yourself while I watch & catch crash risks).',
          timestamp: new Date().toISOString(),
        },
      ],
      lastAgentTrace: [],
      lastCapacityReport: [],
      groqApiKey: '',
      groqModel: 'openai/gpt-oss-120b',
      savedProjects: [],

      setScene: (nodes, edges, zones) =>
        set((s) => ({
          nodes,
          edges,
          zones: zones !== undefined ? zones : s.zones,
        })),

      setTraffic: (patch) =>
        set((s) => ({ traffic: { ...s.traffic, ...patch } })),

      setGoalMemory: (goalPrompt) => {
        const mem = detectSystemContext(goalPrompt);
        set({ memory: mem });
        return mem;
      },

      setMentorMode: (mentorMode) => set({ mentorMode }),

      applyAgentDesign: (design) =>
        set({
          zones: design.zones,
          nodes: design.nodes,
          edges: design.edges,
          traffic: design.traffic,
          memory: {
            goalPrompt: design.systemName,
            domain: design.domain,
            capturedAt: new Date().toISOString(),
            domainSummary: design.domainSummary,
          },
          lastAgentTrace: design.verificationSteps,
          lastCapacityReport: design.capacityReport,
        }),

      addMessage: (msg) =>
        set((s) => ({
          messages: [
            ...s.messages,
            {
              ...msg,
              id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: new Date().toISOString(),
            },
          ].slice(-40),
        })),

      setGroqApiKey: (groqApiKey) => set({ groqApiKey }),
      setGroqModel: (groqModel) => set({ groqModel }),

      saveCurrentProject: (name) => {
        const s = get();
        const item: SavedStudioProject = {
          id: `proj-${Date.now()}`,
          name: name.trim() || s.memory.goalPrompt || 'Untitled System',
          goalPrompt: s.memory.goalPrompt,
          zones: s.zones,
          nodes: s.nodes,
          edges: s.edges,
          traffic: s.traffic,
          updatedAt: new Date().toISOString(),
        };
        set({ savedProjects: [item, ...s.savedProjects].slice(0, 12) });
      },

      loadProject: (id) => {
        const found = get().savedProjects.find((p) => p.id === id);
        if (!found) return;
        set({
          zones: found.zones ?? [],
          nodes: found.nodes,
          edges: found.edges,
          traffic: found.traffic,
          memory: found.goalPrompt
            ? detectSystemContext(found.goalPrompt)
            : DEFAULT_MEMORY,
        });
      },

      clearCanvas: () =>
        set({
          zones: [],
          nodes: [],
          edges: [],
          lastAgentTrace: [],
          lastCapacityReport: [],
        }),
    }),
    { name: 'dts-studio-v2' },
  ),
);

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { ALL_LESSONS, MODULES, getLessonBySlug } from '@/content/registry';
import { diffScenes } from '@/engine/diffScenes';
import { computeIsoEdgeGeometry, projectIso, unprojectIso } from '@/engine/isometric';
import { computeEdgeGeometry } from '@/engine/pathGeometry';
import { tUi } from '@/i18n/languages';
import { useCanvasStore } from '@/store/canvasStore';
import { useEntitlementStore } from '@/store/entitlementStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useProgressStore } from '@/store/progressStore';
import { useStudioStore } from '@/store/studioStore';
import type { DiagramNode, LessonStepSpec } from '@/types/scene';

describe('Designed to Scale Curriculum & Engine', () => {
  it('contains exactly 9 modules and 40 lessons', () => {
    expect(MODULES).toHaveLength(9);
    expect(ALL_LESSONS).toHaveLength(40);
    const uniqueIds = getLessonBySlug('unique-ids');
    expect(uniqueIds?.title).toBe('Unique IDs at Scale');
    expect(uniqueIds?.totalSteps).toBe(12);
  });

  it('computes scene diffs and edge geometry reliably', () => {
    const step1: LessonStepSpec = {
      step: 1,
      title: 'Step 1',
      summary: 's1',
      paragraphs: ['p1'],
      nodes: [{ id: 'a', type: 'client', x: 100, y: 200, label: 'A', status: 'healthy' }],
      edges: [],
    };
    const step2: LessonStepSpec = {
      step: 2,
      title: 'Step 2',
      summary: 's2',
      paragraphs: ['p2'],
      nodes: [
        { id: 'a', type: 'client', x: 100, y: 200, label: 'A', status: 'down' },
        { id: 'b', type: 'server', x: 400, y: 200, label: 'B', status: 'healthy' },
      ],
      edges: [{ id: 'e1', from: 'a', to: 'b', curve: 'straight' }],
    };

    const diff = diffScenes(step1, step2);
    expect(diff.addedNodeIds.has('b')).toBe(true);
    expect(diff.failedNodeIds.has('a')).toBe(true);
    expect(diff.addedEdgeIds.has('e1')).toBe(true);

    const nodeMap = new Map<string, DiagramNode>(step2.nodes.map((n) => [n.id, n]));
    const geom = computeEdgeGeometry(step2.edges[0], nodeMap);
    expect(geom).not.toBeNull();
    expect(geom!.pathD).toContain('M');

    const pIso = projectIso(200, 280);
    expect(pIso.x).toBeGreaterThan(0);
    expect(pIso.y).toBeGreaterThan(0);
    const back = unprojectIso(pIso.x, pIso.y);
    expect(Math.abs(back.x - 200)).toBeLessThanOrEqual(2);
    expect(Math.abs(back.y - 280)).toBeLessThanOrEqual(2);
    const isoGeom = computeIsoEdgeGeometry(step2.edges[0], nodeMap);
    expect(isoGeom).not.toBeNull();
    expect(isoGeom!.pathD).toContain('M');
  });

  it('supports RTL Arabic UI translation and progress tracking', () => {
    expect(tUi('ar', 'stepOf', { current: 8, total: 12 })).toBe('الخطوة 8 من 12');

    const progress = useProgressStore.getState();
    progress.resetProgress();
    progress.recordStepVisit('unique-ids', 12, 12);
    expect(useProgressStore.getState().completedLessons['unique-ids']).toBe(true);
  });

  it('deep-links directly to #/unique-ids/8 and steps forward cleanly', async () => {
    useEntitlementStore.getState().setOpenAccessMode(true);
    window.location.hash = '#/unique-ids/8';

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('step-indicator')).toHaveTextContent('Step 8 of 12');
    });
    expect(
      screen.getByText('Twitter Snowflake: The 64-Bit Time-Sortable Layout'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Interactive 64-Bit Snowflake Anatomy'),
    ).toBeInTheDocument();

    // Defaults to 3D Isometric canvas and allows toggling 2D / 3D
    expect(screen.getByTestId('diagram-stage')).toHaveAttribute('data-view-mode', '3d');
    fireEvent.click(screen.getByTestId('mode-2d'));
    expect(screen.getByTestId('diagram-stage')).toHaveAttribute('data-view-mode', '2d');
    fireEvent.click(screen.getByTestId('mode-3d'));
    expect(screen.getByTestId('diagram-stage')).toHaveAttribute('data-view-mode', '3d');

    fireEvent.click(screen.getByTestId('next-step'));
    await waitFor(() => {
      expect(screen.getByTestId('step-indicator')).toHaveTextContent('Step 9 of 12');
    });

    // Toggle light/dark theme
    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    // Switch language to Arabic and verify RTL
    fireEvent.click(screen.getByTestId('language-trigger'));
    fireEvent.click(screen.getByText('العربية'));
    expect(document.documentElement.dir).toBe('rtl');
  });

  it('supports interactive node dragging, edge editing, adding nodes, connecting, and resetting canvas', async () => {
    useCanvasStore.getState().resetAllOverrides();
    useEntitlementStore.getState().setOpenAccessMode(true);
    window.location.hash = '#/unique-ids/8';

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('iso-node-dc1')).toBeInTheDocument();
    });

    const nodeDc1 = screen.getByTestId('iso-node-dc1');
    const svgEl = nodeDc1.closest('svg')!;

    // Drag node dc1
    fireEvent.pointerDown(nodeDc1, { clientX: 200, clientY: 200 });
    fireEvent.pointerMove(svgEl, { clientX: 260, clientY: 230 });
    fireEvent.pointerUp(svgEl, { clientX: 260, clientY: 230 });

    await waitFor(() => {
      expect(screen.getByTestId('reset-canvas-btn')).toBeInTheDocument();
      expect(screen.getByTestId('canvas-inspector')).toBeInTheDocument();
    });

    // Customize selected node label
    fireEvent.change(screen.getByTestId('node-label-input'), {
      target: { value: 'Custom Worker Node' },
    });
    expect(screen.getByText('Custom Worker Node')).toBeInTheDocument();

    // Add a new 3D cache node from palette
    fireEvent.click(screen.getByTestId('add-node-trigger'));
    fireEvent.click(screen.getByTestId('palette-add-cache'));
    expect(screen.getByText('Redis Cache')).toBeInTheDocument();

    // Select an edge and customize its label
    const edge1 = screen.getByTestId('diagram-edge-e1');
    fireEvent.pointerDown(edge1, { clientX: 300, clientY: 250 });
    expect(screen.getByTestId('edge-label-input')).toBeInTheDocument();
    fireEvent.change(screen.getByTestId('edge-label-input'), {
      target: { value: 'Custom gRPC' },
    });
    expect(screen.getByText('Custom gRPC')).toBeInTheDocument();

    // Connect two nodes via Connect tool
    fireEvent.click(screen.getByTestId('tool-connect'));
    fireEvent.pointerDown(screen.getByTestId('iso-node-dc2'));
    fireEvent.pointerDown(screen.getByTestId('iso-node-db'));
    expect(screen.getByText('Custom Link')).toBeInTheDocument();

    // Reset Layout restores original clean diagram
    fireEvent.click(screen.getByTestId('reset-canvas-btn'));
    expect(screen.queryByTestId('reset-canvas-btn')).not.toBeInTheDocument();
    expect(screen.queryByText('Custom Worker Node')).not.toBeInTheDocument();
  });

  it('supports freeform System Design Studio with AI goal memory, missing-Kafka crash alerts, and 2D/3D mode', async () => {
    useStudioStore.getState().clearCanvas();
    useStudioStore.getState().setGroqApiKey('');
    useStudioStore.getState().setTraffic({
      activeUsers: 500_000,
      targetQps: 5_000,
      readWriteMix: 'balanced',
      pattern: 'steady',
      simulating: true,
    });
    window.location.hash = '#/studio';

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('system-studio-page')).toBeInTheDocument();
      expect(screen.getByTestId('ai-mentor-panel')).toBeInTheDocument();
    });

    // 1. User states goal ("Google Maps") -> stored in memory WITHOUT auto-generating canvas
    fireEvent.change(screen.getByTestId('studio-goal-input'), {
      target: { value: 'Google Maps' },
    });
    fireEvent.click(screen.getByTestId('studio-goal-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('studio-stored-goal')).toHaveTextContent('Google Maps');
    });
    expect(useStudioStore.getState().nodes).toHaveLength(0);
    await waitFor(() => {
      expect(screen.getByTestId('mentor-messages')).toHaveTextContent(/stored in memory/i);
    });

    // 2. User builds Client -> Load Balancer -> App Server -> Primary DB under high write QPS
    fireEvent.click(screen.getByTestId('studio-add-client'));
    fireEvent.click(screen.getByTestId('studio-add-loadbalancer'));
    fireEvent.click(screen.getByTestId('studio-add-server'));
    fireEvent.click(screen.getByTestId('studio-add-database'));

    expect(useStudioStore.getState().nodes).toHaveLength(4);

    fireEvent.change(screen.getByTestId('studio-qps-slider'), {
      target: { value: '25000' },
    });
    fireEvent.click(screen.getByTestId('studio-mix-write-heavy'));

    await waitFor(() => {
      expect(screen.getByTestId('studio-status-badge')).toHaveTextContent('CRASH RISK');
      expect(screen.getByTestId('studio-alert-missing-kafka-stream')).toBeInTheDocument();
      expect(screen.getByTestId('studio-critical-banner')).toHaveTextContent(
        /Missing Kafka \/ Event Stream/i,
      );
    });

    // 3. User follows instruction and adds Kafka Stream -> crash alert clears
    fireEvent.click(screen.getByTestId('studio-add-stream'));
    await waitFor(() => {
      expect(screen.queryByTestId('studio-alert-missing-kafka-stream')).not.toBeInTheDocument();
    });

    // 4. Verify 2D / 3D toggling works inside System Studio
    expect(screen.getByTestId('diagram-stage')).toHaveAttribute('data-view-mode', '3d');
    fireEvent.click(screen.getByTestId('mode-2d'));
    expect(screen.getByTestId('diagram-stage')).toHaveAttribute('data-view-mode', '2d');
    fireEvent.click(screen.getByTestId('mode-3d'));
    expect(screen.getByTestId('diagram-stage')).toHaveAttribute('data-view-mode', '3d');
  });

  it('autonomously designs verified billion-user end-to-end systems (e.g. Netflix) in AI Agent mode', async () => {
    useStudioStore.getState().clearCanvas();
    useStudioStore.getState().setMentorMode('coach');
    useStudioStore.getState().setGroqApiKey('');
    window.location.hash = '#/studio';

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('mentor-mode-agent')).toBeInTheDocument();
    });

    // Open model drawer and verify flagship GPT-OSS 120B model is selected
    fireEvent.click(screen.getByTestId('groq-settings-toggle'));
    expect(screen.getByTestId('groq-model-select')).toHaveValue('openai/gpt-oss-120b');

    // Switch to Autonomous Agent Builder mode
    fireEvent.click(screen.getByTestId('mentor-mode-agent'));
    fireEvent.change(screen.getByTestId('agent-prompt-input'), {
      target: { value: 'Netflix streaming for billions of users' },
    });
    fireEvent.click(screen.getByTestId('agent-build-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('agent-verification-card')).toBeInTheDocument();
    });

    const state = useStudioStore.getState();
    expect(state.nodes.length).toBeGreaterThanOrEqual(12);
    expect(state.edges.length).toBeGreaterThanOrEqual(15);
    expect(state.zones.length).toBeGreaterThanOrEqual(4);
    expect(state.traffic.activeUsers).toBeGreaterThanOrEqual(1_000_000_000);
    expect(screen.getByTestId('studio-users-value')).toHaveTextContent('2B');
    expect(screen.getByTestId('studio-status-badge')).toHaveTextContent('HEALTHY');

    // Also test imperative chat prompt triggering autonomous agent for custom domain
    fireEvent.change(screen.getByTestId('mentor-chat-input'), {
      target: { value: 'Design a complete Stripe payment system for billions of users' },
    });
    fireEvent.click(screen.getByTestId('mentor-chat-submit'));

    await waitFor(() => {
      expect(screen.getByTestId('studio-stored-goal')).toHaveTextContent(/Stripe/i);
    });
    expect(useStudioStore.getState().nodes.length).toBeGreaterThanOrEqual(12);
    expect(screen.getByTestId('studio-status-badge')).toHaveTextContent('HEALTHY');
  });

  it('provides a speaker button for lesson voice mode powered by gTTS', async () => {
    usePreferencesStore.getState().setLocale('en');
    useEntitlementStore.getState().setOpenAccessMode(true);
    window.location.hash = '#/how-a-request-travels/1';

    const origCreateObjectUrl = URL.createObjectURL;
    const origFetch = globalThis.fetch;
    const fakeMp3Blob = new Blob([new Uint8Array([73, 68, 51])], {
      type: 'audio/mpeg',
    });

    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(fakeMp3Blob, {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      }),
    );
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    URL.createObjectURL = vi.fn(() => 'blob:mock-gtts-audio');
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined);
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);

    try {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('step-voice-btn')).toBeInTheDocument();
      });

      const voiceBtn = screen.getByTestId('step-voice-btn');
      expect(voiceBtn).toHaveTextContent('Listen');
      expect(voiceBtn).toHaveAttribute('aria-pressed', 'false');

      fireEvent.click(voiceBtn);

      await waitFor(() => {
        expect(screen.getByTestId('step-voice-btn')).toHaveTextContent('Stop');
      });
      expect(screen.getByTestId('step-voice-btn')).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(fetchSpy).toHaveBeenCalledWith(
        '/api/gtts',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('Step 1:'),
        }),
      );
      expect(playSpy).toHaveBeenCalledTimes(1);

      // Clicking Speaker again stops narration
      fireEvent.click(screen.getByTestId('step-voice-btn'));
      expect(pauseSpy).toHaveBeenCalled();
      expect(screen.getByTestId('step-voice-btn')).toHaveTextContent('Listen');
      expect(screen.getByTestId('step-voice-btn')).toHaveAttribute(
        'aria-pressed',
        'false',
      );

      // Navigating to Step 2 preserves Speaker button and narrates Step 2 when clicked
      fireEvent.click(screen.getByTestId('next-step'));
      await waitFor(() => {
        expect(screen.getByTestId('step-indicator')).toHaveTextContent(
          'Step 2 of 12',
        );
      });
      fireEvent.click(screen.getByTestId('step-voice-btn'));
      await waitFor(() => {
        expect(fetchSpy).toHaveBeenLastCalledWith(
          '/api/gtts',
          expect.objectContaining({
            method: 'POST',
            body: expect.stringContaining('Step 2:'),
          }),
        );
      });
    } finally {
      globalThis.fetch = origFetch;
      URL.createObjectURL = origCreateObjectUrl;
      vi.restoreAllMocks();
    }
  });
});

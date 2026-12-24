/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { agentBuilderViewIds } from './agent_builder_view_ids';
import type { RouteAccessConfig } from './route_config';
import {
  allRoutes,
  getAgentIdFromPath,
  getEnabledRoutes,
  getPathWithSwitchedAgent,
  getSidebarViewForRoute,
  getViewIdForPathname,
} from './route_config';

const allEnabled: RouteAccessConfig = {
  featureFlags: { experimental: true },
  capabilities: { isUIAMEnabled: true },
};
const enabledRoutesWithExperimental = getEnabledRoutes(allEnabled);

describe('route_config', () => {
  describe('getSidebarViewForRoute', () => {
    describe('agent routes', () => {
      it('returns "manage" for agent details', () => {
        expect(getSidebarViewForRoute('/agents/elastic-ai-agent')).toBe('manage');
        expect(getSidebarViewForRoute('/agents/my-custom-agent')).toBe('manage');
      });

      it('returns "conversation" for conversation routes', () => {
        expect(getSidebarViewForRoute('/agents/elastic-ai-agent/conversations/123')).toBe(
          'conversation'
        );
        expect(getSidebarViewForRoute('/agents/my-agent/conversations/abc-def')).toBe(
          'conversation'
        );
      });

      it('returns "manage" for the retired overview route', () => {
        expect(getSidebarViewForRoute('/agents/elastic-ai-agent/overview')).toBe('manage');
      });

      it('returns "manage" for the retired skills route', () => {
        expect(getSidebarViewForRoute('/agents/elastic-ai-agent/skills')).toBe('manage');
      });

      it('returns "manage" for the retired tools route', () => {
        expect(getSidebarViewForRoute('/agents/elastic-ai-agent/tools')).toBe('manage');
      });

      it('returns "manage" for the retired plugins route', () => {
        expect(getSidebarViewForRoute('/agents/elastic-ai-agent/plugins')).toBe('manage');
      });
    });

    describe('manage routes', () => {
      it('returns "manage" for manage agents routes', () => {
        expect(getSidebarViewForRoute('/agents')).toBe('manage');
        expect(getSidebarViewForRoute('/agents/new')).toBe('manage');
      });

      it('returns "manage" for manage tools routes', () => {
        expect(getSidebarViewForRoute('/tools')).toBe('manage');
        expect(getSidebarViewForRoute('/tools/new')).toBe('manage');
        expect(getSidebarViewForRoute('/tools/tool-123')).toBe('manage');
        expect(getSidebarViewForRoute('/tools/bulk_import_mcp')).toBe('manage');
        expect(getSidebarViewForRoute('/tools/mcp_clients')).toBe('manage');
      });

      it('returns "manage" for manage skills routes', () => {
        expect(getSidebarViewForRoute('/skills')).toBe('manage');
        expect(getSidebarViewForRoute('/skills/new')).toBe('manage');
        expect(getSidebarViewForRoute('/skills/skill-123')).toBe('manage');
      });

      it('returns "manage" for manage plugins routes', () => {
        expect(getSidebarViewForRoute('/plugins')).toBe('manage');
        expect(getSidebarViewForRoute('/plugins/plugin-123')).toBe('manage');
      });

      it('returns "manage" for manage connectors route', () => {
        expect(getSidebarViewForRoute('/connectors')).toBe('manage');
      });
    });

    describe('fallback behavior', () => {
      it('returns "conversation" for unknown routes', () => {
        expect(getSidebarViewForRoute('/unknown')).toBe('conversation');
        expect(getSidebarViewForRoute('/')).toBe('conversation');
        expect(getSidebarViewForRoute('/some/random/path')).toBe('conversation');
      });
    });
  });

  describe('getAgentIdFromPath', () => {
    it('extracts agent ID from agent routes', () => {
      expect(getAgentIdFromPath('/agents/elastic-ai-agent')).toBe('elastic-ai-agent');
      expect(getAgentIdFromPath('/agents/my-custom-agent')).toBe('my-custom-agent');
      expect(getAgentIdFromPath('/agents/elastic-ai-agent/skills')).toBe('elastic-ai-agent');
      expect(getAgentIdFromPath('/agents/elastic-ai-agent/conversations/123')).toBe(
        'elastic-ai-agent'
      );
    });

    it('returns undefined for non-agent routes', () => {
      expect(getAgentIdFromPath('/agents')).toBeUndefined();
      expect(getAgentIdFromPath('/agents/new')).toBeUndefined();
      expect(getAgentIdFromPath('/tools')).toBeUndefined();
      expect(getAgentIdFromPath('/')).toBeUndefined();
      expect(getAgentIdFromPath('/unknown')).toBeUndefined();
    });
  });

  describe('getPathWithSwitchedAgent', () => {
    it('opens a new chat with the selected agent', () => {
      expect(getPathWithSwitchedAgent('other-agent')).toBe('/agents/other-agent/conversations/new');
    });
  });

  describe('getViewIdForPathname', () => {
    it('leaves the retired agent tools route to the redirect', () => {
      expect(
        getViewIdForPathname('/agents/elastic-ai-agent/tools', enabledRoutesWithExperimental)
      ).toBeUndefined();
    });

    it('returns the viewId for conversation route', () => {
      expect(
        getViewIdForPathname(
          '/agents/elastic-ai-agent/conversations/conv-1',
          enabledRoutesWithExperimental
        )
      ).toBe(agentBuilderViewIds.agentConversation);
    });

    it('returns the viewId for manage tools list', () => {
      expect(getViewIdForPathname('/tools', enabledRoutesWithExperimental)).toBe(
        agentBuilderViewIds.manageTools
      );
    });

    it('returns the MCP clients viewId for /tools/mcp_clients (not the :toolId catch-all)', () => {
      expect(getViewIdForPathname('/tools/mcp_clients', enabledRoutesWithExperimental)).toBe(
        agentBuilderViewIds.manageMcpClients
      );
    });

    it('returns undefined when no enabled route matches', () => {
      expect(getViewIdForPathname('/unknown', enabledRoutesWithExperimental)).toBeUndefined();
    });
  });

  describe('MCP clients route gating', () => {
    const mcpClientsPath = '/tools/mcp_clients';
    const findMcpRoute = (routes: ReturnType<typeof getEnabledRoutes>) =>
      routes.find((r) => r.path === mcpClientsPath);

    const config = (isUIAMEnabled: boolean): RouteAccessConfig => ({
      featureFlags: { experimental: true },
      capabilities: { isUIAMEnabled },
    });

    it('includes MCP clients route when UIAM is enabled', () => {
      expect(findMcpRoute(getEnabledRoutes(config(true)))).toBeDefined();
    });

    it('excludes MCP clients route when UIAM is disabled', () => {
      expect(findMcpRoute(getEnabledRoutes(config(false)))).toBeUndefined();
    });
  });

  describe('connectors route gating', () => {
    const agentConnectorsPath = '/agents/:agentId/connectors';
    const manageConnectorsPath = '/connectors';
    const findRoute = (routes: ReturnType<typeof getEnabledRoutes>, path: string) =>
      routes.find((r) => r.path === path);

    const config = (experimental: boolean): RouteAccessConfig => ({
      featureFlags: { experimental },
      capabilities: { isUIAMEnabled: true },
    });

    it('only includes the global connectors route when experimental features are enabled', () => {
      const routes = getEnabledRoutes(config(true));
      expect(findRoute(routes, agentConnectorsPath)).toBeUndefined();
      expect(findRoute(routes, manageConnectorsPath)).toBeDefined();
    });

    it('only includes the global connectors route when experimental features are disabled', () => {
      const routes = getEnabledRoutes(config(false));
      expect(findRoute(routes, agentConnectorsPath)).toBeUndefined();
      expect(findRoute(routes, manageConnectorsPath)).toBeDefined();
    });
  });

  describe('route view ids', () => {
    it('uses a stable prefixed viewId for every route', () => {
      allRoutes.forEach((route) => {
        expect(route.viewId).toBeTruthy();
        expect(route.viewId.startsWith('agent_builder_')).toBe(true);
      });
    });

    it('uses unique viewId values across all routes', () => {
      const viewIds = allRoutes.map((route) => route.viewId);
      const uniqueViewIds = new Set(viewIds);

      expect(uniqueViewIds.size).toBe(viewIds.length);
    });
  });
});

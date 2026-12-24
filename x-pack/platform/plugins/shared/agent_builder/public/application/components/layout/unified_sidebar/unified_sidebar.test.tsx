/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import '@testing-library/jest-dom';
import React from 'react';
import { EuiProvider } from '@elastic/eui';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from '@kbn/shared-ux-router';

jest.mock('../../../hooks/use_kibana', () => ({
  useKibana: () => ({ services: {} }),
}));

jest.mock('../../../hooks/use_context_app_link', () => ({
  useContextAppLink: () => ({ href: '/app/context_engine', title: 'Context' }),
}));

jest.mock('../../../hooks/use_navigation', () => ({
  useNavigation: () => ({ navigateToAgentBuilderUrl: jest.fn() }),
}));

jest.mock('../../../hooks/agents/use_agents', () => ({
  useAgentBuilderAgents: () => ({ isFetched: true, agents: [] }),
}));

jest.mock('../../../hooks/agents/use_validate_agent_id', () => ({
  useValidateAgentId: () => () => true,
}));

jest.mock('../../../hooks/use_last_agent_id', () => ({
  useLastAgentId: () => ({ agentId: 'test-agent', isReady: true }),
  getLastAgentId: () => 'test-agent',
}));

jest.mock('../../../context/active_space_context', () => ({
  useActiveSpaceId: () => 'default',
}));

jest.mock('../../../hooks/use_conversation_list', () => ({
  useConversationList: () => ({ conversations: [], isLoading: false, refresh: jest.fn() }),
}));

jest.mock('../../../hooks/threads/use_is_threads_enabled', () => ({
  useIsThreadsEnabled: () => false,
}));

jest.mock('../../../hooks/use_route_access_config', () => ({
  useRouteAccessConfig: () => ({
    featureFlags: { experimental: false },
    capabilities: { isUIAMEnabled: false },
  }),
}));

jest.mock('./shared/sidebar_header', () => ({
  SidebarHeader: () => null,
}));

jest.mock('react-use/lib/useLocalStorage', () => ({
  __esModule: true,
  default: () => [undefined, jest.fn()],
}));

jest.mock('../../../context/streaming/streaming_context', () => ({
  useStreamingContext: () => ({
    activeStreams: new Set(),
    byConversationId: {},
  }),
}));

jest.mock('../../../hooks/use_conversation_list_mutations', () => ({
  useConversationListMutations: () => ({
    deleteConversation: jest.fn(),
    renameConversation: jest.fn(),
    markAsRead: jest.fn(),
    markAsUnread: jest.fn(),
    markAsPinned: jest.fn(),
    markAsUnpinned: jest.fn(),
  }),
}));

import { UnifiedSidebar } from './unified_sidebar';

const renderSidebar = (path: string) =>
  render(
    <EuiProvider>
      <MemoryRouter initialEntries={[path]}>
        <UnifiedSidebar isCondensed={false} onToggleCondensed={jest.fn()} />
      </MemoryRouter>
    </EuiProvider>
  );

describe('UnifiedSidebar', () => {
  describe('conversation sidebar', () => {
    it('links to Agents and Context from a new chat', () => {
      renderSidebar('/agents/my-agent/conversations/new');
      expect(screen.getByRole('link', { name: 'Agents' })).toHaveAttribute('href', '/agents');
      expect(screen.getByRole('link', { name: 'Context' })).toHaveAttribute(
        'href',
        '/app/context_engine'
      );
    });

    it('renders for conversation route', () => {
      renderSidebar('/agents/my-agent/conversations/abc-123');
      expect(screen.getByTestId('agentBuilderSidebar-conversation')).toBeInTheDocument();
      expect(screen.queryByTestId('agentBuilderSidebar-manage')).not.toBeInTheDocument();
    });
  });

  describe('manage sidebar', () => {
    it.each([
      '/agents/my-agent',
      '/agents/my-agent/overview',
      '/agents/my-agent/skills',
      '/agents/my-agent/plugins',
    ])('selects the manage view for %s', (path) => {
      renderSidebar(path);
      expect(screen.getByTestId('agentBuilderSidebar-manage')).toBeInTheDocument();
      expect(screen.queryByTestId('agentBuilderSidebar-conversation')).not.toBeInTheDocument();
    });

    it('renders for manage agents route', () => {
      renderSidebar('/agents');
      expect(screen.getByTestId('agentBuilderSidebar-manage')).toBeInTheDocument();
      expect(screen.queryByTestId('agentBuilderSidebar-conversation')).not.toBeInTheDocument();
    });

    it('renders for manage tools route', () => {
      renderSidebar('/tools');
      expect(screen.getByTestId('agentBuilderSidebar-manage')).toBeInTheDocument();
      expect(screen.queryByTestId('agentBuilderSidebar-conversation')).not.toBeInTheDocument();
    });

    it('renders for manage skills route', () => {
      renderSidebar('/skills');
      expect(screen.getByTestId('agentBuilderSidebar-manage')).toBeInTheDocument();
      expect(screen.queryByTestId('agentBuilderSidebar-conversation')).not.toBeInTheDocument();
    });

    it('renders for manage plugins route', () => {
      renderSidebar('/plugins');
      expect(screen.getByTestId('agentBuilderSidebar-manage')).toBeInTheDocument();
      expect(screen.queryByTestId('agentBuilderSidebar-conversation')).not.toBeInTheDocument();
    });

    it('renders for manage connectors route', () => {
      renderSidebar('/connectors');
      expect(screen.getByTestId('agentBuilderSidebar-manage')).toBeInTheDocument();
      expect(screen.queryByTestId('agentBuilderSidebar-conversation')).not.toBeInTheDocument();
    });
  });
});

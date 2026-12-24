/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import '@testing-library/jest-dom';
import React from 'react';
import { EuiProvider } from '@elastic/eui';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from '@kbn/shared-ux-router';

const mockClosePanel = jest.fn();
const mockDock = jest.fn();
const mockCanDock = jest.fn();
const mockNavigateToUrl = jest.fn();

jest.mock('../../../hooks/use_kibana', () => ({
  useKibana: () => ({
    services: {
      analytics: { reportEvent: jest.fn() },
      application: {
        secondary: { close: mockClosePanel, dock: mockDock, canDock: mockCanDock },
        navigateToUrl: mockNavigateToUrl,
      },
    },
  }),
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

jest.mock('./shared/agent_selector', () => ({
  AgentSelector: () => null,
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

const renderButton = (path: string) =>
  render(
    <EuiProvider>
      <MemoryRouter initialEntries={[path]}>
        <UnifiedSidebar />
      </MemoryRouter>
    </EuiProvider>
  );

const getButton = () => screen.getByRole('button', { name: 'Conversations' });

const renderSidebar = (path: string) => {
  renderButton(path);
  fireEvent.click(getButton());
};

describe('UnifiedSidebar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCanDock.mockReturnValue(false);
  });

  it.each(['', '?sidebarCollapsed=true'])(
    'opens on demand and closes from the header (%s)',
    async (search) => {
      renderButton(`/agents/my-agent/conversations/new${search}`);
      const button = getButton();
      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByTestId('agentBuilderSidebar-conversation')).not.toBeInTheDocument();
      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');
      fireEvent.click(screen.getByRole('button', { name: 'Close conversations' }));
      await waitFor(() =>
        expect(screen.queryByRole('dialog', { name: 'Conversations' })).not.toBeInTheDocument()
      );
      expect(button).toHaveAttribute('aria-expanded', 'false');
    }
  );

  it('toggles with the keyboard and closes on chat navigation', async () => {
    renderButton('/agents/my-agent/conversations/abc-123');
    const button = getButton();
    fireEvent.keyDown(window, { key: '.', ctrlKey: true, metaKey: true });
    expect(button).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByTestId('agentBuilderSidebarConversation-new'));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Conversations' })).not.toBeInTheDocument()
    );
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(mockClosePanel).not.toHaveBeenCalled();
    expect(mockNavigateToUrl).not.toHaveBeenCalled();
  });

  describe('conversation sidebar', () => {
    it('links to Agents and Context from a new chat', () => {
      renderSidebar('/agents/my-agent/conversations/new');
      expect(screen.getByRole('link', { name: 'Agents' })).toHaveAttribute('href', '/agents');
      expect(screen.getByRole('link', { name: 'Context' })).toHaveAttribute(
        'href',
        '/app/context_engine'
      );
    });

    it.each(['Agents', 'Context'])('docks the full chat alongside %s', (name) => {
      mockCanDock.mockReturnValue(true);
      renderSidebar('/agents/my-agent/conversations/abc-123');
      const link = screen.getByRole<HTMLAnchorElement>('link', { name });
      fireEvent.click(link, { metaKey: true });
      expect(mockDock).not.toHaveBeenCalled();
      fireEvent.click(link);
      expect(mockDock).toHaveBeenCalledWith({ primaryUrl: link.href });
      expect(mockNavigateToUrl).not.toHaveBeenCalled();
      expect(mockClosePanel).not.toHaveBeenCalled();
    });

    it.each(['Agents', 'Context'])(
      'opens %s in the primary view and closes only the popover',
      async (name) => {
        renderSidebar('/agents/my-agent/conversations/new');
        const link = screen.getByRole<HTMLAnchorElement>('link', { name });
        fireEvent.click(link, { metaKey: true });
        expect(mockClosePanel).not.toHaveBeenCalled();
        expect(mockNavigateToUrl).not.toHaveBeenCalled();

        fireEvent.click(link);
        expect(mockDock).not.toHaveBeenCalled();
        expect(mockClosePanel).not.toHaveBeenCalled();
        expect(mockNavigateToUrl).toHaveBeenCalledWith(link.href);
        await waitFor(() =>
          expect(screen.queryByRole('dialog', { name: 'Conversations' })).not.toBeInTheDocument()
        );
      }
    );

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

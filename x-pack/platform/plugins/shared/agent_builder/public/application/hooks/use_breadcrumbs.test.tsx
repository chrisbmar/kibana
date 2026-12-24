/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { renderHook } from '@testing-library/react';
import { useBreadcrumb } from './use_breadcrumbs';

const mockSetBreadcrumbs = jest.fn();
const mockGetUrlForApp = jest.fn((appId: string, { path }: { path?: string } = {}) => {
  return `/app/${appId === 'agent_builder' ? 'arc' : appId}${path ?? ''}`;
});

jest.mock('./use_kibana', () => ({
  useKibana: () => ({
    services: {
      chrome: {
        setBreadcrumbs: mockSetBreadcrumbs,
      },
      application: {
        getUrlForApp: mockGetUrlForApp,
      },
    },
  }),
}));

describe('useBreadcrumb', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('emits a single root breadcrumb for the root page', () => {
    renderHook(() =>
      useBreadcrumb([
        {
          text: 'Conversations',
          path: '/',
        },
      ])
    );

    expect(mockSetBreadcrumbs).toHaveBeenCalledWith(
      [
        {
          text: 'Conversations',
          href: '/app/arc/',
        },
      ],
      {
        project: {
          value: [
            {
              text: 'Conversations',
              href: '/app/arc/',
            },
          ],
          absolute: true,
        },
      }
    );
  });

  it('prepends the Arc breadcrumb for nested pages', () => {
    renderHook(() =>
      useBreadcrumb([
        {
          text: 'Agents',
          path: '/agents',
        },
      ])
    );

    expect(mockSetBreadcrumbs).toHaveBeenCalledWith(
      [
        {
          text: 'Arc',
          href: '/app/arc',
        },
        {
          text: 'Agents',
          href: '/app/arc/agents',
        },
      ],
      {
        project: {
          value: [
            {
              text: 'Arc',
              href: '/app/arc',
            },
            {
              text: 'Agents',
              href: '/app/arc/agents',
            },
          ],
          absolute: true,
        },
      }
    );
  });

  it('keeps nested breadcrumb trails for deeper pages', () => {
    renderHook(() =>
      useBreadcrumb([
        {
          text: 'Agents',
          path: '/agents',
        },
        {
          text: 'agent-123',
        },
      ])
    );

    expect(mockSetBreadcrumbs).toHaveBeenCalledWith(
      [
        {
          text: 'Arc',
          href: '/app/arc',
        },
        {
          text: 'Agents',
          href: '/app/arc/agents',
        },
        {
          text: 'agent-123',
          href: undefined,
        },
      ],
      {
        project: {
          value: [
            {
              text: 'Arc',
              href: '/app/arc',
            },
            {
              text: 'Agents',
              href: '/app/arc/agents',
            },
            {
              text: 'agent-123',
              href: undefined,
            },
          ],
          absolute: true,
        },
      }
    );
  });

  it('clears breadcrumbs on unmount', () => {
    const { unmount } = renderHook(() => useBreadcrumb([]));

    unmount();

    expect(mockSetBreadcrumbs).toHaveBeenLastCalledWith([]);
  });
});

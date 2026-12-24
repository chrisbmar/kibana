/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { buildAgentBuilderDeepLinks, isChatPath } from './register';

describe('buildAgentBuilderDeepLinks', () => {
  it('omits plugins when experimental features are disabled', () => {
    const links = buildAgentBuilderDeepLinks(false);
    expect(links.map((l) => l.id)).toEqual(['agents', 'skills', 'connectors', 'tools']);
  });

  it('includes plugins when experimental features are enabled', () => {
    const links = buildAgentBuilderDeepLinks(true);
    expect(links.map((l) => l.id)).toEqual(['agents', 'skills', 'plugins', 'connectors', 'tools']);
  });
});

describe('Arc secondary routes', () => {
  it.each([
    '',
    '/?sidebarCollapsed=true',
    '/conversations/saved',
    '/agents/a1/conversations/new',
    '/agents/a1/conversations/c1?openConversationDetails=true#message',
  ])('allows chat entry points in the panel (%s)', (path) => {
    expect(isChatPath(path)).toBe(true);
  });

  it.each([
    '/agents',
    '/agents/new',
    '/agents/a1?tab=skills',
    '/agents/a1/tools',
    '/manage/agents',
    '/skills',
    '/connectors',
    '/tools/mcp_clients',
    '/plugins',
  ])('keeps configuration in the primary view (%s)', (path) => {
    expect(isChatPath(path)).toBe(false);
  });
});

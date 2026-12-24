/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React from 'react';
import { EuiProvider } from '@elastic/eui';
import { APP_HEADER_TEST_SUBJECTS } from '@kbn/app-header';
import { MockAppHeaderProvider } from '@kbn/app-header/mocks';
import { I18nProvider } from '@kbn/i18n-react';
import { MemoryRouter } from '@kbn/shared-ux-router';
import { render, screen } from '@testing-library/react';
import { AgentsHeader } from './agents_header';

jest.mock('../../hooks/use_navigation', () => ({
  useNavigation: () => ({ createAgentBuilderUrl: (path: string) => `/app/arc${path}` }),
}));

jest.mock('../../hooks/use_route_access_config', () => ({
  useRouteAccessConfig: () => ({
    featureFlags: { experimental: true },
    capabilities: { isUIAMEnabled: true },
  }),
}));

const renderHeader = (path: string) =>
  render(
    <MockAppHeaderProvider>
      <I18nProvider>
        <EuiProvider>
          <MemoryRouter initialEntries={[path]}>
            <AgentsHeader />
          </MemoryRouter>
        </EuiProvider>
      </I18nProvider>
    </MockAppHeaderProvider>
  );

describe('AgentsHeader', () => {
  it('shows the Agents landing page without a back button', () => {
    renderHeader('/agents');
    expect(screen.getByTestId(APP_HEADER_TEST_SUBJECTS.title)).toHaveTextContent('Agents');
    expect(screen.queryByTestId(APP_HEADER_TEST_SUBJECTS.back)).not.toBeInTheDocument();
  });

  it.each(['/agents/new', '/agents/elastic-ai-agent'])('links %s back to Agents', (path) => {
    renderHeader(path);
    expect(screen.getByTestId(APP_HEADER_TEST_SUBJECTS.back)).toHaveAttribute(
      'href',
      '/app/arc/agents'
    );
  });
});

/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { useEuiTheme } from '@elastic/eui';
import { css } from '@emotion/react';
import React from 'react';
import { useLocation } from 'react-router-dom';
import { useKibana } from '../../hooks/use_kibana';
import { getConversationIdFromPath } from '../../route_config';
import { UnifiedSidebar } from '../layout/unified_sidebar/unified_sidebar';
import { Conversation } from './conversation';
import { ConversationAppHeader } from './conversation_header/conversation_app_header';
import { StartNewConversationButton } from './actions/start_new_conversation_button';
import { RoutedConversationsProvider } from '../../context/conversation/routed_conversations_provider';
import { conversationBackgroundStyles } from './conversation.styles';
import { fileDropScopeProps } from './conversation_input/file_drop/use_file_drop';

export const AgentBuilderConversationsView: React.FC<{}> = () => {
  const { euiTheme } = useEuiTheme();
  const {
    services: { application },
  } = useKibana();
  const { pathname } = useLocation();
  const toolbar = application.secondary?.canDock()
    ? application.secondary.fullViewToolbar
    : undefined;

  const containerStyles = css`
    display: flex;
    flex-direction: column;
    height: var(--kbn-application--content-height);
    ${conversationBackgroundStyles(euiTheme)}
  `;

  const contentStyles = css`
    width: 100%;
    flex: 1;
    min-block-size: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0 ${euiTheme.size.base} ${euiTheme.size.base} ${euiTheme.size.base};
  `;

  return (
    <RoutedConversationsProvider>
      <div css={containerStyles} data-test-subj="agentBuilderPageConversations">
        <div
          css={css`
            display: grid;
            grid-template-columns: auto minmax(0, 1fr) auto;
            background-color: ${euiTheme.colors.backgroundBasePlain};
            border-block-end: ${euiTheme.border.thin};
          `}
        >
          <div
            css={css`
              display: flex;
              align-items: center;
              padding-inline-start: ${euiTheme.size.s};
            `}
          >
            <UnifiedSidebar />
          </div>
          <ConversationAppHeader />
          {toolbar && (
            <div
              css={css`
                display: flex;
                align-items: center;
                gap: ${euiTheme.size.xs};
                padding-inline-end: ${euiTheme.size.s};
              `}
            >
              {getConversationIdFromPath(pathname) !== 'new' && (
                <StartNewConversationButton iconOnly />
              )}
              <div ref={toolbar.setHost} />
            </div>
          )}
        </div>
        <div css={contentStyles} {...fileDropScopeProps}>
          <Conversation />
        </div>
      </div>
    </RoutedConversationsProvider>
  );
};

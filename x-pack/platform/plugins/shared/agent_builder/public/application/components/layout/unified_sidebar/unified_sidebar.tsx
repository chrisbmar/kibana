/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import useLocalStorage from 'react-use/lib/useLocalStorage';

import { EuiButtonIcon, EuiPopover, EuiToolTip, EuiWindowEvent, useEuiTheme } from '@elastic/eui';
import { i18n } from '@kbn/i18n';
import { isMac } from '@kbn/shared-ux-utility';
import { AGENT_BUILDER_EVENT_TYPES, AGENT_BUILDER_UI_EBT } from '@kbn/agent-builder-common';
import { css } from '@emotion/react';

import { useKibana } from '../../../hooks/use_kibana';
import { useSidebarCollapsed } from '../../../hooks/use_sidebar_collapsed';
import { storageKeys } from '../../../storage_keys';
import {
  getSidebarViewForRoute,
  getAgentIdFromPath,
  getPathWithSwitchedAgent,
} from '../../../route_config';
import { useAgentBuilderAgents } from '../../../hooks/agents/use_agents';
import { getLastAgentId } from '../../../hooks/use_last_agent_id';
import { useActiveSpaceId } from '../../../context/active_space_context';
import { useValidateAgentId } from '../../../hooks/agents/use_validate_agent_id';
import { ConversationSidebarView } from './views/conversation_view';
import { ManageSidebarView } from './views/manage_view';
import { SidebarHeader } from './shared/sidebar_header';

const menuLabel = i18n.translate('xpack.agentBuilder.sidebar.conversationsButtonLabel', {
  defaultMessage: 'Conversations',
});

const menuTooltip = i18n.translate('xpack.agentBuilder.sidebar.conversationsTooltip', {
  defaultMessage: 'Conversations ({shortcut})',
  values: { shortcut: isMac ? '⌘ .' : 'Ctrl + .' },
});

export const UnifiedSidebar: React.FC = () => {
  const { euiTheme } = useEuiTheme();
  const {
    services: { analytics },
  } = useKibana();
  const [isCollapsed, setIsCollapsed] = useSidebarCollapsed();
  const location = useLocation();
  const sidebarView = getSidebarViewForRoute(location.pathname);
  const agentIdFromUrl = getAgentIdFromPath(location.pathname);
  const spaceId = useActiveSpaceId();
  const [, setStoredAgentId] = useLocalStorage<string>(storageKeys.getAgentIdKey(spaceId));
  const { isFetched: isAgentsFetched } = useAgentBuilderAgents();
  const validateAgentId = useValidateAgentId();

  useEffect(() => {
    // Only persist agent ID when it's explicitly in the URL path
    if (isAgentsFetched && agentIdFromUrl && validateAgentId(agentIdFromUrl)) {
      setStoredAgentId(agentIdFromUrl);
    }
  }, [isAgentsFetched, agentIdFromUrl, validateAgentId, setStoredAgentId]);

  const closePopover = () => setIsCollapsed(true);
  const togglePopover = (kind: 'button' | 'other') => {
    analytics.reportEvent(AGENT_BUILDER_EVENT_TYPES.UiClick, {
      ebt_element: AGENT_BUILDER_UI_EBT.element.sidebar,
      ebt_action: AGENT_BUILDER_UI_EBT.action.navSidebar.SIDEBAR_TOGGLE,
      ebt_detail: isCollapsed
        ? AGENT_BUILDER_UI_EBT.detail.sidebarToggle.EXPAND
        : AGENT_BUILDER_UI_EBT.detail.sidebarToggle.CONDENSE,
      element_kind: kind,
    });
    setIsCollapsed(!isCollapsed);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.code === 'Period' || event.key === '.') && (isMac ? event.metaKey : event.ctrlKey)) {
      event.preventDefault();
      togglePopover('other');
    }
  };

  return (
    <>
      <EuiWindowEvent event="keydown" handler={onKeyDown} />
      <EuiPopover
        aria-label={menuLabel}
        anchorPosition="downLeft"
        panelPaddingSize="none"
        isOpen={!isCollapsed}
        closePopover={closePopover}
        repositionOnScroll
        button={
          <EuiToolTip content={menuTooltip} disableScreenReaderOutput>
            <EuiButtonIcon
              iconType="menu"
              color="text"
              size="s"
              aria-label={menuLabel}
              aria-expanded={!isCollapsed}
              aria-haspopup="dialog"
              onClick={() => togglePopover('button')}
              data-test-subj="agentBuilderConversationMenuButton"
            />
          </EuiToolTip>
        }
      >
        <nav
          aria-label={menuLabel}
          css={css`
            inline-size: min(340px, calc(100vw - 2 * ${euiTheme.size.l}));
            block-size: min(640px, 75dvh);
            display: flex;
            flex-direction: column;
          `}
        >
          <SidebarHeader
            sidebarView={sidebarView}
            agentId={agentIdFromUrl ?? getLastAgentId()}
            getNavigationPath={getPathWithSwitchedAgent}
            isCondensed={false}
            onToggleCondensed={closePopover}
          />
          <div
            css={css`
              flex: 1;
              min-block-size: 0;
              overflow-y: auto;
            `}
          >
            {sidebarView === 'conversation' && (
              <ConversationSidebarView onNavigate={closePopover} />
            )}
            {sidebarView === 'manage' && <ManageSidebarView pathname={location.pathname} />}
          </div>
        </nav>
      </EuiPopover>
    </>
  );
};

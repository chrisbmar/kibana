/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import type { Location } from 'history';
import { searchParamNames } from '../search_param_names';

// The conversation popover starts closed. Keep consuming the old sidebar hint from shared links.
export const useSidebarCollapsed = (): [boolean, React.Dispatch<React.SetStateAction<boolean>>] => {
  const history = useHistory();
  const [isCollapsed, setIsCollapsed] = useState(true);

  useEffect(() => {
    const consumeHint = ({ pathname, search, hash, state }: Location) => {
      const searchParams = new URLSearchParams(search);
      if (!searchParams.has(searchParamNames.sidebarCollapsed)) {
        return;
      }
      searchParams.delete(searchParamNames.sidebarCollapsed);
      history.replace({ pathname, search: searchParams.toString(), hash, state });
    };

    let { pathname } = history.location;
    consumeHint(history.location);
    return history.listen((location, action) => {
      if (
        action !== 'REPLACE' ||
        location.pathname !== pathname ||
        new URLSearchParams(location.search).get(searchParamNames.sidebarCollapsed) === 'true'
      ) {
        setIsCollapsed(true);
      }
      pathname = location.pathname;
      consumeHint(location);
    });
  }, [history]);

  return [isCollapsed, setIsCollapsed];
};

/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the "Elastic License
 * 2.0", the "GNU Affero General Public License v3.0 only", and the "Server Side
 * Public License v 1"; you may not use this file except in compliance with, at
 * your election, the "Elastic License 2.0", the "GNU Affero General Public
 * License v3.0 only", or the "Server Side Public License, v 1".
 */

import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { EuiProvider } from '@elastic/eui';
import { SecondaryPanelToolbar } from './secondary_panel';

describe('Full view controls in the app header', () => {
  it('toggles navigation separately from docking and retains the view shortcut', () => {
    const onSelectViewMode = jest.fn();
    const toggle = jest.fn();
    const controls = (visible: boolean) => (
      <EuiProvider>
        <SecondaryPanelToolbar
          viewMode="full"
          onSelectViewMode={onSelectViewMode}
          navigation={{ visible, toggle }}
        />
      </EuiProvider>
    );
    const { rerender, unmount } = render(controls(false));
    fireEvent.click(screen.getByRole('button', { name: 'Show Kibana navigation' }));
    expect(toggle).toHaveBeenCalledTimes(1);
    rerender(controls(true));
    fireEvent.click(screen.getByRole('button', { name: 'Hide Kibana navigation' }));
    expect(toggle).toHaveBeenCalledTimes(2);
    expect(onSelectViewMode).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Side by side' }));
    expect(onSelectViewMode).toHaveBeenCalledWith('sideBySide');
    const shortcut = { code: 'Semicolon', shiftKey: true, ctrlKey: true, metaKey: true };
    fireEvent.keyDown(window, shortcut);
    expect(onSelectViewMode).toHaveBeenNthCalledWith(2, 'sideBySide');
    unmount();
    fireEvent.keyDown(window, shortcut);
    expect(onSelectViewMode).toHaveBeenCalledTimes(2);
  });
});

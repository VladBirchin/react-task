import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Button } from 'react-native';
import { RetryState } from '../RetryState';

describe('RetryState', () => {
  it('invokes onRetry when the button is pressed', () => {
    const onRetry = jest.fn();
    const tree = renderer.create(
      <RetryState title="Error" description="Please retry" onRetry={onRetry} />
    );

    const button = tree.root.findByType(Button);
    act(() => {
      button.props.onPress();
    });

    expect(onRetry).toHaveBeenCalled();
  });
});

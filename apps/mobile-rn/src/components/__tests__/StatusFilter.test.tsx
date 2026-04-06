import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Pressable, Text } from 'react-native';
import { StatusFilter } from '../StatusFilter';

describe('StatusFilter', () => {
  it('calls onChange when a chip is pressed', () => {
    const onChange = jest.fn();
    const tree = renderer.create(<StatusFilter value="all" onChange={onChange} />);

    const chips = tree.root.findAllByType(Pressable);
    const processingChip = chips.find((c) =>
      String(c.findByType(Text).props.children).includes('processing')
    );
    expect(processingChip).toBeTruthy();

    act(() => {
      processingChip!.props.onPress();
    });

    expect(onChange).toHaveBeenCalledWith('processing');
  });
});

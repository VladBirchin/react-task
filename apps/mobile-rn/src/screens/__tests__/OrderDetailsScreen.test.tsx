import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Button, Text } from 'react-native';

jest.mock('../../app/ordersRepository', () => ({
  ordersRepository: {}
}));

jest.mock('@orders/shared', () => ({
  useOrderDetailsQuery: jest.fn(),
  useCancelOrderMutation: jest.fn(() => ({
    mutate: jest.fn(),
    isPending: false,
    isError: false
  })),
  formatMoney: (amount: number, currency: string) => `${currency} ${amount}`
}));

import { OrderDetailsScreen } from '../OrderDetailsScreen';

const mockUseOrderDetailsQuery = jest.requireMock('@orders/shared')
  .useOrderDetailsQuery as jest.Mock;
const mockUseCancelOrderMutation = jest.requireMock('@orders/shared')
  .useCancelOrderMutation as jest.Mock;

const stringifyText = (value: unknown): string =>
  Array.isArray(value) ? value.map(stringifyText).join('') : String(value);

const orderDetailsFixture = {
  id: '42',
  number: 'ORD-42',
  status: 'new' as const,
  customerName: 'Test',
  totalAmount: 200,
  currency: 'USD',
  createdAt: '2024-01-01T00:00:00.000Z',
  itemsCount: 1,
  shippingAddress: '1 Main St',
  notes: 'Handle with care',
  canBeCancelled: true,
  items: [{ id: 'i1', title: 'Widget', quantity: 2, price: 25 }]
};

describe('OrderDetailsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseCancelOrderMutation.mockReturnValue({
      mutate: jest.fn(),
      isPending: false,
      isError: false
    });
  });

  it('shows loading state while details are pending', () => {
    mockUseOrderDetailsQuery.mockReturnValue({
      isPending: true,
      isError: false,
      data: undefined,
      refetch: jest.fn()
    });

    const tree = renderer.create(
      <OrderDetailsScreen
        route={{ params: { orderId: '42' } } as never}
        navigation={{ goBack: jest.fn() } as never}
      />
    );

    const texts = tree.root
      .findAllByType(Text)
      .map((node) => stringifyText(node.props.children));

    expect(texts).toContain('Order Details');
    expect(texts).toContain('Loading order details...');
  });

  it('renders order fields and cancel action when data is loaded', () => {
    mockUseOrderDetailsQuery.mockReturnValue({
      isPending: false,
      isError: false,
      data: orderDetailsFixture,
      refetch: jest.fn()
    });

    const mutate = jest.fn();
    mockUseCancelOrderMutation.mockReturnValue({
      mutate,
      isPending: false,
      isError: false
    });

    const tree = renderer.create(
      <OrderDetailsScreen
        route={{ params: { orderId: '42' } } as never}
        navigation={{ goBack: jest.fn() } as never}
      />
    );

    const texts = tree.root
      .findAllByType(Text)
      .map((node) => stringifyText(node.props.children));

    expect(texts).toContain('ORD-42');
    expect(texts).toContain('Customer: Test');
    expect(texts.some((t) => t.includes('Widget'))).toBe(true);

    const cancelButton = tree.root.findAllByType(Button).find((b) => b.props.title === 'Cancel order');
    expect(cancelButton).toBeTruthy();
    act(() => {
      cancelButton!.props.onPress();
    });
    expect(mutate).toHaveBeenCalled();
  });

  it('shows error retry state', () => {
    const refetch = jest.fn();
    mockUseOrderDetailsQuery.mockReturnValue({
      isPending: false,
      isError: true,
      data: undefined,
      refetch
    });

    const tree = renderer.create(
      <OrderDetailsScreen
        route={{ params: { orderId: '42' } } as never}
        navigation={{ goBack: jest.fn() } as never}
      />
    );

    const texts = tree.root
      .findAllByType(Text)
      .map((node) => stringifyText(node.props.children));

    expect(texts).toContain('Could not load order details');
  });

  it('shows not found state when data is missing after success', () => {
    mockUseOrderDetailsQuery.mockReturnValue({
      isPending: false,
      isError: false,
      data: undefined,
      refetch: jest.fn()
    });

    const tree = renderer.create(
      <OrderDetailsScreen
        route={{ params: { orderId: '42' } } as never}
        navigation={{ goBack: jest.fn() } as never}
      />
    );

    const texts = tree.root
      .findAllByType(Text)
      .map((node) => stringifyText(node.props.children));

    expect(texts).toContain('Order not found');
  });
});

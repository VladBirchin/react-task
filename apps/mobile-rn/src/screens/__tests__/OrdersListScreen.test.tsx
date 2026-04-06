import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Button, FlatList, Pressable, Text } from 'react-native';

jest.mock('../../app/ordersRepository', () => ({
  ordersRepository: {}
}));

jest.mock('@orders/shared', () => ({
  useOrdersQuery: jest.fn(),
  formatMoney: (amount: number, currency: string) => `${currency} ${amount}`
}));

import { OrdersListScreen } from '../OrdersListScreen';

jest.mock('../../stores/ordersFilterStore', () => ({
  useOrdersFilterStore: jest.fn()
}));

const mockUseOrdersQuery = jest.requireMock('@orders/shared').useOrdersQuery as jest.Mock;
const mockUseOrdersFilterStore = jest.requireMock(
  '../../stores/ordersFilterStore'
).useOrdersFilterStore as jest.Mock;

const stringifyText = (value: unknown): string =>
  Array.isArray(value) ? value.map(stringifyText).join('') : String(value);

const listRoute = { key: 'OrdersList', name: 'OrdersList' as const, params: undefined };

const ordersFixture = [
  {
    id: '1',
    number: 'ORD-1',
    status: 'new' as const,
    customerName: 'Alice',
    totalAmount: 100,
    currency: 'USD',
    createdAt: '2024-01-01T00:00:00.000Z',
    itemsCount: 1
  },
  {
    id: '2',
    number: 'ORD-2',
    status: 'shipped' as const,
    customerName: 'Bob',
    totalAmount: 50,
    currency: 'USD',
    createdAt: '2024-01-02T00:00:00.000Z',
    itemsCount: 2
  }
];

describe('OrdersListScreen', () => {
  const setStatus = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseOrdersFilterStore.mockImplementation(
      (selector: (state: { status: 'all'; setStatus: typeof setStatus }) => unknown) =>
        selector({ status: 'all', setStatus })
    );
  });

  it('shows loading state while query is pending', () => {
    mockUseOrdersQuery.mockReturnValue({
      isPending: true,
      isError: false,
      isRefetching: false,
      data: undefined,
      refetch: jest.fn()
    });

    const tree = renderer.create(
      <OrdersListScreen route={listRoute} navigation={{ navigate: jest.fn() } as never} />
    );

    const texts = tree.root
      .findAllByType(Text)
      .map((node) => stringifyText(node.props.children));

    expect(texts).toContain('Orders');
    expect(texts).toContain('Loading orders...');
  });

  it('renders orders and navigates to details when a row is pressed', () => {
    const refetch = jest.fn();
    mockUseOrdersQuery.mockReturnValue({
      isPending: false,
      isError: false,
      isRefetching: false,
      data: ordersFixture,
      refetch
    });

    const navigate = jest.fn();
    const tree = renderer.create(
      <OrdersListScreen route={listRoute} navigation={{ navigate } as never} />
    );

    const texts = tree.root
      .findAllByType(Text)
      .map((node) => stringifyText(node.props.children));

    expect(texts).toContain('ORD-1');
    expect(texts).toContain('Alice');

    const row = tree.root.findAllByType(Pressable).find((n) =>
      stringifyText(n.findAllByType(Text).map((t) => t.props.children)).includes('ORD-1')
    );
    expect(row).toBeTruthy();

    act(() => {
      row!.props.onPress();
    });

    expect(navigate).toHaveBeenCalledWith('OrderDetails', { orderId: '1' });
  });

  it('shows error retry UI and calls refetch', () => {
    const refetch = jest.fn();
    mockUseOrdersQuery.mockReturnValue({
      isPending: false,
      isError: true,
      isRefetching: false,
      data: undefined,
      refetch
    });

    const tree = renderer.create(
      <OrdersListScreen route={listRoute} navigation={{ navigate: jest.fn() } as never} />
    );

    const texts = tree.root
      .findAllByType(Text)
      .map((node) => stringifyText(node.props.children));

    expect(texts).toContain('Could not load orders');

    const retryButton = tree.root.findByType(Button);
    act(() => {
      retryButton.props.onPress();
    });
    expect(refetch).toHaveBeenCalled();
  });

  it('shows empty state when the list is empty', () => {
    const refetch = jest.fn();
    mockUseOrdersQuery.mockReturnValue({
      isPending: false,
      isError: false,
      isRefetching: false,
      data: [],
      refetch
    });

    const tree = renderer.create(
      <OrdersListScreen route={listRoute} navigation={{ navigate: jest.fn() } as never} />
    );

    const texts = tree.root
      .findAllByType(Text)
      .map((node) => stringifyText(node.props.children));

    expect(texts).toContain('No orders found');

    const emptyRetry = tree.root
      .findAllByType(Pressable)
      .find((p) => stringifyText(p.findAllByType(Text).map((t) => t.props.children)) === 'Retry');
    expect(emptyRetry).toBeTruthy();
    act(() => {
      emptyRetry!.props.onPress();
    });
    expect(refetch).toHaveBeenCalled();
  });

  it('updates filter via store when a status chip is pressed', () => {
    mockUseOrdersQuery.mockReturnValue({
      isPending: false,
      isError: false,
      isRefetching: false,
      data: ordersFixture,
      refetch: jest.fn()
    });

    const tree = renderer.create(
      <OrdersListScreen route={listRoute} navigation={{ navigate: jest.fn() } as never} />
    );

    const chips = tree.root.findAllByType(Pressable);
    const shippedChip = chips.find((c) =>
      String(c.findAllByType(Text).map((t) => t.props.children).join('')).includes('shipped')
    );
    expect(shippedChip).toBeTruthy();
    act(() => {
      shippedChip!.props.onPress();
    });
    expect(setStatus).toHaveBeenCalledWith('shipped');
  });

  it('pull-to-refresh calls refetch', () => {
    const refetch = jest.fn();
    mockUseOrdersQuery.mockReturnValue({
      isPending: false,
      isError: false,
      isRefetching: false,
      data: ordersFixture,
      refetch
    });

    const tree = renderer.create(
      <OrdersListScreen route={listRoute} navigation={{ navigate: jest.fn() } as never} />
    );

    const flatList = tree.root.findByType(FlatList);
    expect(flatList.props.refreshControl).toBeTruthy();
    act(() => {
      flatList.props.refreshControl.props.onRefresh();
    });
    expect(refetch).toHaveBeenCalled();
  });
});

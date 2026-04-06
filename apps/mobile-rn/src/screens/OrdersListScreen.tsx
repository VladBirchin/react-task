import { formatMoney, useOrdersQuery, type OrderSummary } from '@orders/shared';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { ordersRepository } from '../app/ordersRepository';
import { RetryState } from '../components/RetryState';
import { ScreenContainer } from '../components/ScreenContainer';
import { StatusFilter } from '../components/StatusFilter';
import type { RootStackParamList } from '../navigation/types';
import { useOrdersFilterStore } from '../stores/ordersFilterStore';

type Props = NativeStackScreenProps<RootStackParamList, 'OrdersList'>;

export const OrdersListScreen = ({ navigation }: Props) => {
  const status = useOrdersFilterStore((state) => state.status);
  const setStatus = useOrdersFilterStore((state) => state.setStatus);
  const ordersQuery = useOrdersQuery({ repository: ordersRepository, status });
  const { refetch, isPending, isError, isRefetching } = ordersQuery;

  if (isPending) {
    return (
      <ScreenContainer title="Orders">
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" />
          <Text style={styles.stateText}>Loading orders...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (isError) {
    return (
      <ScreenContainer title="Orders">
        <StatusFilter value={status} onChange={setStatus} />
        <RetryState
          title="Could not load orders"
          description="Try again. You can also test the API without error mode."
          onRetry={() => refetch()}
        />
      </ScreenContainer>
    );
  }

  const orders = ordersQuery.data ?? [];

  if (orders.length === 0) {
    return (
      <ScreenContainer title="Orders">
        <StatusFilter value={status} onChange={setStatus} />
        <View style={styles.stateBox}>
          <Text style={styles.emptyTitle}>No orders found</Text>
          <Text style={styles.stateText}>Change the status filter or try reloading the data.</Text>
          <Pressable style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const renderItem = ({ item }: { item: OrderSummary }) => (
    <Pressable
      style={styles.card}
      onPress={() => navigation.navigate('OrderDetails', { orderId: item.id })}
    >
      <View style={styles.cardMain}>
        <Text style={styles.orderNumber}>{item.number}</Text>
        <Text style={styles.customer}>{item.customerName}</Text>
        <Text style={styles.muted}>{new Date(item.createdAt).toLocaleString()}</Text>
      </View>
      <View style={styles.cardSide}>
        <Text style={styles.amount}>{formatMoney(item.totalAmount, item.currency)}</Text>
        <Text style={styles.status}>{item.status}</Text>
        <Text style={styles.link}>Open details</Text>
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer title="Orders">
      <StatusFilter value={status} onChange={setStatus} />
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />
        }
        contentContainerStyle={styles.listContent}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  stateBox: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff'
  },
  stateText: {
    color: '#6b7280',
    textAlign: 'center'
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827'
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#2563eb',
    borderRadius: 8
  },
  retryButtonText: {
    color: '#ffffff',
    fontWeight: '600'
  },
  listContent: {
    paddingBottom: 24,
    gap: 12
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    gap: 12
  },
  cardMain: {
    flex: 1,
    gap: 4
  },
  cardSide: {
    alignItems: 'flex-end',
    gap: 4
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827'
  },
  customer: {
    fontSize: 14,
    color: '#374151'
  },
  muted: {
    fontSize: 12,
    color: '#9ca3af'
  },
  amount: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827'
  },
  status: {
    fontSize: 13,
    color: '#4b5563',
    textTransform: 'capitalize'
  },
  link: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '500'
  }
});

import {
  formatMoney,
  useCancelOrderMutation,
  useOrderDetailsQuery
} from '@orders/shared';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { ordersRepository } from '../app/ordersRepository';
import { RetryState } from '../components/RetryState';
import { ScreenContainer } from '../components/ScreenContainer';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderDetails'>;

export const OrderDetailsScreen = ({ route, navigation }: Props) => {
  const { orderId } = route.params;
  const detailsQuery = useOrderDetailsQuery({ repository: ordersRepository, orderId });
  const { refetch, isPending, isError } = detailsQuery;
  const cancelMutation = useCancelOrderMutation({
    repository: ordersRepository,
    orderId
  });

  if (isPending) {
    return (
      <ScreenContainer title="Order Details">
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" />
          <Text style={styles.stateText}>Loading order details...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (isError) {
    return (
      <ScreenContainer title="Order Details">
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>Back to list</Text>
        </Pressable>
        <RetryState
          title="Could not load order details"
          description="Retry the request."
          onRetry={() => refetch()}
        />
      </ScreenContainer>
    );
  }

  if (!detailsQuery.data) {
    return (
      <ScreenContainer title="Order Details">
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>Back to list</Text>
        </Pressable>
        <View style={styles.stateBox}>
          <Text style={styles.emptyTitle}>Order not found</Text>
          <Button title="Retry" onPress={() => refetch()} />
        </View>
      </ScreenContainer>
    );
  }

  const order = detailsQuery.data;

  return (
    <ScreenContainer title="Order Details">
      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>Back to list</Text>
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.heading}>{order.number}</Text>
          <Text style={styles.line}>Customer: {order.customerName}</Text>
          <Text style={styles.line}>Status: {order.status}</Text>
          <Text style={styles.line}>Total: {formatMoney(order.totalAmount, order.currency)}</Text>
          <Text style={styles.line}>Created: {new Date(order.createdAt).toLocaleString()}</Text>
          <Text style={styles.line}>Address: {order.shippingAddress}</Text>
          {order.notes ? <Text style={styles.line}>Notes: {order.notes}</Text> : null}
          <Text style={styles.line}>Can be cancelled: {order.canBeCancelled ? 'Yes' : 'No'}</Text>

          {cancelMutation.isError ? (
            <Text style={styles.errorText}>Could not cancel the order. Please retry.</Text>
          ) : null}

          {order.canBeCancelled ? (
            <View style={styles.cancelWrap}>
              <Button
                title={cancelMutation.isPending ? 'Cancelling...' : 'Cancel order'}
                onPress={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
              />
            </View>
          ) : null}

          <Text style={styles.itemsHeading}>Items</Text>
          {order.items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemMeta}>
                {item.quantity} x {formatMoney(item.price, order.currency)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: 32,
    gap: 12
  },
  backLink: {
    fontSize: 16,
    color: '#2563eb',
    marginBottom: 4
  },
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
    color: '#6b7280'
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827'
  },
  card: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    gap: 8
  },
  heading: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827'
  },
  line: {
    fontSize: 15,
    color: '#374151'
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 14
  },
  cancelWrap: {
    marginTop: 4
  },
  itemsHeading: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: '600',
    color: '#111827'
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
    gap: 12
  },
  itemTitle: {
    flex: 1,
    fontSize: 14,
    color: '#374151'
  },
  itemMeta: {
    fontSize: 14,
    color: '#6b7280'
  }
});

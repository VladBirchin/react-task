import type { OrderStatus } from '@orders/shared';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type Props = {
  value: OrderStatus | 'all';
  onChange: (status: OrderStatus | 'all') => void;
};

const statuses: Array<OrderStatus | 'all'> = [
  'all',
  'new',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
];

export const StatusFilter = ({ value, onChange }: Props) => {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Status</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {statuses.map((status) => {
          const selected = status === value;
          return (
            <Pressable
              key={status}
              onPress={() => onChange(status)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{status}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    gap: 8
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151'
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff'
  },
  chipSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff'
  },
  chipText: {
    fontSize: 13,
    color: '#4b5563',
    textTransform: 'capitalize'
  },
  chipTextSelected: {
    color: '#1d4ed8',
    fontWeight: '600'
  }
});

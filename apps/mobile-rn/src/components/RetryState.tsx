import { Button, StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  description: string;
  onRetry: () => void;
};

export const RetryState = ({ title, description, onRetry }: Props) => {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <Button title="Retry" onPress={onRetry} />
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    gap: 8
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827'
  },
  description: {
    fontSize: 14,
    color: '#6b7280'
  }
});

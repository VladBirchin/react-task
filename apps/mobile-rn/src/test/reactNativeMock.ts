import React from 'react';

const createComponent = (name: string) => {
  const Component = (props: Record<string, unknown>) =>
    React.createElement(name, props, props.children as React.ReactNode);

  Component.displayName = name;
  return Component;
};

export const View = createComponent('View');
export const Text = createComponent('Text');
export const SafeAreaView = createComponent('SafeAreaView');
export const ScrollView = createComponent('ScrollView');
export const Pressable = createComponent('Pressable');
type FlatListProps<T> = {
  data?: T[];
  renderItem: (info: { item: T; index: number }) => React.ReactNode;
  keyExtractor: (item: T, index: number) => string;
  refreshControl?: React.ReactNode;
  contentContainerStyle?: unknown;
  children?: React.ReactNode;
};

export const FlatList = <T,>({
  data = [],
  renderItem,
  keyExtractor,
  refreshControl,
  contentContainerStyle,
  ...rest
}: FlatListProps<T>) =>
  React.createElement(
    'FlatList',
    { ...rest, data, renderItem, keyExtractor, refreshControl, contentContainerStyle },
    ...data.map((item, index) =>
      React.createElement(React.Fragment, { key: keyExtractor(item, index) }, renderItem({ item, index }))
    )
  );

export const RefreshControl = createComponent('RefreshControl');
export const Platform = {
  OS: 'ios'
};

export const Button = ({
  title,
  onPress
}: {
  title: string;
  onPress: () => void;
}) => React.createElement('Button', { title, onPress }, title);

export const ActivityIndicator = createComponent('ActivityIndicator');

export const StyleSheet = {
  create: <T extends object>(styles: T): T => styles
};

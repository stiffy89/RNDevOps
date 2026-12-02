import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

type Props = { userId: string; user: { name: string }; items: string[] };

export function HooksPlayground({ userId, user, items }: Props) {
  const [count, setCount] = useState(0);
  const total = items.length;

  useEffect(() => {
    console.log('user changed', userId);
  }, [userId]);

  return (
    <View>
      <Text>{user.name}: {count} / {total}</Text>
      <Pressable onPress={() => setCount((c) => c + 1)}>
        <Text>+</Text>
      </Pressable>
    </View>
  );
}
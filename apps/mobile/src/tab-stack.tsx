import { Stack } from 'expo-router';
import { useScreenOptions } from './screen-options';

/** Each tab has its own native header: a large title on iOS that shrinks as you scroll. */
export function TabStack({ title, large = true }: { title: string; large?: boolean }) {
  const screenOptions = useScreenOptions();
  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Screen name="index" options={{ title, headerLargeTitleEnabled: large }} />
    </Stack>
  );
}

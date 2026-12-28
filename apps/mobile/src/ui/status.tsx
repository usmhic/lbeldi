import type { ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useStore } from '@/state/store';
import { Icon, type IconName } from './icon';
import { Button } from './press';
import { useUi } from './use-ui';

export function Loading() {
  const { colors, styles } = useUi();
  const { t } = useStore();
  return (
    <View style={[styles.screen, styles.center]}>
      <ActivityIndicator
        size="large"
        color={colors.madder}
        accessibilityLabel={t('common.loading')}
      />
    </View>
  );
}

/** An empty list, a lost connection or a finished order: one picture, one sentence, one action. */
export function Message({
  icon,
  color,
  title,
  children,
  action,
}: {
  icon: IconName;
  color?: string;
  title: string;
  children?: ReactNode;
  action?: { title: string; onPress: () => void };
}) {
  const { colors, styles } = useUi();
  return (
    <View style={[styles.center, { flexGrow: 1, padding: 32, gap: 16 }]}>
      <Icon name={icon} size={52} color={color ?? colors.muted} />
      <Text style={[styles.h3, { textAlign: 'center' }]}>{title}</Text>
      {children}
      {action ? <Button variant="quiet" title={action.title} onPress={action.onPress} /> : null}
    </View>
  );
}

export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  const { t } = useStore();
  const { styles } = useUi();
  return (
    <View style={styles.screen}>
      <Message
        icon="offline"
        title={t('errors.offline')}
        action={{ title: t('common.retry'), onPress: onRetry }}
      />
    </View>
  );
}

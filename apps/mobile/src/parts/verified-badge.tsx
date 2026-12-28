import { Text, View } from 'react-native';
import { useStore } from '@/state/store';
import { Icon, useUi } from '@/ui';

export function VerifiedBadge({ status }: { status: string }) {
  const { t } = useStore();
  const { colors, styles } = useUi();
  const verified = status === 'VERIFIED';
  const color = verified ? colors.majorelle : colors.warning;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: verified ? colors.majorelleSoft : colors.warningSoft },
      ]}
    >
      <Icon name={verified ? 'verified' : 'clock'} size={14} color={color} />
      <Text style={{ color, fontSize: 13, fontWeight: '600' }}>
        {verified ? t('common.verified') : t('common.pending')}
      </Text>
    </View>
  );
}

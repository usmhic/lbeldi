import { Icon, type IconName } from './icon';
import { Touch } from './press';
import { useUi } from './use-ui';

/** The one action of a page, in its header. */
export function HeaderButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  const { colors, styles } = useUi();
  return (
    <Touch
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={[styles.center, { width: 36, height: 36, borderRadius: 18 }]}
    >
      <Icon name={icon} size={22} color={colors.madder} />
    </Touch>
  );
}

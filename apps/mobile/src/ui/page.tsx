import { type ComponentRef, type ReactElement, type ReactNode, useRef, useState } from 'react';
import {
  FlatList,
  type FlatListProps,
  KeyboardAvoidingView,
  RefreshControl,
  type RefreshControlProps,
  ScrollView,
  type ScrollViewProps,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BESIDE, type CardSize, inRows } from '@/domain/layout';
import { useLayout } from './use-layout';
import { useUi } from './use-ui';

/** A page that scrolls: as wide as the phone, and centred on wider screens. */
export function Page(props: ScrollViewProps) {
  const { styles } = useUi();
  const { page } = useLayout();
  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      {...props}
      contentContainerStyle={[styles.page, page]}
    />
  );
}

/** The text below a picture that is as wide as the screen. */
export function Column({ children }: { children: ReactNode }) {
  const { styles } = useUi();
  const { page } = useLayout();
  return <View style={[styles.page, page]}>{children}</View>;
}

/** A picture with its text: as wide as a phone and above the text, or beside it where there is room. */
export function WithPicture({
  picture,
  children,
}: {
  picture: (size: { width: number; height: number }) => ReactElement;
  children: ReactNode;
}) {
  const { styles } = useUi();
  const { window, list, beside, pictureHeight } = useLayout();
  if (!beside) {
    return (
      <>
        {picture({ width: window, height: pictureHeight(420) })}
        <Column>{children}</Column>
      </>
    );
  }
  return (
    <View style={[styles.page, list, { flexDirection: 'row', gap: BESIDE }]}>
      <View style={{ width: beside, borderRadius: 18, overflow: 'hidden' }}>
        {picture({ width: beside, height: pictureHeight(beside) })}
      </View>
      <View style={{ flex: 1, gap: 16 }}>{children}</View>
    </View>
  );
}

/** A list of cards: `wide` ones below each other on phones, and `small` ones two by two. */
export function CardList<T extends { id: string }>({
  data,
  renderItem,
  size = 'wide',
  ...props
}: Omit<
  FlatListProps<T | null>,
  'data' | 'renderItem' | 'numColumns' | 'keyExtractor' | 'contentContainerStyle'
> & {
  data: readonly T[];
  renderItem: (item: T) => ReactElement;
  size?: CardSize;
}) {
  const { styles } = useUi();
  const layout = useLayout();
  const columns = layout.columns(size);
  return (
    <FlatList
      // A list cannot change its columns while it lives, so turning the phone makes a new one.
      key={columns}
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      {...props}
      data={inRows(data, columns)}
      keyExtractor={(item, i) => item?.id ?? `empty-${i}`}
      numColumns={columns}
      columnWrapperStyle={columns > 1 ? styles.cardRow : undefined}
      contentContainerStyle={[styles.page, layout.list]}
      renderItem={({ item }) => (
        <View style={columns > 1 ? styles.cell : undefined}>{item ? renderItem(item) : null}</View>
      )}
    />
  );
}

/** Things that scroll sideways, to the very edge of the page. */
export function Strip({ children }: { children: ReactNode }) {
  const { styles } = useUi();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.stripContent}
      style={styles.strip}
    >
      {children}
    </ScrollView>
  );
}

/**
 * A page with a form: it shrinks when the keyboard opens, so the field being filled in and the main
 * button stay in view. Android draws the keyboard over the app too, so both phones need it.
 */
export function FormPage({ children }: { children: ReactNode }) {
  const { styles } = useUi();
  const page = useRef<ComponentRef<typeof View>>(null);
  const [top, setTop] = useState(0);
  return (
    <View
      ref={page}
      style={styles.screen}
      // How far down the page starts: under a header, or at the top of the screen.
      onLayout={() => page.current?.measureInWindow((_x, y) => setTop(y))}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={top}>
        {children}
      </KeyboardAvoidingView>
    </View>
  );
}

/** Pull to refresh, in the brand colour. */
export function Refresh(props: RefreshControlProps) {
  const { colors } = useUi();
  return (
    <RefreshControl
      tintColor={colors.madder}
      colors={[colors.madder]}
      progressBackgroundColor={colors.surface}
      {...props}
    />
  );
}

/** Actions that stay within reach of the thumb while the page scrolls. */
export function BottomBar({ children }: { children: ReactNode }) {
  const { styles } = useUi();
  const { bottom } = useSafeAreaInsets();
  const { page } = useLayout();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottom, 12) }]}>
      <View style={[styles.barContent, page]}>{children}</View>
    </View>
  );
}

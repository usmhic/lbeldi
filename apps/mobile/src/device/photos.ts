import { File } from 'expo-file-system';
import { launchImageLibraryAsync } from 'expo-image-picker';

export type Photo = File;

/** The phone's own photo picker. The app only ever sees the photos chosen in it. */
export async function choosePhotos(most: number): Promise<Photo[]> {
  const { assets } = await launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: most > 1,
    selectionLimit: most,
    orderedSelection: true,
    // Lighter to send, and still sharper than any screen shows it.
    quality: 0.8,
  });
  return (assets ?? []).slice(0, most).map((asset) => new File(asset.uri));
}

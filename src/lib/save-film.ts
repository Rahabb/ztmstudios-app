import { Directory, File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import { Linking, Platform } from 'react-native';

/** Download a finished film and save it to the phone's Photos. On web, the browser downloads it. */
export async function saveFilm(url: string): Promise<void> {
  if (Platform.OS === 'web') {
    await Linking.openURL(url);
    return;
  }
  const perm = await requestPermissionsAsync(true);
  if (!perm.granted) throw new Error('permission');
  const dir = new Directory(Paths.cache, 'films');
  if (!dir.exists) dir.create();
  const path = await File.downloadFileAsync(url, dir);
  const file = typeof path === 'string' ? new File(path) : (path as File);
  try {
    await Asset.create(file.uri);
  } finally {
    if (file.exists) file.delete();
  }
}

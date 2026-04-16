import { NativeModules, Platform } from 'react-native';
import RNFS from 'react-native-fs';

const { FilePicker } = NativeModules;

export interface PickedFile {
  uri: string;
  name: string;
  type: string;
}

// Open file picker using Android's native Storage Access Framework
export const pickFile = async (): Promise<PickedFile | null> => {
  try {
    if (Platform.OS === 'android') {
      if (!FilePicker) {
        throw new Error('FilePicker module not available');
      }

      // Use native file picker
      const result = await FilePicker.pickFile();
      
      if (!result || !result.uri) {
        return null;
      }

      console.log('Picked file:', result);

      // For content:// URIs, we need to copy to cache first
      if (result.uri.startsWith('content://')) {
        try {
          // Read the file content
          const content = await RNFS.readFile(result.uri, 'base64');
          
          // Create a temporary file in cache
          const fileName = result.name || 'import_file.xlsx';
          const cachePath = `${RNFS.CachesDirectoryPath}/${fileName}`;
          
          // Write to cache
          await RNFS.writeFile(cachePath, content, 'base64');
          
          return {
            uri: cachePath,
            name: fileName,
            type: result.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          };
        } catch (error) {
          console.error('Error copying file:', error);
          throw error;
        }
      }

      return result;
    } else {
      // iOS implementation (if needed)
      throw new Error('File import is only supported on Android currently');
    }
  } catch (error: any) {
    if (error.code === 'E_PICKER_CANCELLED') {
      console.log('User cancelled file picker');
      return null;
    }
    console.error('File picker error:', error);
    throw error;
  }
};

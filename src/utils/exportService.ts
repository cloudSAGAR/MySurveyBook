import { Share, Platform, PermissionsAndroid } from 'react-native';
import RNFS from 'react-native-fs';
import * as XLSX from 'xlsx';
import { Buffer } from 'buffer';
import { SurveyCategory, SurveyItem } from '../domain/types/survey.types';

interface ExportData {
  categories: SurveyCategory[];
  items: SurveyItem[];
}

interface ExportResult {
  success: boolean;
  filePath?: string;
  message: string;
}

// Convert data to Excel format with multiple tabs
export const convertToExcel = (data: ExportData): ArrayBuffer => {
  const { categories, items } = data;

  // Create a new workbook
  const workbook = XLSX.utils.book_new();

  // Create Home/Summary sheet
  const summaryData = [
    ['MySurveyBook Data Export'],
    ['Export Date', new Date().toLocaleDateString()],
    ['Total Categories', categories.length],
    ['Total Organisers', items.length],
    [],
    ['Category Name', 'Organisers Count', 'Created Date'],
  ];

  categories.forEach(cat => {
    const catItems = items.filter(item => item.categoryId === cat.id);
    summaryData.push([
      cat.name,
      catItems.length,
      new Date(cat.createdAt).toLocaleDateString(),
    ]);
  });

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Home');

  // Create a sheet for each category
  categories.forEach(category => {
    const categoryItems = items.filter(item => item.categoryId === category.id);
    
    // Create header row
    const sheetData = [
      ['Name', 'Contact', 'Location Name', 'Location Link', 'Profile Links', 'Price', 'Note', 'Created Date'],
    ];

    // Add each organiser
    categoryItems.forEach(item => {
      // Combine all profile links
      const allLinks: string[] = [];
      if (item.profileLink) {
        allLinks.push(item.profileLink);
      }
      if (item.profileLinks && item.profileLinks.length > 0) {
        item.profileLinks.forEach(link => {
          allLinks.push(`${link.name}: ${link.url}`);
        });
      }
      const profileLinksStr = allLinks.join(' | ');

      sheetData.push([
        item.name || '',
        item.contact || '',
        item.locationName || '',
        item.locationLink || '',
        profileLinksStr,
        item.price || '',
        item.note || '',
        new Date(item.createdAt).toLocaleDateString(),
      ]);
    });

    const sheet = XLSX.utils.aoa_to_sheet(sheetData);
    
    // Sanitize sheet name (max 31 chars, no special chars)
    let sheetName = category.name.substring(0, 31);
    sheetName = sheetName.replace(/[\[\]\*\/\\\?\:]/g, '');
    
    XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
  });

  // Write to buffer
  const excelBuffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
  return excelBuffer;
};

// Save to device Downloads folder
export const saveToDevice = async (data: ExportData): Promise<ExportResult> => {
  try {
    const excelBuffer = convertToExcel(data);
    const timestamp = new Date().toISOString().split('T')[0];
    const fileName = `MySurveyBook_Export_${timestamp}.xlsx`;
    
    console.log('=== EXCEL EXPORT DEBUG ===');
    console.log('Excel Buffer Size:', excelBuffer.byteLength);
    console.log('Categories Count:', data.categories.length);
    console.log('Items Count:', data.items.length);
    console.log('Tabs: Home +', data.categories.length, 'category tabs');
    
    if (Platform.OS === 'android') {
      // Use Downloads directory
      const downloadsPath = RNFS.DownloadDirectoryPath;
      const filePath = `${downloadsPath}/${fileName}`;
      
      console.log('Target Path:', filePath);
      
      // Convert ArrayBuffer to base64 for RNFS
      const base64 = arrayBufferToBase64(excelBuffer);
      
      // Write the file
      await RNFS.writeFile(filePath, base64, 'base64');
      
      // Verify
      const exists = await RNFS.exists(filePath);
      console.log('File Created:', exists);
      
      if (exists) {
        const stat = await RNFS.stat(filePath);
        console.log('File Size:', stat.size, 'bytes');
      }

      return {
        success: true,
        filePath,
        message: `Excel file saved to Downloads: ${fileName}`,
      };
    } else {
      const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
      const base64 = arrayBufferToBase64(excelBuffer);
      await RNFS.writeFile(filePath, base64, 'base64');
      
      return {
        success: true,
        filePath,
        message: `Excel file saved: ${fileName}`,
      };
    }
  } catch (error) {
    console.error('=== EXCEL EXPORT ERROR ===');
    console.error('Error:', error);
    return {
      success: false,
      message: `Export failed: ${error}`,
    };
  }
};

// Helper function to convert ArrayBuffer to base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const binary: string[] = [];
  for (let i = 0; i < bytes.byteLength; i++) {
    binary.push(String.fromCharCode(bytes[i]));
  }
  // Use Buffer for base64 encoding in React Native
  return Buffer.from(binary.join(''), 'binary').toString('base64');
}

// Export data and open share dialog
export const exportToCSV = async (data: ExportData): Promise<void> => {
  try {
    const excelBuffer = convertToExcel(data);
    const timestamp = new Date().toISOString().split('T')[0];
    const fileName = `MySurveyBook_Export_${timestamp}.xlsx`;
    
    console.log('=== SHARE EXCEL EXPORT ===');
    console.log('Excel Buffer Size:', excelBuffer.byteLength);
    
    if (Platform.OS === 'android') {
      // Save to cache directory for sharing
      const cachePath = RNFS.CachesDirectoryPath;
      const filePath = `${cachePath}/${fileName}`;
      
      console.log('Share File Path:', filePath);
      
      // Convert to base64 and write file
      const base64 = arrayBufferToBase64(excelBuffer);
      await RNFS.writeFile(filePath, base64, 'base64');
      
      // Verify
      const exists = await RNFS.exists(filePath);
      console.log('Share File Created:', exists);
      
      if (exists) {
        const stat = await RNFS.stat(filePath);
        console.log('Share File Size:', stat.size);
      }
      
      // Share with proper file URI
      await Share.share(
        {
          title: 'MySurveyBook Export',
          message: `MySurveyBook Excel export with ${data.categories.length} category tabs and ${data.items.length} organisers. Open with Google Sheets or Excel.`,
          url: `file://${filePath}`,
        },
        {
          dialogTitle: 'Share MySurveyBook Excel File',
        }
      );
    } else {
      // iOS
      const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
      const base64 = arrayBufferToBase64(excelBuffer);
      await RNFS.writeFile(filePath, base64, 'base64');
      
      await Share.share(
        {
          title: 'MySurveyBook Export',
          url: filePath,
        },
        {
          dialogTitle: 'Share MySurveyBook Excel File',
        }
      );
    }
  } catch (error) {
    console.error('=== SHARE EXCEL ERROR ===');
    console.error('Error:', error);
    throw error;
  }
};

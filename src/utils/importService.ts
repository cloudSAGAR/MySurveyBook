import RNFS from 'react-native-fs';
import * as XLSX from 'xlsx';
import { Buffer } from 'buffer';
import { SurveyCategory, SurveyItem, ProfileLink } from '../domain/types/survey.types';

export interface ImportResult {
  success: boolean;
  message: string;
  categories?: SurveyCategory[];
  items?: SurveyItem[];
}

// Parse Excel file and extract categories and items
export const parseExcelFile = async (filePath: string): Promise<ImportResult> => {
  try {
    console.log('=== IMPORT DEBUG ===');
    console.log('Reading file:', filePath);

    // Read file as base64
    const fileContent = await RNFS.readFile(filePath, 'base64');
    console.log('File read, size:', fileContent.length);

    // Convert base64 to array buffer using Buffer
    const buffer = Buffer.from(fileContent, 'base64');
    const bytes = new Uint8Array(buffer);

    // Parse Excel workbook
    const workbook = XLSX.read(bytes, { type: 'array' });
    console.log('Workbook sheets:', workbook.SheetNames);

    const categories: SurveyCategory[] = [];
    const items: SurveyItem[] = [];

    // Process each sheet (skip Home sheet)
    workbook.SheetNames.forEach((sheetName) => {
      if (sheetName === 'Home') {
        return; // Skip summary sheet
      }

      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

      if (data.length < 2) {
        return; // No data in sheet
      }

      // Create category
      const categoryId = `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const category: SurveyCategory = {
        id: categoryId,
        name: sheetName,
        createdAt: Date.now(),
      };
      categories.push(category);

      // Parse header row (row 0)
      const headers = data[0];
      const nameIdx = headers.indexOf('Name');
      const contactIdx = headers.indexOf('Contact');
      const locationNameIdx = headers.indexOf('Location Name');
      const locationLinkIdx = headers.indexOf('Location Link');
      const profileLinksIdx = headers.indexOf('Profile Links');
      const priceIdx = headers.indexOf('Price');
      const noteIdx = headers.indexOf('Note');

      // Parse data rows (skip header)
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        if (!row || row.length === 0 || !row[nameIdx]) {
          continue; // Skip empty rows
        }

        // Parse profile links
        const profileLinksStr = row[profileLinksIdx] || '';
        const profileLinks: ProfileLink[] = [];
        
        if (profileLinksStr) {
          const links = profileLinksStr.split(' | ');
          links.forEach((linkStr: string, idx: number) => {
            const parts = linkStr.split(': ');
            if (parts.length === 2) {
              profileLinks.push({
                id: `link_${Date.now()}_${idx}`,
                name: parts[0].trim(),
                url: parts[1].trim(),
              });
            } else if (linkStr.trim()) {
              // Single URL without name
              profileLinks.push({
                id: `link_${Date.now()}_${idx}`,
                name: 'Link',
                url: linkStr.trim(),
              });
            }
          });
        }

        const item: SurveyItem = {
          id: `item_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}`,
          categoryId: categoryId,
          name: row[nameIdx]?.toString() || '',
          contact: row[contactIdx]?.toString() || '',
          locationName: row[locationNameIdx]?.toString() || '',
          locationLink: row[locationLinkIdx]?.toString() || '',
          profileLink: profileLinks.length > 0 ? profileLinks[0].url : '',
          profileLinks: profileLinks,
          price: row[priceIdx]?.toString() || '',
          note: row[noteIdx]?.toString() || '',
          createdAt: Date.now(),
        };

        items.push(item);
      }
    });

    console.log('Parsed categories:', categories.length);
    console.log('Parsed items:', items.length);

    return {
      success: true,
      message: `Successfully imported ${categories.length} categories and ${items.length} organisers`,
      categories,
      items,
    };
  } catch (error) {
    console.error('=== IMPORT ERROR ===');
    console.error('Error:', error);
    return {
      success: false,
      message: `Import failed: ${error}`,
    };
  }
};

// Parse CSV file (simpler format)
export const parseCSVFile = async (filePath: string): Promise<ImportResult> => {
  try {
    console.log('=== CSV IMPORT DEBUG ===');
    console.log('Reading CSV file:', filePath);

    const fileContent = await RNFS.readFile(filePath, 'utf8');
    console.log('CSV content length:', fileContent.length);

    // For CSV, we'll treat it as a single category
    const lines = fileContent.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      return {
        success: false,
        message: 'CSV file is empty or invalid',
      };
    }

    // Create a single category
    const categoryId = `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const category: SurveyCategory = {
      id: categoryId,
      name: 'Imported Data',
      createdAt: Date.now(),
    };

    const items: SurveyItem[] = [];
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));

    const nameIdx = headers.indexOf('Name');
    const contactIdx = headers.indexOf('Contact');
    const locationNameIdx = headers.indexOf('Location Name');
    const locationLinkIdx = headers.indexOf('Location Link');
    const profileLinksIdx = headers.indexOf('Profile Links');
    const priceIdx = headers.indexOf('Price');
    const noteIdx = headers.indexOf('Note');

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      
      if (!values[nameIdx]) continue;

      const item: SurveyItem = {
        id: `item_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}`,
        categoryId: categoryId,
        name: values[nameIdx] || '',
        contact: values[contactIdx] || '',
        locationName: values[locationNameIdx] || '',
        locationLink: values[locationLinkIdx] || '',
        profileLink: values[profileLinksIdx] || '',
        profileLinks: [],
        price: values[priceIdx] || '',
        note: values[noteIdx] || '',
        createdAt: Date.now(),
      };

      items.push(item);
    }

    return {
      success: true,
      message: `Successfully imported ${items.length} organisers`,
      categories: [category],
      items,
    };
  } catch (error) {
    console.error('=== CSV IMPORT ERROR ===');
    console.error('Error:', error);
    return {
      success: false,
      message: `CSV import failed: ${error}`,
    };
  }
};

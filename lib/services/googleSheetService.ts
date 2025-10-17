// Sync Data to Google Sheets
import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

export interface BookingData {
  bookingId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  lineId?: string;
  bookingDate: string;
  seatCount: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
  salesType?: string;
  companyName?: string;
  taxId?: string;
  createdAt: string;
}

export interface GoogleSheetData {
  bookingId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  bookingDate: string;
  seatCount: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

// Initialize Google Sheets API with Service Account
let sheetsClient: any = null;

async function initializeSheetsClient() {
  if (sheetsClient) return sheetsClient;

  try {
    const serviceAccountKeyFile = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
    if (!serviceAccountKeyFile) {
      throw new Error('GOOGLE_SERVICE_ACCOUNT_KEY environment variable is required');
    }

    // Parse service account key (can be file path or JSON string)
    let credentials;
    if (serviceAccountKeyFile.startsWith('{')) {
      // JSON string
      credentials = JSON.parse(serviceAccountKeyFile);
    } else {
      // File path
      const fs = await import('fs');
      const keyFileContent = fs.readFileSync(serviceAccountKeyFile, 'utf8');
      credentials = JSON.parse(keyFileContent);
    }

    const auth = new JWT({
      email: credentials.client_email,
      key: credentials.private_key,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    sheetsClient = google.sheets({ version: 'v4', auth });
    return sheetsClient;
  } catch (error) {
    console.error('Error initializing Google Sheets client:', error);
    throw new Error('Failed to initialize Google Sheets API');
  }
}

/**
 * 🎯 Append a new row of booking data to Google Sheets
 * Maps BookingData to spreadsheet columns and appends to the sheet
 */
async function syncToGoogleSheets(data: BookingData): Promise<void> {
  try {
    const sheets = await initializeSheetsClient();
    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
    
    if (!spreadsheetId) {
      throw new Error('GOOGLE_SPREADSHEET_ID environment variable is required');
    }

    // Map booking data to spreadsheet columns
    const rowData = [
      data.bookingId,           // BOOKING_ID
      data.customerName,        // CUSTOMER_NAME
      data.lineId || '',        // LINE_ID
      data.customerEmail,       // CUSTOMER_EMAIL
      data.customerPhone,       // CUSTOMER_PHONE
      data.bookingDate,         // BOOKING_DATE
      data.seatCount,           // SEAT_COUNT
      data.totalAmount,         // TOTAL_AMOUNT
      data.paymentStatus,       // PAYMENT_STATUS
      data.salesType || 'ONLINE', // SALES_TYPE
      data.companyName || '',   // COMPANY_NAME
      data.taxId || '',         // TAX_ID
      data.bookingStatus,       // BOOKING_STATUS
      data.createdAt           // CREATED_AT
    ];

    // Append the row to the spreadsheet
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Sheet1!A:N', // Adjust range based on your sheet structure
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [rowData]
      }
    });

    console.log('Successfully synced booking to Google Sheets:', {
      bookingId: data.bookingId,
      updatedRange: response.data.updates?.updatedRange
    });

  } catch (error) {
    console.error('Error syncing to Google Sheets:', error);
    throw new Error(`Failed to sync booking ${data.bookingId} to Google Sheets: ${error}`);
  }
}

export async function syncBookingToGoogleSheets(bookingData: GoogleSheetData): Promise<boolean> {
  try {
    // Convert GoogleSheetData to BookingData format
    const data: BookingData = {
      bookingId: bookingData.bookingId,
      customerName: bookingData.customerName,
      customerEmail: bookingData.customerEmail,
      customerPhone: bookingData.customerPhone,
      bookingDate: bookingData.bookingDate,
      seatCount: bookingData.seatCount,
      totalAmount: bookingData.totalAmount,
      paymentStatus: bookingData.paymentStatus,
      bookingStatus: bookingData.status,
      createdAt: bookingData.createdAt
    };

    await syncToGoogleSheets(data);
    return true;
  } catch (error) {
    console.error('Error syncing to Google Sheets:', error);
    return false;
  }
}

export async function updateBookingInGoogleSheets(
  bookingId: string, 
  updateData: Partial<BookingData>
): Promise<boolean> {
  try {
    const sheets = await initializeSheetsClient();
    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
    
    if (!spreadsheetId) {
      throw new Error('GOOGLE_SPREADSHEET_ID environment variable is required');
    }

    // First, find the row with the matching booking ID
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Sheet1!A:A', // Column A contains booking IDs
    });

    const rows = response.data.values || [];
    const rowIndex = rows.findIndex((row: any[]) => row[0] === bookingId);
    
    if (rowIndex === -1) {
      throw new Error(`Booking ID ${bookingId} not found in spreadsheet`);
    }

    // Calculate the actual row number (1-indexed, plus header row)
    const actualRowNumber = rowIndex + 1;
    
    // Update specific columns based on updateData
    const updates: any[] = [];
    
    if (updateData.customerName) {
      updates.push({
        range: `Sheet1!B${actualRowNumber}`,
        values: [[updateData.customerName]]
      });
    }
    
    if (updateData.paymentStatus) {
      updates.push({
        range: `Sheet1!I${actualRowNumber}`,
        values: [[updateData.paymentStatus]]
      });
    }
    
    if (updateData.bookingStatus) {
      updates.push({
        range: `Sheet1!M${actualRowNumber}`,
        values: [[updateData.bookingStatus]]
      });
    }

    // Perform batch update
    if (updates.length > 0) {
      await sheets.spreadsheets.values.batchUpdate({
        spreadsheetId,
        requestBody: {
          valueInputOption: 'RAW',
          data: updates
        }
      });
    }

    console.log('Successfully updated booking in Google Sheets:', { bookingId, updateData });
    return true;
  } catch (error) {
    console.error('Error updating Google Sheets:', error);
    return false;
  }
}

export async function getBookingsFromGoogleSheets(): Promise<BookingData[]> {
  try {
    const sheets = await initializeSheetsClient();
    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
    
    if (!spreadsheetId) {
      throw new Error('GOOGLE_SPREADSHEET_ID environment variable is required');
    }

    // Read all data from the spreadsheet
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Sheet1!A2:N', // Skip header row, read all data columns
    });

    const rows = response.data.values || [];
    
    // Map spreadsheet rows back to BookingData objects
    const bookings: BookingData[] = rows.map((row: any[]) => ({
      bookingId: row[0] || '',
      customerName: row[1] || '',
      lineId: row[2] || undefined,
      customerEmail: row[3] || '',
      customerPhone: row[4] || '',
      bookingDate: row[5] || '',
      seatCount: parseInt(row[6]) || 0,
      totalAmount: parseFloat(row[7]) || 0,
      paymentStatus: row[8] || '',
      salesType: row[9] || undefined,
      companyName: row[10] || undefined,
      taxId: row[11] || undefined,
      bookingStatus: row[12] || '',
      createdAt: row[13] || ''
    }));

    console.log(`Successfully read ${bookings.length} bookings from Google Sheets`);
    return bookings;
  } catch (error) {
    console.error('Error reading from Google Sheets:', error);
    throw new Error('Failed to read from Google Sheets');
  }
}

export async function initializeGoogleSheetsAPI(): Promise<boolean> {
  try {
    const serviceAccountKeyFile = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
    
    if (!serviceAccountKeyFile || !spreadsheetId) {
      throw new Error('Google Sheets configuration missing - ensure GOOGLE_SERVICE_ACCOUNT_KEY and GOOGLE_SPREADSHEET_ID are set');
    }

    // Test the connection by initializing the client
    const sheets = await initializeSheetsClient();
    
    // Test access to the spreadsheet
    await sheets.spreadsheets.get({
      spreadsheetId
    });
    
    console.log('Google Sheets API initialized and tested successfully');
    return true;
  } catch (error) {
    console.error('Error initializing Google Sheets API:', error);
    return false;
  }
}

// Export the main sync function for external use
export { syncToGoogleSheets };
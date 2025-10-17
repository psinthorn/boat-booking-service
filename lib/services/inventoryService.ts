// Deduct Seat Logic (Phase 2) - **Completed**
import { query } from '../db';

export interface InventoryItem {
  id: number;
  name: string;
  totalSeats: number;
  availableSeats: number;
  pricePerSeat: number;
  date: string;
  time: string;
}

export async function getAvailableInventory(): Promise<InventoryItem[]> {
  try {
    const result = await query(
      'SELECT * FROM inventory WHERE available_seats > 0 ORDER BY date, time'
    );
    return result.rows.map((row: any) => ({
      id: row.id,
      name: row.name,
      totalSeats: row.total_seats,
      availableSeats: row.available_seats,
      pricePerSeat: row.price_per_seat,
      date: row.date,
      time: row.time
    }));
  } catch (error) {
    console.error('Error fetching inventory:', error);
    throw new Error('Failed to fetch inventory');
  }
}

export async function deductSeats(inventoryId: number, seatCount: number): Promise<boolean> {
  try {
    const result = await query(
      'UPDATE inventory SET available_seats = available_seats - $1 WHERE id = $2 AND available_seats >= $1 RETURNING *',
      [seatCount, inventoryId]
    );
    
    return (result.rowCount ?? 0) > 0;
  } catch (error) {
    console.error('Error deducting seats:', error);
    throw new Error('Failed to deduct seats');
  }
}

export async function restoreSeats(inventoryId: number, seatCount: number): Promise<boolean> {
  try {
    const result = await query(
      'UPDATE inventory SET available_seats = available_seats + $1 WHERE id = $2',
      [seatCount, inventoryId]
    );
    
    return (result.rowCount ?? 0) > 0;
  } catch (error) {
    console.error('Error restoring seats:', error);
    throw new Error('Failed to restore seats');
  }
}
// Contact service - handles all contact form operations
import { query } from '@/lib/db';
import { 
  ContactSubmission, 
  ValidatedContactSubmission,
  mapToDbFields,
  mapFromDbFields,
  AdminContactResponse
} from '@/lib/types/contact';

export class ContactService {
  
  /**
   * Create a new contact submission
   */
  static async createSubmission(data: ValidatedContactSubmission): Promise<number> {
    try {
      const dbFields = mapToDbFields(data);
      
      const insertQuery = `
        INSERT INTO contact_submissions (
          first_name, last_name, email, phone, tour_interest,
          preferred_date, group_size, message, contact_preference
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        dbFields.first_name,
        dbFields.last_name,
        dbFields.email,
        dbFields.phone,
        dbFields.tour_interest,
        dbFields.preferred_date,
        dbFields.group_size,
        dbFields.message,
        dbFields.contact_preference
      ];

      const result = await query(insertQuery, values);
      
      if (!result || !result.lastInsertRowid) {
        throw new Error('Failed to create contact submission');
      }

      return result.lastInsertRowid as number;
    } catch (error) {
      console.error('Error creating contact submission:', error);
      throw new Error('Failed to save contact submission');
    }
  }

  /**
   * Get a contact submission by ID
   */
  static async getSubmissionById(id: number): Promise<ContactSubmission | null> {
    try {
      const selectQuery = `
        SELECT * FROM contact_submissions 
        WHERE id = ?
      `;

      const result = await query(selectQuery, [id]);
      
      if (!result.rows || result.rows.length === 0) {
        return null;
      }

      return mapFromDbFields(result.rows[0]);
    } catch (error) {
      console.error('Error getting contact submission:', error);
      throw new Error('Failed to retrieve contact submission');
    }
  }

  /**
   * Get all contact submissions with pagination and filtering
   */
  static async getSubmissions(options: {
    page?: number;
    limit?: number;
    status?: 'new' | 'responded' | 'closed';
    tourInterest?: string;
    search?: string;
  } = {}): Promise<{
    submissions: ContactSubmission[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        tourInterest,
        search
      } = options;

      const offset = (page - 1) * limit;
      
      // Build WHERE conditions
      const conditions: string[] = [];
      const params: any[] = [];

      if (status) {
        conditions.push('status = ?');
        params.push(status);
      }

      if (tourInterest) {
        conditions.push('tour_interest = ?');
        params.push(tourInterest);
      }

      if (search) {
        conditions.push(`(
          first_name LIKE ? OR 
          last_name LIKE ? OR 
          email LIKE ? OR 
          message LIKE ?
        )`);
        const searchPattern = `%${search}%`;
        params.push(searchPattern, searchPattern, searchPattern, searchPattern);
      }

      const whereClause = conditions.length > 0 
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total 
        FROM contact_submissions 
        ${whereClause}
      `;
      
      const countResult = await query(countQuery, params);
      const total = countResult.rows[0].total;

      // Get submissions
      const selectQuery = `
        SELECT * FROM contact_submissions 
        ${whereClause}
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
      `;

      const result = await query(selectQuery, [...params, limit, offset]);
      
      const submissions = result.rows.map(mapFromDbFields);
      const totalPages = Math.ceil(total / limit);

      return {
        submissions,
        total,
        page,
        totalPages
      };
    } catch (error) {
      console.error('Error getting contact submissions:', error);
      throw new Error('Failed to retrieve contact submissions');
    }
  }

  /**
   * Update submission status and admin notes
   */
  static async updateSubmission(
    id: number, 
    updates: {
      status?: 'new' | 'responded' | 'closed';
      adminNotes?: string;
      respondedBy?: number;
    }
  ): Promise<boolean> {
    try {
      const updateFields: string[] = [];
      const params: any[] = [];

      if (updates.status) {
        updateFields.push('status = ?');
        params.push(updates.status);
      }

      if (updates.adminNotes !== undefined) {
        updateFields.push('admin_notes = ?');
        params.push(updates.adminNotes);
      }

      if (updates.respondedBy) {
        updateFields.push('responded_by = ?');
        params.push(updates.respondedBy);
        updateFields.push('responded_at = CURRENT_TIMESTAMP');
      }

      if (updateFields.length === 0) {
        return false;
      }

      updateFields.push('updated_at = CURRENT_TIMESTAMP');
      params.push(id);

      const updateQuery = `
        UPDATE contact_submissions 
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `;

      const result = await query(updateQuery, params);
      return result.changes > 0;
    } catch (error) {
      console.error('Error updating contact submission:', error);
      throw new Error('Failed to update contact submission');
    }
  }

  /**
   * Delete a contact submission
   */
  static async deleteSubmission(id: number): Promise<boolean> {
    try {
      const deleteQuery = 'DELETE FROM contact_submissions WHERE id = ?';
      const result = await query(deleteQuery, [id]);
      return result.changes > 0;
    } catch (error) {
      console.error('Error deleting contact submission:', error);
      throw new Error('Failed to delete contact submission');
    }
  }

  /**
   * Get submission statistics
   */
  static async getSubmissionStats(): Promise<{
    total: number;
    new: number;
    responded: number;
    closed: number;
    thisWeek: number;
    thisMonth: number;
    topTours: Array<{ tour: string; count: number }>;
  }> {
    try {
      // Get status counts
      const statusQuery = `
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN status = 'new' THEN 1 END) as new,
          COUNT(CASE WHEN status = 'responded' THEN 1 END) as responded,
          COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed
        FROM contact_submissions
      `;
      
      const statusResult = await query(statusQuery);
      const statusStats = statusResult.rows[0];

      // Get time-based counts
      const timeQuery = `
        SELECT 
          COUNT(CASE 
            WHEN created_at >= date('now', '-7 days') 
            THEN 1 
          END) as this_week,
          COUNT(CASE 
            WHEN created_at >= date('now', 'start of month') 
            THEN 1 
          END) as this_month
        FROM contact_submissions
      `;

      const timeResult = await query(timeQuery);
      const timeStats = timeResult.rows[0];

      // Get top tour interests
      const toursQuery = `
        SELECT 
          tour_interest as tour,
          COUNT(*) as count
        FROM contact_submissions 
        WHERE tour_interest IS NOT NULL
        GROUP BY tour_interest
        ORDER BY count DESC
        LIMIT 5
      `;

      const toursResult = await query(toursQuery);

      return {
        total: statusStats.total,
        new: statusStats.new,
        responded: statusStats.responded,
        closed: statusStats.closed,
        thisWeek: timeStats.this_week,
        thisMonth: timeStats.this_month,
        topTours: toursResult.rows
      };
    } catch (error) {
      console.error('Error getting submission statistics:', error);
      throw new Error('Failed to retrieve submission statistics');
    }
  }
}

export default ContactService;
import { query } from '../db';
import { 
  TourCategory, 
  TourItem, 
  TourSchedulingPattern, 
  TourSchedule,
  TourItemDetail,
  TourSearchFilters,
  TourSearchResponse
} from '../../types/enhanced-tours';

export class EnhancedTourService {
  
  // Tour Categories
  async getAllCategories(): Promise<TourCategory[]> {
    const result = await query(
      'SELECT * FROM tour_categories WHERE is_active = 1 ORDER BY sort_order, name'
    );
    return result.rows;
  }

  async getFeaturedCategories(): Promise<TourCategory[]> {
    const result = await query(
      'SELECT * FROM tour_categories WHERE is_active = 1 AND is_featured = 1 ORDER BY sort_order'
    );
    return result.rows;
  }

  async getCategoryBySlug(slug: string): Promise<TourCategory | null> {
    const result = await query(
      'SELECT * FROM tour_categories WHERE slug = ? AND is_active = 1',
      [slug]
    );
    return result.rows[0] || null;
  }

  async getCategoryById(id: number): Promise<TourCategory | null> {
    const result = await query(
      'SELECT * FROM tour_categories WHERE id = ?',
      [id]
    );
    return result.rows[0] || null;
  }

  // Category CRUD Operations
  async createCategory(data: Partial<TourCategory>): Promise<TourCategory> {
    const {
      name,
      slug,
      title = '',
      meta_description = '',
      keywords = '',
      short_description = '',
      long_description = '',
      image_url = '',
      icon = '',
      sort_order = 0,
      is_active = true,
      is_featured = false
    } = data;

    const result = await query(`
      INSERT INTO tour_categories (
        name, slug, title, meta_description, keywords, short_description, 
        long_description, image_url, icon, sort_order, is_active, is_featured, 
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `, [name, slug, title, meta_description, keywords, short_description, 
        long_description, image_url, icon, sort_order, is_active ? 1 : 0, is_featured ? 1 : 0]);

    const newCategory = await this.getCategoryById(result.insertId);
    if (!newCategory) {
      throw new Error('Failed to create category');
    }
    return newCategory;
  }

  async updateCategory(id: number, data: Partial<TourCategory>): Promise<TourCategory> {
    const {
      name,
      slug,
      title,
      meta_description,
      keywords,
      short_description,
      long_description,
      image_url,
      icon,
      sort_order,
      is_active,
      is_featured
    } = data;

    await query(`
      UPDATE tour_categories 
      SET 
        name = COALESCE(?, name),
        slug = COALESCE(?, slug),
        title = COALESCE(?, title),
        meta_description = COALESCE(?, meta_description),
        keywords = COALESCE(?, keywords),
        short_description = COALESCE(?, short_description),
        long_description = COALESCE(?, long_description),
        image_url = COALESCE(?, image_url),
        icon = COALESCE(?, icon),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active),
        is_featured = COALESCE(?, is_featured),
        updated_at = datetime('now')
      WHERE id = ?
    `, [name, slug, title, meta_description, keywords, short_description, 
        long_description, image_url, icon, sort_order, is_active ? 1 : 0, is_featured ? 1 : 0, id]);

    const updatedCategory = await this.getCategoryById(id);
    if (!updatedCategory) {
      throw new Error('Failed to update category');
    }
    return updatedCategory;
  }

  async deleteCategory(id: number): Promise<void> {
    // Check if category has tours
    const tours = await this.getTourItemsByCategory(id);
    if (tours.length > 0) {
      throw new Error('Cannot delete category with associated tours');
    }

    await query('DELETE FROM tour_categories WHERE id = ?', [id]);
  }

  // Tour Items
  async getAllTourItems(limit?: number): Promise<TourItem[]> {
    const sql = `
      SELECT ti.*, tc.name as category_name, tc.slug as category_slug
      FROM tour_items ti 
      JOIN tour_categories tc ON ti.category_id = tc.id 
      ORDER BY ti.is_featured DESC, ti.sort_order, ti.base_price
      ${limit ? `LIMIT ${limit}` : ''}
    `;
    const result = await query(sql);
    return result.rows;
  }

  async getTourItemsByCategory(categoryId: number): Promise<TourItem[]> {
    const result = await query(`
      SELECT ti.*, tc.name as category_name, tc.slug as category_slug
      FROM tour_items ti 
      JOIN tour_categories tc ON ti.category_id = tc.id 
      WHERE ti.category_id = ? AND ti.is_active = 1 
      ORDER BY ti.is_featured DESC, ti.sort_order, ti.base_price
    `, [categoryId]);
    return result.rows;
  }

  async getFeaturedTourItems(): Promise<TourItem[]> {
    const result = await query(`
      SELECT ti.*, tc.name as category_name, tc.slug as category_slug
      FROM tour_items ti 
      JOIN tour_categories tc ON ti.category_id = tc.id 
      WHERE ti.is_active = 1 AND ti.is_featured = 1 
      ORDER BY ti.sort_order, ti.base_price
    `);
    return result.rows;
  }

  async getTourItemBySlug(slug: string): Promise<TourItemDetail | null> {
    // Get the main tour item
    const itemResult = await query(`
      SELECT ti.*, tc.name as category_name, tc.slug as category_slug, tc.description as category_description
      FROM tour_items ti 
      JOIN tour_categories tc ON ti.category_id = tc.id 
      WHERE ti.slug = ? AND ti.is_active = 1
    `, [slug]);

    if (!itemResult.rows[0]) return null;

    const tourItem = itemResult.rows[0];

    // Get upcoming schedules for this tour
    const schedulesResult = await query(`
      SELECT ts.*, b.name as boat_name
      FROM tour_schedules ts
      JOIN boats b ON ts.boat_id = b.id
      WHERE ts.tour_item_id = ? 
        AND ts.departure_time > datetime('now')
        AND ts.status = 'SCHEDULED'
        AND ts.available_spots > 0
      ORDER BY ts.departure_time
      LIMIT 10
    `, [tourItem.id]);

    // Get recent reviews
    const reviewsResult = await query(`
      SELECT tr.*, c.name as customer_name
      FROM tour_reviews tr
      LEFT JOIN customers c ON tr.customer_id = c.id
      WHERE tr.tour_item_id = ?
      ORDER BY tr.created_at DESC
      LIMIT 5
    `, [tourItem.id]);

    // Get FAQs
    const faqsResult = await query(`
      SELECT * FROM tour_faqs 
      WHERE tour_item_id = ? OR (tour_item_id IS NULL AND category_id = ?)
      ORDER BY is_featured DESC, sort_order
    `, [tourItem.id, tourItem.category_id]);

    // Get related tours (same category, different tours)
    const relatedResult = await query(`
      SELECT ti.*, tc.name as category_name
      FROM tour_items ti 
      JOIN tour_categories tc ON ti.category_id = tc.id 
      WHERE ti.category_id = ? AND ti.id != ? AND ti.is_active = 1 
      ORDER BY ti.is_featured DESC, ti.average_rating DESC
      LIMIT 3
    `, [tourItem.category_id, tourItem.id]);

    return {
      ...tourItem,
      upcoming_schedules: schedulesResult.rows,
      recent_reviews: reviewsResult.rows,
      faqs: faqsResult.rows,
      related_tours: relatedResult.rows,
      category: {
        id: tourItem.category_id,
        name: tourItem.category_name,
        slug: tourItem.category_slug,
        description: tourItem.category_description
      }
    };
  }

  // Tour Schedules with enhanced queries
  async getUpcomingSchedules(limit: number = 6): Promise<TourSchedule[]> {
    const result = await query(`
      SELECT 
        ts.*,
        ti.name as tour_name,
        ti.slug as tour_slug,
        ti.featured_image,
        ti.short_description,
        ti.duration_minutes,
        b.name as boat_name,
        tc.name as category_name,
        tc.slug as category_slug,
        CASE WHEN ts.scheduling_pattern_id IS NOT NULL THEN 1 ELSE 0 END as is_recurring
      FROM tour_schedules ts
      JOIN tour_items ti ON ts.tour_item_id = ti.id
      JOIN tour_categories tc ON ti.category_id = tc.id
      JOIN boats b ON ts.boat_id = b.id
      WHERE ts.departure_time > datetime('now')
        AND ts.status = 'SCHEDULED'
        AND ts.available_spots > 0
        AND ti.is_active = 1
      ORDER BY ts.departure_time
      LIMIT ?
    `, [limit]);
    return result.rows;
  }

  async getSchedulesByDateRange(startDate: string, endDate: string, tourItemId?: number): Promise<TourSchedule[]> {
    let sql = `
      SELECT 
        ts.*,
        ti.name as tour_name,
        ti.slug as tour_slug,
        ti.featured_image,
        b.name as boat_name,
        tc.name as category_name
      FROM tour_schedules ts
      JOIN tour_items ti ON ts.tour_item_id = ti.id
      JOIN tour_categories tc ON ti.category_id = tc.id
      JOIN boats b ON ts.boat_id = b.id
      WHERE DATE(ts.departure_time) BETWEEN ? AND ?
        AND ts.status = 'SCHEDULED'
        AND ts.available_spots > 0
        AND ti.is_active = 1
    `;
    
    const params = [startDate, endDate];
    
    if (tourItemId) {
      sql += ' AND ts.tour_item_id = ?';
      params.push(tourItemId.toString());
    }
    
    sql += ' ORDER BY ts.departure_time';
    
    const result = await query(sql, params);
    return result.rows;
  }

  // Search functionality
  async searchTours(filters: TourSearchFilters): Promise<TourSearchResponse> {
    let sql = `
      SELECT 
        ti.*,
        tc.name as category_name,
        tc.slug as category_slug,
        COUNT(DISTINCT ts.id) as available_schedules
      FROM tour_items ti
      JOIN tour_categories tc ON ti.category_id = tc.id
      LEFT JOIN tour_schedules ts ON ti.id = ts.tour_item_id 
        AND ts.departure_time > datetime('now')
        AND ts.status = 'SCHEDULED'
        AND ts.available_spots > 0
      WHERE ti.is_active = 1
    `;
    
    const params: any[] = [];
    
    // Apply filters
    if (filters.category_id) {
      sql += ' AND ti.category_id = ?';
      params.push(filters.category_id);
    }
    
    if (filters.price_min) {
      sql += ' AND ti.base_price >= ?';
      params.push(filters.price_min);
    }
    
    if (filters.price_max) {
      sql += ' AND ti.base_price <= ?';
      params.push(filters.price_max);
    }
    
    if (filters.duration_min) {
      sql += ' AND ti.duration_minutes >= ?';
      params.push(filters.duration_min);
    }
    
    if (filters.duration_max) {
      sql += ' AND ti.duration_minutes <= ?';
      params.push(filters.duration_max);
    }
    
    if (filters.featured_only) {
      sql += ' AND ti.is_featured = 1';
    }
    
    if (filters.bestseller_only) {
      sql += ' AND ti.is_bestseller = 1';
    }
    
    if (filters.instant_confirmation) {
      sql += ' AND ti.instant_confirmation = 1';
    }
    
    if (filters.available_date) {
      sql += ` AND EXISTS (
        SELECT 1 FROM tour_schedules ts2 
        WHERE ts2.tour_item_id = ti.id 
          AND DATE(ts2.departure_time) = ?
          AND ts2.status = 'SCHEDULED'
          AND ts2.available_spots > 0
      )`;
      params.push(filters.available_date);
    }
    
    sql += ' GROUP BY ti.id ORDER BY ti.is_featured DESC, ti.average_rating DESC, ti.base_price';
    
    const result = await query(sql, params);
    
    // Get filter metadata
    const categoriesResult = await query(`
      SELECT tc.id, tc.name, COUNT(ti.id) as count
      FROM tour_categories tc
      LEFT JOIN tour_items ti ON tc.id = ti.category_id AND ti.is_active = 1
      WHERE tc.is_active = 1
      GROUP BY tc.id, tc.name
      ORDER BY tc.sort_order
    `);
    
    const priceRangeResult = await query(`
      SELECT MIN(base_price) as min_price, MAX(base_price) as max_price
      FROM tour_items
      WHERE is_active = 1
    `);
    
    return {
      tours: result.rows,
      filters: {
        categories: categoriesResult.rows,
        price_range: priceRangeResult.rows[0] || { min_price: 0, max_price: 5000 },
        duration_range: { min: 60, max: 480 },
        available_tags: []
      },
      total: result.rows.length,
      page: 1,
      per_page: result.rows.length,
      has_more: false
    };
  }

  // Tour Item CRUD operations
  async createTourItem(data: Partial<TourItem>): Promise<TourItem> {
    const {
      category_id,
      name,
      slug,
      title = '',
      meta_description = '',
      keywords = '',
      tags = '',
      short_description,
      long_description = '',
      highlights = '[]',
      itinerary = '',
      meeting_point = '',
      pickup_locations = '[]',
      base_price,
      duration_minutes,
      activity_duration_minutes = duration_minutes,
      max_capacity,
      min_capacity,
      age_requirement = '',
      fitness_level = 'ANY',
      departure_location = '',
      destination_locations = '[]',
      seasonal_availability = '',
      best_time_to_visit = '',
      weather_dependency = false,
      certifications = '[]',
      awards = '[]',
      difficulty_rating = 1,
      advance_booking_required = 24,
      instant_confirmation = true,
      group_discount_available = false,
      private_option_available = false,
      is_active = true,
      is_featured = false,
      is_bestseller = false,
      is_new = true,
      sort_order = 0
    } = data;

    const result = await query(`
      INSERT INTO tour_items (
        category_id, name, slug, title, meta_description, keywords, tags,
        short_description, long_description, highlights, itinerary, meeting_point,
        pickup_locations, base_price, duration_minutes, activity_duration_minutes,
        max_capacity, min_capacity, age_requirement, fitness_level,
        departure_location, destination_locations, seasonal_availability,
        best_time_to_visit, weather_dependency, certifications, awards,
        difficulty_rating, advance_booking_required, instant_confirmation,
        group_discount_available, private_option_available, is_active,
        is_featured, is_bestseller, is_new, sort_order, view_count,
        booking_count, average_rating, review_count, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0,
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `, [
      category_id, name, slug, title, meta_description, keywords, tags,
      short_description, long_description, highlights, itinerary, meeting_point,
      pickup_locations, base_price, duration_minutes, activity_duration_minutes,
      max_capacity, min_capacity, age_requirement, fitness_level,
      departure_location, destination_locations, seasonal_availability,
      best_time_to_visit, weather_dependency ? 1 : 0, certifications, awards,
      difficulty_rating, advance_booking_required, instant_confirmation ? 1 : 0,
      group_discount_available ? 1 : 0, private_option_available ? 1 : 0,
      is_active ? 1 : 0, is_featured ? 1 : 0, is_bestseller ? 1 : 0,
      is_new ? 1 : 0, sort_order
    ]);

    // Fetch the created tour item
    const createdItem = await this.getTourItemById(result.lastID);
    if (!createdItem) {
      throw new Error('Failed to retrieve created tour item');
    }

    return createdItem;
  }

  async updateTourItem(id: number, data: Partial<TourItem>): Promise<TourItem | null> {
    const updateFields = [];
    const updateValues = [];

    // Build dynamic update query
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at') {
        updateFields.push(`${key} = ?`);
        updateValues.push(value);
      }
    });

    if (updateFields.length === 0) {
      throw new Error('No fields to update');
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    updateValues.push(id);

    const result = await query(`
      UPDATE tour_items 
      SET ${updateFields.join(', ')}
      WHERE id = ?
    `, updateValues);

    if (result.changes === 0) {
      return null;
    }

    return await this.getTourItemById(id);
  }

  async deleteTourItem(id: number): Promise<boolean> {
    const result = await query('DELETE FROM tour_items WHERE id = ?', [id]);
    return result.changes > 0;
  }

  // Analytics and performance
  async incrementViewCount(tourItemId: number): Promise<void> {
    await query(
      'UPDATE tour_items SET view_count = view_count + 1 WHERE id = ?',
      [tourItemId]
    );
  }

  async updateBookingCount(tourItemId: number): Promise<void> {
    const result = await query(`
      SELECT COUNT(*) as booking_count
      FROM bookings b
      JOIN tour_schedules ts ON b.tour_schedule_id = ts.id
      WHERE ts.tour_item_id = ?
    `, [tourItemId]);
    
    const bookingCount = result.rows[0]?.booking_count || 0;
    
    await query(
      'UPDATE tour_items SET booking_count = ? WHERE id = ?',
      [bookingCount, tourItemId]
    );
  }

  async updateAverageRating(tourItemId: number): Promise<void> {
    const result = await query(`
      SELECT AVG(rating) as avg_rating, COUNT(*) as review_count
      FROM tour_reviews
      WHERE tour_item_id = ?
    `, [tourItemId]);
    
    const { avg_rating, review_count } = result.rows[0] || { avg_rating: 0, review_count: 0 };
    
    await query(
      'UPDATE tour_items SET average_rating = ?, review_count = ? WHERE id = ?',
      [avg_rating || 0, review_count || 0, tourItemId]
    );
  }

  // Tour Scheduling Patterns
  async getAllSchedulingPatterns(): Promise<TourSchedulingPattern[]> {
    const result = await query(
      'SELECT * FROM tour_scheduling_patterns WHERE is_active = 1 ORDER BY created_at DESC'
    );
    return result.rows;
  }

  async getSchedulingPatternsByTourItem(tourItemId: number): Promise<TourSchedulingPattern[]> {
    const result = await query(`
      SELECT tsp.* 
      FROM tour_scheduling_patterns tsp
      JOIN tour_schedules ts ON tsp.id = ts.pattern_id
      WHERE ts.tour_item_id = ? AND tsp.is_active = 1
      GROUP BY tsp.id
      ORDER BY tsp.created_at DESC
    `, [tourItemId]);
    return result.rows;
  }

  // Tour Schedules by Tour Item
  async getSchedulesByTourItem(tourItemId: number): Promise<TourSchedule[]> {
    const result = await query(`
      SELECT 
        ts.*,
        ti.name as tour_name,
        b.name as boat_name,
        b.capacity as boat_capacity,
        tsp.name as pattern_name
      FROM tour_schedules ts
      JOIN tour_items ti ON ts.tour_item_id = ti.id
      JOIN boats b ON ts.boat_id = b.id
      LEFT JOIN tour_scheduling_patterns tsp ON ts.pattern_id = tsp.id
      WHERE ts.tour_item_id = ? AND ts.is_active = 1
      ORDER BY ts.departure_datetime ASC
    `, [tourItemId]);
    return result.rows;
  }
}

export const enhancedTourService = new EnhancedTourService();
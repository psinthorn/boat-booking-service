// Contact form types and validation schemas
import { z } from 'zod';

// Contact form submission interface
export interface ContactSubmission {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  tourInterest?: string;
  preferredDate?: string;
  groupSize?: string;
  message: string;
  contactPreference: 'email' | 'phone';
  status?: 'new' | 'responded' | 'closed';
  adminNotes?: string;
  respondedBy?: number;
  respondedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Zod validation schema for contact form submission
export const ContactSubmissionSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(100, 'First name must be less than 100 characters')
    .trim(),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(100, 'Last name must be less than 100 characters')
    .trim(),
  email: z
    .string()
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters')
    .toLowerCase()
    .trim(),
  phone: z
    .string()
    .max(20, 'Phone number must be less than 20 characters')
    .optional()
    .transform(val => val || undefined),
  tourInterest: z
    .string()
    .max(100, 'Tour interest must be less than 100 characters')
    .optional()
    .transform(val => val || undefined),
  preferredDate: z
    .string()
    .optional()
    .refine((date) => {
      if (!date) return true;
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return selectedDate >= today;
    }, 'Preferred date must be today or in the future')
    .transform(val => val || undefined),
  groupSize: z
    .string()
    .max(20, 'Group size must be less than 20 characters')
    .optional()
    .transform(val => val || undefined),
  message: z
    .string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be less than 2000 characters')
    .trim(),
  contactPreference: z
    .enum(['email', 'phone'])
    .default('email'),
});

// Type for validated form data
export type ValidatedContactSubmission = z.infer<typeof ContactSubmissionSchema>;

// Response types
export interface ContactSubmissionResponse {
  success: boolean;
  message: string;
  submissionId?: number;
  error?: string;
}

// Admin response interface
export interface AdminContactResponse {
  id: number;
  adminNotes: string;
  status: 'new' | 'responded' | 'closed';
}

// Email template data interface
export interface ContactEmailData {
  customerName: string;
  customerEmail: string;
  tourInterest?: string;
  preferredDate?: string;
  groupSize?: string;
  message: string;
  phone?: string;
  contactPreference: string;
  submissionId: number;
  submittedAt: string;
}

// Tour options for the form
export const TOUR_OPTIONS = [
  { value: 'sunset', label: 'Sunset Island Adventure' },
  { value: 'fishing', label: 'Deep Sea Fishing Expedition' },
  { value: 'reef', label: 'Coral Reef Discovery' },
  { value: 'private', label: 'Private Luxury Charter' },
  { value: 'dolphin', label: 'Dolphin Watching Safari' },
  { value: 'island', label: 'Adventure Island Hopping' },
  { value: 'custom', label: 'Custom Tour' },
] as const;

// Group size options
export const GROUP_SIZE_OPTIONS = [
  { value: '1-2', label: '1-2 people' },
  { value: '3-4', label: '3-4 people' },
  { value: '5-8', label: '5-8 people' },
  { value: '9-12', label: '9-12 people' },
  { value: '13+', label: '13+ people' },
] as const;

// Validation helper functions
export function validateContactSubmission(data: unknown): ValidatedContactSubmission {
  return ContactSubmissionSchema.parse(data);
}

export function isValidContactSubmission(data: unknown): data is ValidatedContactSubmission {
  try {
    ContactSubmissionSchema.parse(data);
    return true;
  } catch {
    return false;
  }
}

// Database field mapping (camelCase to snake_case)
export function mapToDbFields(data: ValidatedContactSubmission) {
  return {
    first_name: data.firstName,
    last_name: data.lastName,
    email: data.email,
    phone: data.phone,
    tour_interest: data.tourInterest,
    preferred_date: data.preferredDate,
    group_size: data.groupSize,
    message: data.message,
    contact_preference: data.contactPreference,
  };
}

// Map from database fields to camelCase
export function mapFromDbFields(dbData: any): ContactSubmission {
  return {
    id: dbData.id,
    firstName: dbData.first_name,
    lastName: dbData.last_name,
    email: dbData.email,
    phone: dbData.phone,
    tourInterest: dbData.tour_interest,
    preferredDate: dbData.preferred_date,
    groupSize: dbData.group_size,
    message: dbData.message,
    contactPreference: dbData.contact_preference,
    status: dbData.status,
    adminNotes: dbData.admin_notes,
    respondedBy: dbData.responded_by,
    respondedAt: dbData.responded_at,
    createdAt: dbData.created_at,
    updatedAt: dbData.updated_at,
  };
}
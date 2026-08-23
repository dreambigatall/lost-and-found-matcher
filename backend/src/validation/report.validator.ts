import { z } from 'zod';

export const createReportSchema = z.object({
  type: z.enum(['lost', 'found'], {
    errorMap: () => ({ message: "Report type must be either 'lost' or 'found'" })
  }),
  item_name: z.string().trim().max(100, 'Item name cannot exceed 100 characters').optional().or(z.literal('')),
  category: z.string().trim().max(50, 'Category cannot exceed 50 characters').optional().or(z.literal('')),
  description: z.string({
    required_error: 'Description is required'
  }).trim().min(5, 'Description must be at least 5 characters long').max(2000, 'Description cannot exceed 2000 characters'),
  color: z.string().trim().max(50, 'Color cannot exceed 50 characters').nullish(),
  brand: z.string().trim().max(100, 'Brand cannot exceed 100 characters').nullish(),
  location: z.string().trim().max(200, 'Location cannot exceed 200 characters').nullish(),
  event_date: z.string({
    required_error: 'Event date is required'
  }).regex(/^\d{4}-\d{2}-\d{2}$/, 'Event date must be in YYYY-MM-DD format')
    .refine((dateStr) => {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return false;
      // Date should not be in the far future (allow 1 day buffer for timezones)
      const now = new Date();
      now.setDate(now.getDate() + 1);
      return date <= now;
    }, { message: 'Event date cannot be in the future' }),
  time_period: z.enum(['morning', 'afternoon', 'evening', 'night', 'unknown']).optional().default('unknown'),
  distinctive_details: z.string().trim().max(500, 'Distinctive details cannot exceed 500 characters').nullish(),
  contact_info: z.string().trim().max(200, 'Contact information cannot exceed 200 characters').nullish(),
  status: z.enum(['open', 'matched', 'resolved', 'closed']).optional().default('open')
}).refine((data) => {
  const hasItemName = Boolean(data.item_name && data.item_name.trim().length > 0);
  const hasCategory = Boolean(data.category && data.category.trim().length > 0);
  return hasItemName || hasCategory;
}, {
  message: 'Please provide either an item name or an item category',
  path: ['item_name']
});

export const updateReportStatusSchema = z.object({
  status: z.enum(['open', 'matched', 'resolved', 'closed'], {
    errorMap: () => ({ message: "Status must be 'open', 'matched', 'resolved', or 'closed'" })
  })
});

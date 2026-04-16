import { z } from 'zod';

export const categorySch = z.object({
  name: z.string().min(1, 'Category name is required').trim(),
});

export const surveyItemSchema = z.object({
  name: z.string().min(1, 'Organiser name is required').trim(),
  contact: z.string().optional(),
  locationName: z.string().optional(),
  locationLink: z.string().url('Invalid URL').optional().or(z.literal('')),
  profileLink: z.string().url('Invalid URL').optional().or(z.literal('')),
  price: z.string().optional(),
  note: z.string().optional(),
});

export type CategoryFormData = z.infer<typeof categorySch>;
export type SurveyItemFormData = z.infer<typeof surveyItemSchema>;

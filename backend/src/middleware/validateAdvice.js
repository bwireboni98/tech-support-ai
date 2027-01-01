import { z } from 'zod';
import { HttpError } from '../utils/httpError.js';

const askContextSchema = z.object({
  work_type: z.string().trim().min(1).max(120).optional(),
  company_preference: z.string().trim().min(1).max(120).optional(),
  budget: z.number().positive().max(1_000_000_000).optional(),
  currency: z.string().trim().min(2).max(10).optional(),
  device_category: z.string().trim().min(1).max(80).optional(),
  region: z.string().trim().min(1).max(100).optional()
}).strict();

const askSchema = z.object({
  question: z
    .string({ required_error: 'question is required.' })
    .trim()
    .min(2, 'question must be at least 2 characters.')
    .max(5000, 'question must not exceed 5000 characters.'),
  conversation_uuid: z
    .string()
    .uuid('conversation_uuid must be a valid UUID.')
    .nullable()
    .optional(),
  context: askContextSchema.optional()
});

const uuidParamSchema = z.object({
  uuid: z.string().uuid('Invalid conversation UUID format.')
});

export function validateAskRequest(req, _res, next) {
  const parsed = askSchema.safeParse(req.body);
  if (!parsed.success) {
    return next(
      new HttpError(400, 'Validation failed.', parsed.error.flatten().fieldErrors)
    );
  }

  req.validatedBody = parsed.data;
  return next();
}

export function validateHistoryParams(req, _res, next) {
  const parsed = uuidParamSchema.safeParse(req.params);
  if (!parsed.success) {
    return next(new HttpError(400, 'Invalid conversation UUID format.'));
  }

  req.validatedParams = parsed.data;
  return next();
}

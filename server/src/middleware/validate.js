import { HttpError } from '../utils/HttpError.js';

// Replaces req.body with the cleaned data, dropping any unknown fields.
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) {
        const field = issue.path.join('.');
        fields[field] ??= issue.message;
      }
      throw new HttpError(400, 'Please check the highlighted fields', fields);
    }

    req.body = result.data;
    next();
  };
}

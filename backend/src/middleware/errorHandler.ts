import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError, sendError } from '../utils/apiResponse';
import { isProd } from '../config/env';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode, err.code, err.details);
    return;
  }

  if (err instanceof ZodError) {
    sendError(res, 'Validation failed', 400, 'VALIDATION_ERROR', err.flatten().fieldErrors);
    return;
  }

  const errorObj = err as { code?: string; message?: string };
  if (errorObj?.code === 'P2002') {
    sendError(res, 'A record with this unique value already exists', 409, 'DUPLICATE_ENTRY');
    return;
  }
  if (errorObj?.code === 'P2025') {
    sendError(res, 'Requested resource was not found', 404, 'NOT_FOUND');
    return;
  }

  if (!isProd) {
    console.error('[API Error]', err);
  }
  sendError(res, isProd ? 'Internal server error' : errorObj?.message || 'Internal server error', 500, 'INTERNAL_ERROR');
}

export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, 'API endpoint not found', 404, 'ROUTE_NOT_FOUND');
}

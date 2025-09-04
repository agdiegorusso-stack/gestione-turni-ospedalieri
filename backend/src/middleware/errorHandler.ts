import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export class AppError extends Error {
    public statusCode: number;
    public isOperational: boolean;

    constructor(message: string, statusCode: number = 500) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

export const errorHandler = (
    error: Error | AppError,
    req: Request,
    res: Response<ApiResponse>,
    next: NextFunction
): void => {
    let statusCode = 500;
    let message = 'Si è verificato un errore interno del server';

    if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
    } else if (error.name === 'ValidationError') {
        statusCode = 400;
        message = 'Dati non validi';
    } else if (error.name === 'CastError') {
        statusCode = 400;
        message = 'Formato ID non valido';
    }

    // Log error for debugging
    console.error(`[${new Date().toISOString()}] ERROR:`, {
        message: error.message,
        stack: error.stack,
        url: req.originalUrl,
        method: req.method,
        ip: req.ip
    });

    res.status(statusCode).json({
        success: false,
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
};

export const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

export const notFoundHandler = (req: Request, res: Response): void => {
    res.status(404).json({
        success: false,
        error: `Route ${req.originalUrl} non trovata`
    });
};

// Request logging middleware
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
};

// Rate limiting middleware (simple in-memory implementation)
export const rateLimiter = (maxRequests: number, windowMs: number) => {
    const clients = new Map();
    
    return (req: Request, res: Response, next: NextFunction) => {
        const clientId = req.ip;
        const now = Date.now();
        
        if (!clients.has(clientId)) {
            clients.set(clientId, { requests: 1, resetTime: now + windowMs });
            return next();
        }
        
        const client = clients.get(clientId);
        
        if (now > client.resetTime) {
            client.requests = 1;
            client.resetTime = now + windowMs;
            return next();
        }
        
        if (client.requests >= maxRequests) {
            return res.status(429).json({
                success: false,
                error: 'Troppo richieste. Riprova più tardi.'
            });
        }
        
        client.requests++;
        next();
    };
};

// CORS configuration
export const corsConfig = {
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};
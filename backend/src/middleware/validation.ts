import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';
import { StaffRole, ContractType, Location, ShiftTime } from '../types';

export const validateStaffUpdate = (req: Request, res: Response, next: NextFunction): void => {
    const { role, contract, teamIds, phone, email, hasLaw104, specialRules, unavailableShiftCodes, nightSquad } = req.body;

    if (role && !Object.values(StaffRole).includes(role)) {
        throw new AppError('Ruolo staff non valido', 400);
    }

    if (contract && !Object.values(ContractType).includes(contract)) {
        throw new AppError('Tipo contratto non valido', 400);
    }

    if (teamIds && !Array.isArray(teamIds)) {
        throw new AppError('teamIds deve essere un array', 400);
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new AppError('Formato email non valido', 400);
    }

    if (phone && !/^\+?[\d\s\-\(\)]+$/.test(phone)) {
        throw new AppError('Formato telefono non valido', 400);
    }

    if (hasLaw104 !== undefined && typeof hasLaw104 !== 'boolean') {
        throw new AppError('hasLaw104 deve essere un valore booleano', 400);
    }

    if (unavailableShiftCodes && !Array.isArray(unavailableShiftCodes)) {
        throw new AppError('unavailableShiftCodes deve essere un array', 400);
    }

    if (nightSquad !== undefined && (typeof nightSquad !== 'number' || nightSquad < 1 || nightSquad > 5)) {
        throw new AppError('nightSquad deve essere un numero tra 1 e 5', 400);
    }

    next();
};

export const validateTeam = (req: Request, res: Response, next: NextFunction): void => {
    const { name, locations, allowedShiftCodes } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
        throw new AppError('Nome team richiesto e non vuoto', 400);
    }

    if (!locations || !Array.isArray(locations) || locations.length === 0) {
        throw new AppError('Almeno una location è richiesta', 400);
    }

    for (const location of locations) {
        if (!Object.values(Location).includes(location)) {
            throw new AppError(`Location non valida: ${location}`, 400);
        }
    }

    if (allowedShiftCodes && !Array.isArray(allowedShiftCodes)) {
        throw new AppError('allowedShiftCodes deve essere un array', 400);
    }

    next();
};

export const validateShiftDefinition = (req: Request, res: Response, next: NextFunction): void => {
    const { code, description, location, time, color, textColor, roles } = req.body;

    if (!code || typeof code !== 'string' || code.trim().length === 0) {
        throw new AppError('Codice turno richiesto e non vuoto', 400);
    }

    if (!description || typeof description !== 'string' || description.trim().length === 0) {
        throw new AppError('Descrizione turno richiesta e non vuota', 400);
    }

    if (!location || !Object.values(Location).includes(location)) {
        throw new AppError('Location valida richiesta', 400);
    }

    if (!time || !Object.values(ShiftTime).includes(time)) {
        throw new AppError('ShiftTime valido richiesto', 400);
    }

    if (!color || typeof color !== 'string') {
        throw new AppError('Colore richiesto', 400);
    }

    if (!textColor || typeof textColor !== 'string') {
        throw new AppError('Colore testo richiesto', 400);
    }

    if (!roles || !Array.isArray(roles) || roles.length === 0) {
        throw new AppError('Almeno un ruolo è richiesto', 400);
    }

    for (const role of roles) {
        if (!Object.values(StaffRole).includes(role)) {
            throw new AppError(`Ruolo non valido: ${role}`, 400);
        }
    }

    next();
};

export const validateScheduledShift = (req: Request, res: Response, next: NextFunction): void => {
    const { staffId, date, shiftCode, isUncovered, originalStaffId, notes } = req.body;

    if (!staffId || typeof staffId !== 'string') {
        throw new AppError('staffId richiesto', 400);
    }

    if (!date || typeof date !== 'string') {
        throw new AppError('Data richiesta', 400);
    }

    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new AppError('Formato data non valido (richiesto YYYY-MM-DD)', 400);
    }

    const dateObj = new Date(date + 'T00:00:00Z');
    if (isNaN(dateObj.getTime())) {
        throw new AppError('Data non valida', 400);
    }

    if (!shiftCode || typeof shiftCode !== 'string') {
        throw new AppError('shiftCode richiesto', 400);
    }

    if (isUncovered !== undefined && typeof isUncovered !== 'boolean') {
        throw new AppError('isUncovered deve essere un valore booleano', 400);
    }

    if (originalStaffId !== undefined && typeof originalStaffId !== 'string') {
        throw new AppError('originalStaffId deve essere una stringa', 400);
    }

    if (notes !== undefined && typeof notes !== 'string') {
        throw new AppError('notes deve essere una stringa', 400);
    }

    next();
};

export const validateScheduleOverwrite = (req: Request, res: Response, next: NextFunction): void => {
    const { shifts, targetMonth, affectedStaffIds } = req.body;

    if (!shifts || !Array.isArray(shifts)) {
        throw new AppError('Array shifts richiesto', 400);
    }

    if (!targetMonth || typeof targetMonth !== 'string') {
        throw new AppError('targetMonth richiesto', 400);
    }

    // Validate month format (YYYY-MM)
    if (!/^\d{4}-\d{2}$/.test(targetMonth)) {
        throw new AppError('Formato targetMonth non valido (richiesto YYYY-MM)', 400);
    }

    if (affectedStaffIds && !Array.isArray(affectedStaffIds)) {
        throw new AppError('affectedStaffIds deve essere un array', 400);
    }

    // Validate each shift in the array
    for (let i = 0; i < shifts.length; i++) {
        const shift = shifts[i];
        if (!shift.id || !shift.staffId || !shift.date || !shift.shiftCode) {
            throw new AppError(`Shift all'indice ${i} non valido: campi richiesti mancanti`, 400);
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(shift.date)) {
            throw new AppError(`Shift all'indice ${i}: formato data non valido`, 400);
        }

        // Verify the date belongs to the target month
        if (!shift.date.startsWith(targetMonth)) {
            throw new AppError(`Shift all'indice ${i}: data non appartiene al mese target`, 400);
        }
    }

    next();
};

// Additional validation helpers used by api.ts
export const validateRequired = (fields: string[]) => (req: Request, res: Response, next: NextFunction) => {
    for (const field of fields) {
        if (!req.body[field] || (typeof req.body[field] === 'string' && req.body[field].trim() === '')) {
            throw new AppError(`Campo richiesto mancante: ${field}`, 400);
        }
    }
    next();
};

export const validateDateFormat = (field: string) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw new AppError(`Formato data non valido per ${field} (richiesto YYYY-MM-DD)`, 400);
    }
    next();
};

export const validateMonthFormat = (field: string) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (value && !/^\d{4}-\d{2}$/.test(value)) {
        throw new AppError(`Formato mese non valido per ${field} (richiesto YYYY-MM)`, 400);
    }
    next();
};

export const validateEmail = (field: string) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw new AppError(`Formato email non valido per ${field}`, 400);
    }
    next();
};

export const validateStaffRole = (field: string) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (value && !Object.values(StaffRole).includes(value)) {
        throw new AppError(`Ruolo staff non valido per ${field}`, 400);
    }
    next();
};

export const validateContractType = (field: string) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (value && !Object.values(ContractType).includes(value)) {
        throw new AppError(`Tipo contratto non valido per ${field}`, 400);
    }
    next();
};

export const validateLocation = (field: string) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (value && !Object.values(Location).includes(value)) {
        throw new AppError(`Location non valida per ${field}`, 400);
    }
    next();
};

export const validateShiftTime = (field: string) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (value && !Object.values(ShiftTime).includes(value)) {
        throw new AppError(`ShiftTime non valido per ${field}`, 400);
    }
    next();
};

export const validateNightSquad = (field: string) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (value !== undefined && (typeof value !== 'number' || value < 1 || value > 5)) {
        throw new AppError(`nightSquad deve essere un numero tra 1 e 5 per ${field}`, 400);
    }
    next();
};

export const validatePassword = (field: string) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (value && (typeof value !== 'string' || value.length < 6)) {
        throw new AppError(`Password deve essere almeno 6 caratteri per ${field}`, 400);
    }
    next();
};

export const validateArray = (field: string, required: boolean = false) => (req: Request, res: Response, next: NextFunction) => {
    const value = req.body[field];
    if (required && (!value || !Array.isArray(value))) {
        throw new AppError(`Campo ${field} deve essere un array`, 400);
    }
    if (value && !Array.isArray(value)) {
        throw new AppError(`Campo ${field} deve essere un array`, 400);
    }
    next();
};
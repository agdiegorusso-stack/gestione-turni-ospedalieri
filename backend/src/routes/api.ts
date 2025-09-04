
import { Router, Request, Response } from 'express';
import { 
  mockStaff, 
  mockTeams, 
  mockShiftDefinitions, 
  mockScheduledShifts,
  mockAbsences,
  setMockScheduledShifts,
  setMockAbsences 
} from '../data/mockData';
import { Staff, Team, ShiftDefinition, ScheduledShift, Absence } from '../types';
import { 
  validateRequired, 
  validateDateFormat, 
  validateMonthFormat,
  validateEmail,
  validateStaffRole,
  validateContractType,
  validateLocation,
  validateShiftTime,
  validateNightSquad,
  validatePassword,
  validateArray
} from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// Endpoint to get all staff members
router.get('/staff', (req, res) => {
    // In a real app, you would not send passwords to the client.
    // We'll filter them out here.
    const staffWithoutPasswords = mockStaff.map(({ password, ...rest }) => rest);
    res.json(staffWithoutPasswords);
});

// Endpoint to get all teams
router.get('/teams', (req, res) => {
    res.json(mockTeams);
});

// Endpoint to get all shift definitions
router.get('/shift-definitions', (req, res) => {
  res.json(mockShiftDefinitions);
});

 // Endpoint for user login (staffId + password)
router.post('/login', (req, res) => {
  const { staffId, password } = req.body;
  if (!staffId || !password) {
    return res.status(400).json({ success: false, message: 'staffId e password sono obbligatori.' });
  }

  const user = mockStaff.find((s: Staff) => s.id === staffId && s.password === password);

  if (!user) {
    return res.status(401).json({ success: false, message: 'Credenziali non valide.' });
  }

  const { password: _pw, ...userWithoutPassword } = user;
  return res.json({ success: true, user: userWithoutPassword });
});

 // Endpoint for changing password (requires oldPassword verification)
router.post('/change-password', (req, res) => {
  const { userId, oldPassword, newPassword } = req.body;
  if (!userId || !oldPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'userId, oldPassword e newPassword sono obbligatori.' });
  }

  const userIndex = mockStaff.findIndex((s: Staff) => s.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ success: false, message: 'Utente non trovato.' });
  }

  if (mockStaff[userIndex].password !== oldPassword) {
    return res.status(401).json({ success: false, message: 'Vecchia password errata.' });
  }

  mockStaff[userIndex].password = newPassword;
  console.log(`Password aggiornata per utente ${userId}`);
  return res.json({ success: true, message: 'Password aggiornata con successo.' });
});

// =============================================================================
// SCHEDULED SHIFTS ENDPOINTS
// =============================================================================

// GET /api/scheduled-shifts - get all scheduled shifts
router.get('/scheduled-shifts', (req, res) => {
  res.json(mockScheduledShifts);
});

// POST /api/scheduled-shifts - create a scheduled shift
router.post('/scheduled-shifts', 
  validateRequired(['staffId', 'date']),
  validateDateFormat('date'),
  asyncHandler((req: Request, res: Response) => {
    const { staffId, date, shiftCode, originalStaffId } = req.body;
  
  // Validate staff exists
  const staff = mockStaff.find(s => s.id === staffId);
  if (!staff) {
    return res.status(404).json({ 
      success: false, 
      message: 'Staff non trovato.' 
    });
  }
  
  // Validate shift code exists if provided
  if (shiftCode && !mockShiftDefinitions.find(sd => sd.code === shiftCode)) {
    return res.status(404).json({ 
      success: false, 
      message: 'Codice turno non trovato.' 
    });
  }
  
  const newShift: ScheduledShift = {
    id: `${staffId}-${date}`,
    staffId,
    date,
    shiftCode: shiftCode || null,
    originalStaffId
  };
  
  // Remove any existing shift for the same staff and date
  const updatedShifts = mockScheduledShifts.filter(
    s => !(s.staffId === staffId && s.date === date)
  );
  updatedShifts.push(newShift);
  setMockScheduledShifts(updatedShifts);
  
  res.status(201).json({ success: true, shift: newShift });
  }));

// PUT /api/scheduled-shifts/:id - update a scheduled shift
router.put('/scheduled-shifts/:id', (req, res) => {
  const { id } = req.params;
  const { staffId, date, shiftCode, originalStaffId } = req.body;
  
  const shiftIndex = mockScheduledShifts.findIndex(s => s.id === id);
  if (shiftIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Turno programmato non trovato.' 
    });
  }
  
  // Validate staff exists if provided
  if (staffId && !mockStaff.find(s => s.id === staffId)) {
    return res.status(404).json({ 
      success: false, 
      message: 'Staff non trovato.' 
    });
  }
  
  // Validate shift code exists if provided
  if (shiftCode && !mockShiftDefinitions.find(sd => sd.code === shiftCode)) {
    return res.status(404).json({ 
      success: false, 
      message: 'Codice turno non trovato.' 
    });
  }
  
  // Validate date format if provided
  if (date) {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Il formato della data deve essere YYYY-MM-DD.' 
      });
    }
  }
  
  const updatedShifts = [...mockScheduledShifts];
  const existingShift = updatedShifts[shiftIndex];
  
  updatedShifts[shiftIndex] = {
    ...existingShift,
    ...(staffId !== undefined && { staffId }),
    ...(date !== undefined && { date }),
    ...(shiftCode !== undefined && { shiftCode }),
    ...(originalStaffId !== undefined && { originalStaffId })
  };
  
  setMockScheduledShifts(updatedShifts);
  
  res.json({ success: true, shift: updatedShifts[shiftIndex] });
});

// DELETE /api/scheduled-shifts/:id - delete a scheduled shift
router.delete('/scheduled-shifts/:id', (req, res) => {
  const { id } = req.params;
  
  const shiftIndex = mockScheduledShifts.findIndex(s => s.id === id);
  if (shiftIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Turno programmato non trovato.' 
    });
  }
  
  const updatedShifts = mockScheduledShifts.filter(s => s.id !== id);
  setMockScheduledShifts(updatedShifts);
  
  res.json({ success: true, message: 'Turno eliminato con successo.' });
});

// =============================================================================
// STAFF MANAGEMENT ENDPOINTS
// =============================================================================

// PUT /api/staff/:id - update staff member
router.put('/staff/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const staffIndex = mockStaff.findIndex(s => s.id === id);
  if (staffIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Staff non trovato.' 
    });
  }
  
  // Validate teamIds if provided
  if (updates.teamIds) {
    for (const teamId of updates.teamIds) {
      if (!mockTeams.find(t => t.id === teamId)) {
        return res.status(400).json({ 
          success: false, 
          message: `Team ${teamId} non trovato.` 
        });
      }
    }
  }
  
  // Update staff member (excluding id and name)
  const { id: _, name: __, ...allowedUpdates } = updates;
  mockStaff[staffIndex] = {
    ...mockStaff[staffIndex],
    ...allowedUpdates
  };
  
  // Remove password from response
  const { password, ...staffWithoutPassword } = mockStaff[staffIndex];
  res.json({ success: true, staff: staffWithoutPassword });
});

// =============================================================================
// TEAM MANAGEMENT ENDPOINTS
// =============================================================================

// POST /api/teams - create team
router.post('/teams',
  validateRequired(['id', 'name']),
  validateArray('locations'),
  validateArray('allowedShiftCodes'),
  asyncHandler((req: Request, res: Response) => {
    const { id, name, locations, allowedShiftCodes } = req.body;
  
  // Check if team already exists
  if (mockTeams.find(t => t.id === id)) {
    return res.status(409).json({ 
      success: false, 
      message: 'Un team con questo ID esiste già.' 
    });
  }
  
  const newTeam: Team = {
    id,
    name,
    locations: locations || [],
    allowedShiftCodes: allowedShiftCodes || []
  };
  
  mockTeams.push(newTeam);
  res.status(201).json({ success: true, team: newTeam });
  }));

// PUT /api/teams/:id - update team
router.put('/teams/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const teamIndex = mockTeams.findIndex(t => t.id === id);
  if (teamIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Team non trovato.' 
    });
  }
  
  // Update team (excluding id)
  const { id: _, ...allowedUpdates } = updates;
  mockTeams[teamIndex] = {
    ...mockTeams[teamIndex],
    ...allowedUpdates
  };
  
  res.json({ success: true, team: mockTeams[teamIndex] });
});

// DELETE /api/teams/:id - delete team
router.delete('/teams/:id', (req, res) => {
  const { id } = req.params;
  
  const teamIndex = mockTeams.findIndex(t => t.id === id);
  if (teamIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Team non trovato.' 
    });
  }
  
  // Remove team from all staff members
  mockStaff.forEach(staff => {
    if (staff.teamIds) {
      staff.teamIds = staff.teamIds.filter(teamId => teamId !== id);
    }
  });
  
  // Remove team
  mockTeams.splice(teamIndex, 1);
  
  res.json({ success: true, message: 'Team eliminato con successo.' });
});

// =============================================================================
// SHIFT DEFINITION MANAGEMENT ENDPOINTS
// =============================================================================

// POST /api/shift-definitions - create shift definition
router.post('/shift-definitions',
  validateRequired(['code', 'description', 'location', 'time']),
  validateLocation('location'),
  validateShiftTime('time'),
  validateArray('roles'),
  asyncHandler((req: Request, res: Response) => {
    const { code, description, location, time, color, textColor, roles } = req.body;
  
  // Check if shift definition already exists
  if (mockShiftDefinitions.find(sd => sd.code === code)) {
    return res.status(409).json({ 
      success: false, 
      message: 'Una definizione turno con questo codice esiste già.' 
    });
  }
  
  const newShiftDefinition: ShiftDefinition = {
    code,
    description,
    location,
    time,
    color: color || 'bg-gray-200',
    textColor: textColor || 'text-gray-800',
    roles: roles || []
  };
  
  mockShiftDefinitions.push(newShiftDefinition);
  res.status(201).json({ success: true, shiftDefinition: newShiftDefinition });
  }));

// PUT /api/shift-definitions/:code - update shift definition
router.put('/shift-definitions/:code', (req, res) => {
  const { code } = req.params;
  const updates = req.body;
  
  const shiftDefIndex = mockShiftDefinitions.findIndex(sd => sd.code === code);
  if (shiftDefIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Definizione turno non trovata.' 
    });
  }
  
  // If code is being changed, check it doesn't already exist
  if (updates.code && updates.code !== code && mockShiftDefinitions.find(sd => sd.code === updates.code)) {
    return res.status(409).json({ 
      success: false, 
      message: 'Una definizione turno con questo codice esiste già.' 
    });
  }
  
  const oldCode = code;
  mockShiftDefinitions[shiftDefIndex] = {
    ...mockShiftDefinitions[shiftDefIndex],
    ...updates
  };
  
  // If code changed, update all scheduled shifts that use the old code
  if (updates.code && updates.code !== oldCode) {
    const updatedScheduledShifts = mockScheduledShifts.map(shift => {
      if (shift.shiftCode === oldCode) {
        return { ...shift, shiftCode: updates.code };
      }
      return shift;
    });
    setMockScheduledShifts(updatedScheduledShifts);
  }
  
  res.json({ success: true, shiftDefinition: mockShiftDefinitions[shiftDefIndex] });
});

// DELETE /api/shift-definitions/:code - delete shift definition
router.delete('/shift-definitions/:code', (req, res) => {
  const { code } = req.params;
  
  const shiftDefIndex = mockShiftDefinitions.findIndex(sd => sd.code === code);
  if (shiftDefIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Definizione turno non trovata.' 
    });
  }
  
  // Check if shift is currently assigned in any scheduled shift
  const isInUse = mockScheduledShifts.some(s => s.shiftCode?.split('/').includes(code));
  if (isInUse) {
    return res.status(409).json({ 
      success: false, 
      message: 'Impossibile eliminare il turno perché è attualmente assegnato nel calendario. Rimuovere tutte le assegnazioni prima di procedere.' 
    });
  }
  
  mockShiftDefinitions.splice(shiftDefIndex, 1);
  res.json({ success: true, message: 'Definizione turno eliminata con successo.' });
});

// =============================================================================
// ABSENCE MANAGEMENT ENDPOINTS
// =============================================================================

// GET /api/absences - get all absences
router.get('/absences', (req, res) => {
  res.json(mockAbsences);
});

// POST /api/absences - create absence
router.post('/absences',
  validateRequired(['staffId', 'startDate', 'endDate', 'reason']),
  validateDateFormat('startDate'),
  validateDateFormat('endDate'),
  asyncHandler((req: Request, res: Response) => {
    const { staffId, startDate, endDate, reason } = req.body;
    
    // Validate staff exists
    if (!mockStaff.find(s => s.id === staffId)) {
      return res.status(404).json({ 
        success: false, 
        message: 'Staff non trovato.' 
      });
    }
  
  const newAbsence: Absence = {
    id: `abs-${staffId}-${Date.now()}`,
    staffId,
    startDate,
    endDate,
    reason
  };
  
  mockAbsences.push(newAbsence);
  res.status(201).json({ success: true, absence: newAbsence });
  }));

// =============================================================================
// SCHEDULE IMPORT/EXPORT ENDPOINTS
// =============================================================================

// POST /api/schedule/import - import schedule data
router.post('/schedule/import',
  validateRequired(['shifts']),
  validateArray('shifts', true),
  asyncHandler((req: Request, res: Response) => {
    const { shifts } = req.body;
  
  // Validate each shift
  for (const shift of shifts) {
    if (!shift.staffId || !shift.date) {
      return res.status(400).json({ 
        success: false, 
        message: 'Ogni turno deve avere staffId e date.' 
      });
    }
    
    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(shift.date)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Il formato della data deve essere YYYY-MM-DD.' 
      });
    }
  }
  
  // Process imports - add to existing shifts
  const affectedMonths = Array.from(new Set(shifts.map((s: ScheduledShift) => s.date.substring(0, 7))));
  const affectedStaffIds = Array.from(new Set(shifts.map((s: ScheduledShift) => s.staffId)));
  
  // Remove existing shifts for affected months and staff
  const filteredShifts = mockScheduledShifts.filter(s => {
    const month = s.date.substring(0, 7);
    const isAffectedMonth = affectedMonths.includes(month);
    const isAffectedStaff = affectedStaffIds.includes(s.staffId);
    return !(isAffectedMonth && isAffectedStaff);
  });
  
  // Add imported shifts with proper IDs
  const newShifts = shifts.map((shift: any) => ({
    id: shift.id || `${shift.staffId}-${shift.date}`,
    staffId: shift.staffId,
    date: shift.date,
    shiftCode: shift.shiftCode || null,
    originalStaffId: shift.originalStaffId
  }));
  
  setMockScheduledShifts([...filteredShifts, ...newShifts]);
  
  res.json({ 
    success: true, 
    message: `Importati ${newShifts.length} turni con successo.`,
    imported: newShifts.length
  });
  }));

// POST /api/schedule/overwrite - overwrite schedule for specific month/staff
router.post('/schedule/overwrite',
  validateRequired(['shifts', 'targetMonth', 'affectedStaffIds']),
  validateArray('shifts', true),
  validateArray('affectedStaffIds', true),
  validateMonthFormat('targetMonth'),
  asyncHandler((req: Request, res: Response) => {
    const { shifts, targetMonth, affectedStaffIds } = req.body;
  
  // Remove existing shifts for the target month and affected staff
  const filteredShifts = mockScheduledShifts.filter(s => {
    const isInMonth = s.date.startsWith(targetMonth);
    const isAffected = affectedStaffIds.includes(s.staffId);
    return !(isInMonth && isAffected);
  });
  
  // Add new shifts with proper IDs
  const newShifts = shifts.map((shift: any) => ({
    id: shift.id || `${shift.staffId}-${shift.date}`,
    staffId: shift.staffId,
    date: shift.date,
    shiftCode: shift.shiftCode || null,
    originalStaffId: shift.originalStaffId
  }));
  
  setMockScheduledShifts([...filteredShifts, ...newShifts]);
  
  res.json({ 
    success: true, 
    message: `Sostituiti i turni per ${affectedStaffIds.length} membri del personale nel mese ${targetMonth}.`,
    overwritten: newShifts.length
  });
  }));

// GET /api/schedule/export - export schedule data
router.get('/schedule/export',
  asyncHandler((req: Request, res: Response) => {
  const { month, staffIds } = req.query;
  
  let filteredShifts = mockScheduledShifts;
  
  // Filter by month if provided
  if (month && typeof month === 'string') {
    const monthRegex = /^\d{4}-\d{2}$/;
    if (!monthRegex.test(month)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Il formato del mese deve essere YYYY-MM.' 
      });
    }
    filteredShifts = filteredShifts.filter(s => s.date.startsWith(month));
  }
  
  // Filter by staff IDs if provided
  if (staffIds && typeof staffIds === 'string') {
    const staffIdArray = staffIds.split(',');
    filteredShifts = filteredShifts.filter(s => staffIdArray.includes(s.staffId));
  }
  
  res.json({
    success: true,
    shifts: filteredShifts,
    total: filteredShifts.length,
    exportedAt: new Date().toISOString()
  });
  }));

export default router;

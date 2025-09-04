// Database service layer for D1 operations
// Provides abstraction over D1 database with type safety and error handling

import {
    Staff, Team, ShiftDefinition, ScheduledShift, Absence,
    StaffRow, TeamRow, ShiftDefinitionRow, ScheduledShiftRow, AbsenceRow, StaffTeamRow,
    StaffRole, ContractType, Location, ShiftTime,
    CreateStaffData, UpdateStaffData, Env
} from '../types';

export class DatabaseService {
    private db: D1Database;

    constructor(db: D1Database) {
        this.db = db;
    }

    // Staff operations
    async getAllStaff(): Promise<Staff[]> {
        try {
            const result = await this.db.prepare(`
                SELECT s.*, 
                       GROUP_CONCAT(st.team_id) as team_ids
                FROM staff s
                LEFT JOIN staff_teams st ON s.id = st.staff_id
                GROUP BY s.id, s.name, s.role, s.contract, s.phone, s.email, 
                         s.has_law104, s.special_rules, s.unavailable_shift_codes, 
                         s.night_squad, s.username, s.created_at, s.updated_at
                ORDER BY s.name
            `).all();

            return result.results.map((row: any) => this.mapStaffRowToStaff(row));
        } catch (error) {
            console.error('Error fetching staff:', error);
            throw new Error('Failed to fetch staff data');
        }
    }

    async getStaffById(id: string): Promise<Staff | null> {
        try {
            const result = await this.db.prepare(`
                SELECT s.*, 
                       GROUP_CONCAT(st.team_id) as team_ids
                FROM staff s
                LEFT JOIN staff_teams st ON s.id = st.staff_id
                WHERE s.id = ?
                GROUP BY s.id, s.name, s.role, s.contract, s.phone, s.email, 
                         s.has_law104, s.special_rules, s.unavailable_shift_codes, 
                         s.night_squad, s.username, s.created_at, s.updated_at
            `).bind(id).first();

            return result ? this.mapStaffRowToStaff(result) : null;
        } catch (error) {
            console.error('Error fetching staff by id:', error);
            throw new Error('Failed to fetch staff data');
        }
    }

    async getStaffByCredentials(id: string, passwordHash: string): Promise<Staff | null> {
        try {
            const result = await this.db.prepare(`
                SELECT s.*, 
                       GROUP_CONCAT(st.team_id) as team_ids
                FROM staff s
                LEFT JOIN staff_teams st ON s.id = st.staff_id
                WHERE s.id = ? AND s.password_hash = ?
                GROUP BY s.id, s.name, s.role, s.contract, s.phone, s.email, 
                         s.has_law104, s.special_rules, s.unavailable_shift_codes, 
                         s.night_squad, s.username, s.created_at, s.updated_at
            `).bind(id, passwordHash).first();

            return result ? this.mapStaffRowToStaff(result) : null;
        } catch (error) {
            console.error('Error authenticating staff:', error);
            throw new Error('Authentication failed');
        }
    }

    async createStaff(data: CreateStaffData): Promise<Staff> {
        try {
            await this.db.prepare(`
                INSERT INTO staff (id, name, role, contract, phone, email, password_hash, 
                                 has_law104, special_rules, unavailable_shift_codes, night_squad, username)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).bind(
                data.id,
                data.name,
                data.role,
                data.contract,
                data.phone || null,
                data.email || null,
                data.passwordHash || null,
                data.hasLaw104 || false,
                data.specialRules || null,
                JSON.stringify(data.unavailableShiftCodes || []),
                data.nightSquad || null,
                data.username || null
            ).run();

            const created = await this.getStaffById(data.id);
            if (!created) throw new Error('Failed to create staff member');
            return created;
        } catch (error) {
            console.error('Error creating staff:', error);
            throw new Error('Failed to create staff member');
        }
    }

    async updateStaff(id: string, data: UpdateStaffData): Promise<Staff> {
        try {
            const updates: string[] = [];
            const values: any[] = [];

            if (data.name !== undefined) { updates.push('name = ?'); values.push(data.name); }
            if (data.role !== undefined) { updates.push('role = ?'); values.push(data.role); }
            if (data.contract !== undefined) { updates.push('contract = ?'); values.push(data.contract); }
            if (data.phone !== undefined) { updates.push('phone = ?'); values.push(data.phone); }
            if (data.email !== undefined) { updates.push('email = ?'); values.push(data.email); }
            if (data.passwordHash !== undefined) { updates.push('password_hash = ?'); values.push(data.passwordHash); }
            if (data.hasLaw104 !== undefined) { updates.push('has_law104 = ?'); values.push(data.hasLaw104); }
            if (data.specialRules !== undefined) { updates.push('special_rules = ?'); values.push(data.specialRules); }
            if (data.unavailableShiftCodes !== undefined) { 
                updates.push('unavailable_shift_codes = ?'); 
                values.push(JSON.stringify(data.unavailableShiftCodes)); 
            }
            if (data.nightSquad !== undefined) { updates.push('night_squad = ?'); values.push(data.nightSquad); }
            if (data.username !== undefined) { updates.push('username = ?'); values.push(data.username); }

            if (updates.length === 0) {
                const existing = await this.getStaffById(id);
                if (!existing) throw new Error('Staff member not found');
                return existing;
            }

            values.push(id);
            
            await this.db.prepare(`
                UPDATE staff SET ${updates.join(', ')} WHERE id = ?
            `).bind(...values).run();

            const updated = await this.getStaffById(id);
            if (!updated) throw new Error('Failed to update staff member');
            return updated;
        } catch (error) {
            console.error('Error updating staff:', error);
            throw new Error('Failed to update staff member');
        }
    }

    async updateStaffTeams(staffId: string, teamIds: string[]): Promise<void> {
        try {
            // Start transaction by removing existing relationships
            await this.db.prepare('DELETE FROM staff_teams WHERE staff_id = ?').bind(staffId).run();
            
            // Add new relationships
            for (const teamId of teamIds) {
                await this.db.prepare(`
                    INSERT INTO staff_teams (staff_id, team_id) VALUES (?, ?)
                `).bind(staffId, teamId).run();
            }
        } catch (error) {
            console.error('Error updating staff teams:', error);
            throw new Error('Failed to update staff team assignments');
        }
    }

    // Team operations
    async getAllTeams(): Promise<Team[]> {
        try {
            const result = await this.db.prepare('SELECT * FROM teams ORDER BY name').all();
            return result.results.map((row: any) => this.mapTeamRowToTeam(row));
        } catch (error) {
            console.error('Error fetching teams:', error);
            throw new Error('Failed to fetch teams data');
        }
    }

    async getTeamById(id: string): Promise<Team | null> {
        try {
            const result = await this.db.prepare('SELECT * FROM teams WHERE id = ?').bind(id).first();
            return result ? this.mapTeamRowToTeam(result) : null;
        } catch (error) {
            console.error('Error fetching team by id:', error);
            throw new Error('Failed to fetch team data');
        }
    }

    async createTeam(team: Team): Promise<Team> {
        try {
            await this.db.prepare(`
                INSERT INTO teams (id, name, locations, allowed_shift_codes)
                VALUES (?, ?, ?, ?)
            `).bind(
                team.id,
                team.name,
                JSON.stringify(team.locations),
                JSON.stringify(team.allowedShiftCodes || [])
            ).run();

            const created = await this.getTeamById(team.id);
            if (!created) throw new Error('Failed to create team');
            return created;
        } catch (error) {
            console.error('Error creating team:', error);
            throw new Error('Failed to create team');
        }
    }

    async updateTeam(id: string, updates: Partial<Omit<Team, 'id'>>): Promise<Team> {
        try {
            const updateFields: string[] = [];
            const values: any[] = [];

            if (updates.name !== undefined) { updateFields.push('name = ?'); values.push(updates.name); }
            if (updates.locations !== undefined) { 
                updateFields.push('locations = ?'); 
                values.push(JSON.stringify(updates.locations)); 
            }
            if (updates.allowedShiftCodes !== undefined) { 
                updateFields.push('allowed_shift_codes = ?'); 
                values.push(JSON.stringify(updates.allowedShiftCodes)); 
            }

            if (updateFields.length === 0) {
                const existing = await this.getTeamById(id);
                if (!existing) throw new Error('Team not found');
                return existing;
            }

            values.push(id);

            await this.db.prepare(`
                UPDATE teams SET ${updateFields.join(', ')} WHERE id = ?
            `).bind(...values).run();

            const updated = await this.getTeamById(id);
            if (!updated) throw new Error('Failed to update team');
            return updated;
        } catch (error) {
            console.error('Error updating team:', error);
            throw new Error('Failed to update team');
        }
    }

    async deleteTeam(id: string): Promise<void> {
        try {
            await this.db.prepare('DELETE FROM teams WHERE id = ?').bind(id).run();
            await this.db.prepare('DELETE FROM staff_teams WHERE team_id = ?').bind(id).run();
        } catch (error) {
            console.error('Error deleting team:', error);
            throw new Error('Failed to delete team');
        }
    }

    // Shift Definition operations
    async getAllShiftDefinitions(): Promise<ShiftDefinition[]> {
        try {
            const result = await this.db.prepare('SELECT * FROM shift_definitions ORDER BY code').all();
            return result.results.map((row: any) => this.mapShiftDefinitionRowToShiftDefinition(row));
        } catch (error) {
            console.error('Error fetching shift definitions:', error);
            throw new Error('Failed to fetch shift definitions');
        }
    }

    async getShiftDefinitionByCode(code: string): Promise<ShiftDefinition | null> {
        try {
            const result = await this.db.prepare('SELECT * FROM shift_definitions WHERE code = ?').bind(code).first();
            return result ? this.mapShiftDefinitionRowToShiftDefinition(result) : null;
        } catch (error) {
            console.error('Error fetching shift definition by code:', error);
            throw new Error('Failed to fetch shift definition');
        }
    }

    // Scheduled Shift operations
    async getAllScheduledShifts(): Promise<ScheduledShift[]> {
        try {
            const result = await this.db.prepare('SELECT * FROM scheduled_shifts ORDER BY date, staff_id').all();
            return result.results.map((row: any) => this.mapScheduledShiftRowToScheduledShift(row));
        } catch (error) {
            console.error('Error fetching scheduled shifts:', error);
            throw new Error('Failed to fetch scheduled shifts');
        }
    }

    async createScheduledShift(shift: ScheduledShift): Promise<ScheduledShift> {
        try {
            await this.db.prepare(`
                INSERT INTO scheduled_shifts (id, staff_id, date, shift_code, is_uncovered, original_staff_id, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).bind(
                shift.id,
                shift.staffId,
                shift.date,
                shift.shiftCode,
                shift.isUncovered || false,
                shift.originalStaffId || null,
                shift.notes || null
            ).run();

            return shift;
        } catch (error) {
            console.error('Error creating scheduled shift:', error);
            throw new Error('Failed to create scheduled shift');
        }
    }

    async updateScheduledShift(id: string, updates: Partial<Omit<ScheduledShift, 'id'>>): Promise<ScheduledShift | null> {
        try {
            const updateFields: string[] = [];
            const values: any[] = [];

            if (updates.staffId !== undefined) { updateFields.push('staff_id = ?'); values.push(updates.staffId); }
            if (updates.date !== undefined) { updateFields.push('date = ?'); values.push(updates.date); }
            if (updates.shiftCode !== undefined) { updateFields.push('shift_code = ?'); values.push(updates.shiftCode); }
            if (updates.isUncovered !== undefined) { updateFields.push('is_uncovered = ?'); values.push(updates.isUncovered); }
            if (updates.originalStaffId !== undefined) { updateFields.push('original_staff_id = ?'); values.push(updates.originalStaffId); }
            if (updates.notes !== undefined) { updateFields.push('notes = ?'); values.push(updates.notes); }

            if (updateFields.length === 0) {
                const result = await this.db.prepare('SELECT * FROM scheduled_shifts WHERE id = ?').bind(id).first();
                return result ? this.mapScheduledShiftRowToScheduledShift(result) : null;
            }

            values.push(id);

            await this.db.prepare(`
                UPDATE scheduled_shifts SET ${updateFields.join(', ')} WHERE id = ?
            `).bind(...values).run();

            const result = await this.db.prepare('SELECT * FROM scheduled_shifts WHERE id = ?').bind(id).first();
            return result ? this.mapScheduledShiftRowToScheduledShift(result) : null;
        } catch (error) {
            console.error('Error updating scheduled shift:', error);
            throw new Error('Failed to update scheduled shift');
        }
    }

    async deleteScheduledShift(id: string): Promise<void> {
        try {
            await this.db.prepare('DELETE FROM scheduled_shifts WHERE id = ?').bind(id).run();
        } catch (error) {
            console.error('Error deleting scheduled shift:', error);
            throw new Error('Failed to delete scheduled shift');
        }
    }

    // Batch operations for schedule import/overwrite
    async bulkCreateScheduledShifts(shifts: ScheduledShift[]): Promise<void> {
        try {
            for (const shift of shifts) {
                await this.createScheduledShift(shift);
            }
        } catch (error) {
            console.error('Error bulk creating scheduled shifts:', error);
            throw new Error('Failed to bulk create scheduled shifts');
        }
    }

    async deleteScheduledShiftsByMonthAndStaff(month: string, staffIds: string[]): Promise<void> {
        try {
            for (const staffId of staffIds) {
                await this.db.prepare(`
                    DELETE FROM scheduled_shifts 
                    WHERE staff_id = ? AND date LIKE ?
                `).bind(staffId, `${month}%`).run();
            }
        } catch (error) {
            console.error('Error deleting scheduled shifts by month and staff:', error);
            throw new Error('Failed to delete scheduled shifts');
        }
    }

    // Absence operations
    async getAllAbsences(): Promise<Absence[]> {
        try {
            const result = await this.db.prepare('SELECT * FROM absences ORDER BY start_date DESC').all();
            return result.results.map((row: any) => this.mapAbsenceRowToAbsence(row));
        } catch (error) {
            console.error('Error fetching absences:', error);
            throw new Error('Failed to fetch absences');
        }
    }

    async createAbsence(absence: Absence): Promise<Absence> {
        try {
            await this.db.prepare(`
                INSERT INTO absences (id, staff_id, start_date, end_date, reason, notes)
                VALUES (?, ?, ?, ?, ?, ?)
            `).bind(
                absence.id,
                absence.staffId,
                absence.startDate,
                absence.endDate,
                absence.reason,
                absence.notes || null
            ).run();

            return absence;
        } catch (error) {
            console.error('Error creating absence:', error);
            throw new Error('Failed to create absence');
        }
    }

    // Mapping functions to convert database rows to API types
    private mapStaffRowToStaff(row: any): Staff {
        return {
            id: row.id,
            name: row.name,
            role: row.role as StaffRole,
            contract: row.contract as ContractType,
            teamIds: row.team_ids ? row.team_ids.split(',') : [],
            phone: row.phone || undefined,
            email: row.email || undefined,
            hasLaw104: row.has_law104 || false,
            specialRules: row.special_rules || undefined,
            unavailableShiftCodes: row.unavailable_shift_codes ? JSON.parse(row.unavailable_shift_codes) : [],
            nightSquad: row.night_squad || undefined,
            username: row.username || undefined,
        };
    }

    private mapTeamRowToTeam(row: any): Team {
        return {
            id: row.id,
            name: row.name,
            locations: JSON.parse(row.locations),
            allowedShiftCodes: row.allowed_shift_codes ? JSON.parse(row.allowed_shift_codes) : [],
        };
    }

    private mapShiftDefinitionRowToShiftDefinition(row: any): ShiftDefinition {
        return {
            code: row.code,
            description: row.description,
            location: row.location as Location,
            time: row.time_period as ShiftTime,
            color: row.color,
            textColor: row.text_color,
            roles: JSON.parse(row.roles),
        };
    }

    private mapScheduledShiftRowToScheduledShift(row: any): ScheduledShift {
        return {
            id: row.id,
            staffId: row.staff_id,
            date: row.date,
            shiftCode: row.shift_code,
            isUncovered: row.is_uncovered || false,
            originalStaffId: row.original_staff_id || undefined,
            notes: row.notes || undefined,
        };
    }

    private mapAbsenceRowToAbsence(row: any): Absence {
        return {
            id: row.id,
            staffId: row.staff_id,
            startDate: row.start_date,
            endDate: row.end_date,
            reason: row.reason,
            notes: row.notes || undefined,
        };
    }
}
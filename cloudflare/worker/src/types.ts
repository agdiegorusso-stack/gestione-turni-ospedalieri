// Shared types for Cloudflare Worker API
// These types maintain compatibility with the existing frontend

export enum StaffRole {
    Nurse = 'Infermiere',
    OSS = 'OSS',
    HeadNurse = 'Caposala',
    Doctor = 'Medico'
}

export enum ContractType {
    H6 = 'h6',
    H12 = 'h12',
    H24 = 'h24'
}

export enum Location {
    SantEugenioDialysis = "Dialisi Sant'Eugenio",
    SantaCaterinaDialysis = "Dialisi Santa Caterina",
    CTODialysis = "Dialisi CTO",
    SantEugenioER = "Urgenza Sant'Eugenio",
    SantEugenioOR = "Sala Operatoria Sant'Eugenio",
    CTOPeritoneal = "Dialisi Peritoneale CTO",
    SantEugenioNephrology = "Reparto Nefrologia Sant'Eugenio",
    SantEugenioClinic = "Ambulatorio DH Sant'Eugenio",
    ViaMarotta = "Ambulatorio Via Marotta",
    External = "Esterno",
    RoomB = "Stanza B",
    Floor0 = "Piano 0",
    Floor2 = "Piano 2",
    Management = "Direzione"
}

export enum ShiftTime {
    Morning = 'Mattina',
    Afternoon = 'Pomeriggio',
    Night = 'Notte',
    FullDay = 'Giornata',
    Rest = 'Riposo',
    OffShift = 'Fuori Turno',
    Absence = 'Assenza'
}

// Database row types (as returned from D1)
export interface StaffRow {
    id: string;
    name: string;
    role: string;
    contract: string;
    phone: string | null;
    email: string | null;
    password_hash: string | null;
    has_law104: boolean;
    special_rules: string | null;
    unavailable_shift_codes: string; // JSON string
    night_squad: number | null;
    username: string | null;
    created_at: string;
    updated_at: string;
}

export interface TeamRow {
    id: string;
    name: string;
    locations: string; // JSON string
    allowed_shift_codes: string | null; // JSON string
    created_at: string;
    updated_at: string;
}

export interface StaffTeamRow {
    staff_id: string;
    team_id: string;
    created_at: string;
}

export interface ShiftDefinitionRow {
    code: string;
    description: string;
    location: string;
    time_period: string;
    color: string;
    text_color: string;
    roles: string; // JSON string
    created_at: string;
    updated_at: string;
}

export interface ScheduledShiftRow {
    id: string;
    staff_id: string;
    date: string;
    shift_code: string | null;
    is_uncovered: boolean;
    original_staff_id: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface AbsenceRow {
    id: string;
    staff_id: string;
    start_date: string;
    end_date: string;
    reason: string;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface SessionRow {
    id: string;
    staff_id: string;
    token: string;
    expires_at: string;
    created_at: string;
}

// API-compatible types (as sent to frontend)
export interface Team {
    id: string;
    name: string;
    locations: Location[];
    allowedShiftCodes?: string[];
}

export interface Staff {
    id: string;
    name: string;
    role: StaffRole;
    contract: ContractType;
    teamIds: string[];
    phone?: string;
    email?: string;
    hasLaw104?: boolean;
    specialRules?: string;
    unavailableShiftCodes?: string[];
    nightSquad?: number;
    username?: string;
}

export interface ShiftDefinition {
    code: string;
    description: string;
    location: Location;
    time: ShiftTime;
    color: string;
    textColor: string;
    roles: StaffRole[];
}

export interface ScheduledShift {
    id: string;
    staffId: string;
    date: string;
    shiftCode: string | null;
    isUncovered?: boolean;
    originalStaffId?: string;
    notes?: string;
}

export interface Absence {
    id: string;
    staffId: string;
    startDate: string;
    endDate: string;
    reason: string;
    notes?: string;
}

// API request/response types
export interface LoginRequest {
    staffId: string;
    password: string;
}

export interface LoginResponse {
    success: boolean;
    user?: Omit<Staff, 'password'>;
    token?: string;
    message?: string;
}

export interface ChangePasswordRequest {
    userId: string;
    oldPassword: string;
    newPassword: string;
}

export interface ScheduleOverwriteRequest {
    shifts: ScheduledShift[];
    targetMonth: string;
    affectedStaffIds: string[];
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

// Cloudflare Worker environment bindings
export interface Env {
    DB: D1Database;
    CORS_ORIGIN?: string;
    JWT_SECRET?: string;
    BCRYPT_ROUNDS?: string;
}

// Utility types for database operations
export interface CreateStaffData {
    id: string;
    name: string;
    role: StaffRole;
    contract: ContractType;
    phone?: string;
    email?: string;
    passwordHash?: string;
    hasLaw104?: boolean;
    specialRules?: string;
    unavailableShiftCodes?: string[];
    nightSquad?: number;
    username?: string;
}

export interface UpdateStaffData {
    name?: string;
    role?: StaffRole;
    contract?: ContractType;
    phone?: string;
    email?: string;
    passwordHash?: string;
    hasLaw104?: boolean;
    specialRules?: string;
    unavailableShiftCodes?: string[];
    nightSquad?: number;
    username?: string;
}
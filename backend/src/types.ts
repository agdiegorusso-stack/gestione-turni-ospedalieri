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
    /**
     * @deprecated Plaintext password only for mock/demo data; never expose in real APIs.
     */
    password?: string;
    hasLaw104?: boolean;
    specialRules?: string;
    unavailableShiftCodes?: string[];
    nightSquad?: number; // 1..5 for H24 night squads
    username?: string; // optional login username (not currently populated in mock data)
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

// New interface for scheduled shifts
export interface ScheduledShift {
    id: string;
    staffId: string;
    date: string; // ISO date string (YYYY-MM-DD)
    shiftCode: string | null;
    isUncovered?: boolean;
    originalStaffId?: string; // for tracking replacements
    notes?: string;
}

// Interface for absences
export interface Absence {
    id: string;
    staffId: string;
    startDate: string; // ISO date string (YYYY-MM-DD)
    endDate: string; // ISO date string (YYYY-MM-DD)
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
    message?: string;
}

export interface ChangePasswordRequest {
    userId: string;
    oldPassword: string;
    newPassword: string;
}

export interface ScheduleOverwriteRequest {
    shifts: ScheduledShift[];
    targetMonth: string; // YYYY-MM format
    affectedStaffIds: string[];
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}
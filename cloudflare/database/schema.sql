-- Hospital Shift Management System - D1 Database Schema
-- This schema is designed to support all existing functionality while adding data persistence

-- Staff table - stores all hospital personnel
CREATE TABLE IF NOT EXISTS staff (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Infermiere', 'OSS', 'Caposala', 'Medico')),
    contract TEXT NOT NULL CHECK (contract IN ('h6', 'h12', 'h24')),
    phone TEXT,
    email TEXT,
    password_hash TEXT,
    has_law104 BOOLEAN DEFAULT FALSE,
    special_rules TEXT,
    unavailable_shift_codes TEXT, -- JSON array as TEXT
    night_squad INTEGER CHECK (night_squad BETWEEN 1 AND 5),
    username TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Teams table - departments and groups
CREATE TABLE IF NOT EXISTS teams (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    locations TEXT NOT NULL, -- JSON array as TEXT
    allowed_shift_codes TEXT, -- JSON array as TEXT
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Staff-Team relationships (many-to-many)
CREATE TABLE IF NOT EXISTS staff_teams (
    staff_id TEXT NOT NULL,
    team_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (staff_id, team_id),
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);

-- Shift definitions - types of shifts available
CREATE TABLE IF NOT EXISTS shift_definitions (
    code TEXT PRIMARY KEY,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    time_period TEXT NOT NULL CHECK (time_period IN ('Mattina', 'Pomeriggio', 'Notte', 'Giornata', 'Riposo', 'Fuori Turno', 'Assenza')),
    color TEXT NOT NULL,
    text_color TEXT NOT NULL,
    roles TEXT NOT NULL, -- JSON array as TEXT
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Scheduled shifts - actual shift assignments
CREATE TABLE IF NOT EXISTS scheduled_shifts (
    id TEXT PRIMARY KEY,
    staff_id TEXT NOT NULL,
    date TEXT NOT NULL, -- YYYY-MM-DD format
    shift_code TEXT,
    is_uncovered BOOLEAN DEFAULT FALSE,
    original_staff_id TEXT, -- for tracking replacements
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE,
    FOREIGN KEY (shift_code) REFERENCES shift_definitions(code),
    FOREIGN KEY (original_staff_id) REFERENCES staff(id)
);

-- Absences - staff leave and unavailability
CREATE TABLE IF NOT EXISTS absences (
    id TEXT PRIMARY KEY,
    staff_id TEXT NOT NULL,
    start_date TEXT NOT NULL, -- YYYY-MM-DD format
    end_date TEXT NOT NULL, -- YYYY-MM-DD format
    reason TEXT NOT NULL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE
);

-- Sessions table for authentication (optional enhancement)
CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    staff_id TEXT NOT NULL,
    token TEXT UNIQUE NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_scheduled_shifts_staff_date ON scheduled_shifts(staff_id, date);
CREATE INDEX IF NOT EXISTS idx_scheduled_shifts_date ON scheduled_shifts(date);
CREATE INDEX IF NOT EXISTS idx_absences_staff_dates ON absences(staff_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_staff_role ON staff(role);
CREATE INDEX IF NOT EXISTS idx_staff_contract ON staff(contract);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- Triggers to update the updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_staff_timestamp 
    AFTER UPDATE ON staff
    BEGIN
        UPDATE staff SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER IF NOT EXISTS update_teams_timestamp 
    AFTER UPDATE ON teams
    BEGIN
        UPDATE teams SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER IF NOT EXISTS update_shift_definitions_timestamp 
    AFTER UPDATE ON shift_definitions
    BEGIN
        UPDATE shift_definitions SET updated_at = CURRENT_TIMESTAMP WHERE code = NEW.code;
    END;

CREATE TRIGGER IF NOT EXISTS update_scheduled_shifts_timestamp 
    AFTER UPDATE ON scheduled_shifts
    BEGIN
        UPDATE scheduled_shifts SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

CREATE TRIGGER IF NOT EXISTS update_absences_timestamp 
    AFTER UPDATE ON absences
    BEGIN
        UPDATE absences SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;
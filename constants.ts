
import type { Staff, Team, ShiftDefinition } from './types';
import { StaffRole, ContractType, Location, ShiftTime } from './types';

// ID speciale per rappresentare la riga dei turni scoperti nel calendario
export const UNASSIGNED_STAFF_ID = 'unassigned';

// Elenco dei codici di turno considerati 'lunghi' o straordinari
export const LONG_SHIFTS = ['Ps'];

// Festività italiane che danno diritto a recupero festivo
export const PUBLIC_HOLIDAYS = [ // month-day
    "01-01", // Capodanno
    "01-06", // Epifania
    // Pasqua e Pasquetta sono mobili, andrebbero calcolate
    "04-25", // Liberazione
    "05-01", // Festa dei Lavoratori
    "06-02", // Festa della Repubblica
    "08-15", // Ferragosto
    "11-01", // Ognissanti
    "12-08", // Immacolata Concezione
    "12-25", // Natale
    "12-26", // Santo Stefano
    // ...existing code...
    { id: "41", name: "Restaino Alessandro", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "restaino.alessandro@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 1, password: 'password123' },
    { id: "42", name: "Passeri Rosita", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "passeri.rosita@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 2, password: 'password123' },
    { id: "43", name: "Iandolo Ilaria", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "iandolo.ilaria@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 3, password: 'password123' },
    { id: "44", name: "Vannacci Valentino", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "vannacci.valentino@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 4, password: 'password123' },
    { id: "45", name: "Marchese Rossana", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "marchese.rossana@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 5, password: 'password123' },
    { id: "46", name: "Longo Andrea Simone", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "longo.andrea@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 1, password: 'password123' },
    { id: "47", name: "Viola Simone", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "viola.simone@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 2, password: 'password123' },
    { id: "48", name: "Giglioni Alessandro", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "giglioni.alessandro@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 3, password: 'password123' },
    { id: "49", name: "Incerti Liborio Emanuele", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "incerti.liborio@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 4, password: 'password123' },
    { id: "50", name: "Di Giuditta Assunta", role: StaffRole.Nurse, contract: ContractType.H24, phone: "391234567890", email: "digiuditta.assunta@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 5, password: 'password123' },
    { id: "51", name: "Di Carlo Angela", role: StaffRole.Nurse, contract: ContractType.H12, phone: "391234567890", email: "dicarlo.angela@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], password: 'password123' },
    { id: "52", name: "Martinelli Gloria", role: StaffRole.Nurse, contract: ContractType.H6, phone: "391234567890", email: "martinelli.gloria@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], password: 'password123' },
    { id: "53", name: "Paris Paola", role: StaffRole.OSS, contract: ContractType.H12, phone: "391234567890", email: "paris.paola@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], password: 'password123' },
    { id: "54", name: "Pantaleoni Nicole", role: StaffRole.OSS, contract: ContractType.H12, phone: "391234567890", email: "pantaleoni.nicole@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], password: 'password123' },
    { id: "55", name: "Perotti Daniele", role: StaffRole.OSS, contract: ContractType.H12, phone: "391234567890", email: "perotti.daniele@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], password: 'password123' },
    { id: "56", name: "Colongo Danilo", role: StaffRole.OSS, contract: ContractType.H12, phone: "391234567890", email: "colongo.danilo@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], password: 'password123' },
    { id: "57", name: "Colasanti M.Antonietta", role: StaffRole.OSS, contract: ContractType.H12, phone: "391234567890", email: "colasanti.antonietta@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], password: 'password123' },
    { id: "58", name: "Micacchioni Jennifer", role: StaffRole.OSS, contract: ContractType.H12, phone: "391234567890", email: "micacchioni.jennifer@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], password: 'password123' },
    { id: "59", name: "Traballoni Daniela", role: StaffRole.OSS, contract: ContractType.H12, phone: "391234567890", email: "traballoni.daniela@ospedale.it", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], password: 'password123' },
    { id: "60", name: "Pittiglio Michele", role: StaffRole.Doctor, contract: ContractType.H24, phone: "", email: "", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 1, password: 'password123' },
    { id: "61", name: "Sara Dominijanni", role: StaffRole.Doctor, contract: ContractType.H24, phone: "", email: "", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 2, password: 'password123' },
    { id: "62", name: "Angeloni Vincenzo", role: StaffRole.Doctor, contract: ContractType.H24, phone: "", email: "", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 3, password: 'password123' },
    { id: "63", name: "Giuliani Giovanni", role: StaffRole.Doctor, contract: ContractType.H24, phone: "", email: "", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 4, password: 'password123' },
    { id: "64", name: "Moscatelli Mariana", role: StaffRole.Doctor, contract: ContractType.H24, phone: "", email: "", hasLaw104: false, specialRules: "", unavailableShiftCodes: [], nightSquad: 5, password: 'password123' },
    { id: UNASSIGNED_STAFF_ID, name: 'Turni Scoperti', role: StaffRole.Nurse, contract: ContractType.H24, password: '' }
];

const STAFF_TEAMS_DATA = [
    { staff_id: "1", team_id: "team-management" }, { staff_id: "2", team_id: "team-management" }, { staff_id: "3", team_id: "team-management" },
    { staff_id: "4", team_id: "team-se" }, { staff_id: "4", team_id: "team-misto" }, { staff_id: "5", team_id: "team-sc" }, { staff_id: "5", team_id: "team-misto" },
    { staff_id: "6", team_id: "team-se" }, { staff_id: "6", team_id: "team-misto" }, { staff_id: "7", team_id: "team-se" }, { staff_id: "7", team_id: "team-misto" },
    { staff_id: "8", team_id: "team-cto" }, { staff_id: "8", team_id: "team-misto" }, { staff_id: "9", team_id: "team-se" }, { staff_id: "9", team_id: "team-misto" },
    { staff_id: "10", team_id: "team-se" }, { staff_id: "10", team_id: "team-misto" }, { staff_id: "11", team_id: "team-se" }, { staff_id: "11", team_id: "team-misto" },
    { staff_id: "12", team_id: "team-se" }, { staff_id: "12", team_id: "team-misto" }, { staff_id: "13", team_id: "team-se" }, { staff_id: "13", team_id: "team-misto" },
    { staff_id: "14", team_id: "team-se" }, { staff_id: "14", team_id: "team-misto" }, { staff_id: "15", team_id: "team-se" }, { staff_id: "15", team_id: "team-misto" },
    { staff_id: "16", team_id: "team-se" }, { staff_id: "16", team_id: "team-misto" }, { staff_id: "17", team_id: "team-se" }, { staff_id: "17", team_id: "team-misto" },
    { staff_id: "18", team_id: "team-se" }, { staff_id: "18", team_id: "team-misto" }, { staff_id: "19", team_id: "team-se" }, { staff_id: "19", team_id: "team-misto" },
    { staff_id: "20", team_id: "team-se" }, { staff_id: "20", team_id: "team-misto" }, { staff_id: "21", team_id: "team-se" }, { staff_id: "21", team_id: "team-misto" },
    { staff_id: "22", team_id: "team-se" }, { staff_id: "22", team_id: "team-misto" }, { staff_id: "23", team_id: "team-se" }, { staff_id: "23", team_id: "team-misto" },
    { staff_id: "24", team_id: "team-se" }, { staff_id: "24", team_id: "team-misto" }, { staff_id: "25", team_id: "team-se" }, { staff_id: "25", team_id: "team-misto" },
    { staff_id: "26", team_id: "team-se" }, { staff_id: "26", team_id: "team-misto" }, { staff_id: "27", team_id: "team-se" }, { staff_id: "27", team_id: "team-misto" },
    { staff_id: "28", team_id: "team-se" }, { staff_id: "28", team_id: "team-misto" }, { staff_id: "29", team_id: "team-se" }, { staff_id: "29", team_id: "team-misto" },
    { staff_id: "30", team_id: "team-se" }, { staff_id: "30", team_id: "team-misto" }, { staff_id: "31", team_id: "team-se" }, { staff_id: "31", team_id: "team-misto" },
    { staff_id: "32", team_id: "team-se" }, { staff_id: "32", team_id: "team-misto" }, { staff_id: "33", team_id: "team-se" }, { staff_id: "33", team_id: "team-misto" },
    { staff_id: "34", team_id: "team-se" }, { staff_id: "34", team_id: "team-misto" }, { staff_id: "35", team_id: "team-se" }, { staff_id: "35", team_id: "team-misto" },
    { staff_id: "36", team_id: "team-se" }, { staff_id: "36", team_id: "team-misto" }, { staff_id: "37", team_id: "team-se" }, { staff_id: "37", team_id: "team-misto" },
    { staff_id: "38", team_id: "team-se" }, { staff_id: "38", team_id: "team-misto" }, { staff_id: "39", team_id: "team-se" }, { staff_id: "39", team_id: "team-misto" },
    { staff_id: "40", team_id: "team-se" }, { staff_id: "40", team_id: "team-misto" }, { staff_id: "41", team_id: "team-se" }, { staff_id: "41", team_id: "team-misto" },
    { staff_id: "42", team_id: "team-se" }, { staff_id: "42", team_id: "team-misto" }, { staff_id: "43", team_id: "team-se" }, { staff_id: "43", team_id: "team-misto" },
    { staff_id: "44", team_id: "team-se" }, { staff_id: "44", team_id: "team-misto" }, { staff_id: "45", team_id: "team-se" }, { staff_id: "45", team_id: "team-misto" },
    { staff_id: "46", team_id: "team-se" }, { staff_id: "46", team_id: "team-misto" }, { staff_id: "47", team_id: "team-misto" }, { staff_id: "48", team_id: "team-se" },
    { staff_id: "48", team_id: "team-misto" }, { staff_id: "49", team_id: "team-se" }, { staff_id: "49", team_id: "team-misto" }, { staff_id: "50", team_id: "team-se" },
    { staff_id: "50", team_id: "team-misto" }, { staff_id: "51", team_id: "team-se" }, { staff_id: "51", team_id: "team-misto" }, { staff_id: "52", team_id: "team-se" },
    { staff_id: "52", team_id: "team-misto" }, { staff_id: "53", team_id: "team-se" }, { staff_id: "54", team_id: "team-se" }, { staff_id: "55", team_id: "team-se" },
    { staff_id: "56", team_id: "team-se" }, { staff_id: "57", team_id: "team-se" }, { staff_id: "58", team_id: "team-se" }, { staff_id: "59", team_id: "team-se" },
    { staff_id: "60", team_id: "team-se" }, { staff_id: "61", team_id: "team-se" }, { staff_id: "62", team_id: "team-se" }, { staff_id: "63", team_id: "team-se" },
    { staff_id: "63", team_id: "team-cto" }, { staff_id: "64", team_id: "team-se" },
];

// ...existing code...

// ...existing code...

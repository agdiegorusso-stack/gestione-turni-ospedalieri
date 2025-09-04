// Authentication service for password hashing and JWT token management
import bcrypt from 'bcryptjs';

export class AuthService {
    private jwtSecret: string;
    private bcryptRounds: number;

    constructor(jwtSecret: string = 'default-secret', bcryptRounds: number = 10) {
        this.jwtSecret = jwtSecret;
        this.bcryptRounds = bcryptRounds;
    }

    async hashPassword(password: string): Promise<string> {
        try {
            const salt = await bcrypt.genSalt(this.bcryptRounds);
            return await bcrypt.hash(password, salt);
        } catch (error) {
            console.error('Error hashing password:', error);
            throw new Error('Failed to hash password');
        }
    }

    async verifyPassword(password: string, hash: string): Promise<boolean> {
        try {
            return await bcrypt.compare(password, hash);
        } catch (error) {
            console.error('Error verifying password:', error);
            throw new Error('Failed to verify password');
        }
    }

    // Simple token generation for demo purposes
    // In production, use proper JWT libraries or Cloudflare Access
    generateToken(staffId: string): string {
        const payload = {
            staffId,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
        };

        // Simple base64 encoding for demo - use proper JWT in production
        return btoa(JSON.stringify(payload));
    }

    validateToken(token: string): { staffId: string } | null {
        try {
            const payload = JSON.parse(atob(token));
            
            if (!payload.staffId || !payload.exp) {
                return null;
            }

            // Check if token is expired
            if (payload.exp < Math.floor(Date.now() / 1000)) {
                return null;
            }

            return { staffId: payload.staffId };
        } catch (error) {
            console.error('Error validating token:', error);
            return null;
        }
    }

    // Middleware to extract staff ID from Authorization header
    extractStaffIdFromRequest(request: Request): string | null {
        const authHeader = request.headers.get('Authorization');
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return null;
        }

        const token = authHeader.substring(7);
        const validation = this.validateToken(token);
        
        return validation?.staffId || null;
    }
}
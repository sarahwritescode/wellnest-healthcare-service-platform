import type { UserRole } from "@wellnest/shared";

// Tells TypeScript that `req.user` exists after the authenticate middleware ran.
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; name: string; email: string; role: UserRole };
    }
  }
}

export {};

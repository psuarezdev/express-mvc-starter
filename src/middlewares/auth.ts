import type { Request, Response, NextFunction } from 'express';
import micromatch from 'micromatch';

import { PUBLIC_ROUTES } from '@/lib/config';

export function authenticate() {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (micromatch.isMatch(req.originalUrl, PUBLIC_ROUTES)) {
        return next();
      }

      if(!req?.session?.user) {
        return res.redirect('/auth/login');
      }

      return next();
    } catch {
      return res.redirect('/auth/login');
    }
  };
}

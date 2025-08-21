import { NextFunction, Request, Response } from 'express';

export function flashMessages() {
  return (req: Request, res: Response, next: NextFunction) => {
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
  };
}
import { Request, Response, NextFunction } from 'express';
import { ZodObject, ZodError } from 'zod';

export const validate = (schema: ZodObject<any>) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    await schema.parseAsync(req.body);
    next();
  } catch (error: any) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        error: 'Erro de validação',
        details: error.issues.map((e: any) => ({ path: e.path, message: e.message }))
      });
    }
    res.status(500).json({ error: 'Erro interno na validação' });
  }
};

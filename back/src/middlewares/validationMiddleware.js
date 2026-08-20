import { body, validationResult } from 'express-validator';

export const validateRegister = [
  // Acepta 'nombre' o 'name', ambos opcionales individualmente
  // pero el custom() garantiza que al menos uno esté presente y no vacío
  body('nombre').optional().trim(),
  body('name').optional().trim(),

  body().custom((_, { req }) => {
    const nombre = (req.body.nombre || req.body.name || '').trim();
    if (!nombre) throw new Error('El nombre es obligatorio');
    return true;
  }),

  body('email')
    .isEmail().withMessage('Email inválido')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),

  body('rol')
    .optional()
    .isIn(['ciudadano', 'empresa', 'gobierno']).withMessage('Rol no válido'),

  // zone es opcional, no se valida

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    next();
  },
];

export const validateLogin = [
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').notEmpty().withMessage('La contraseña es obligatoria'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    next();
  },
];
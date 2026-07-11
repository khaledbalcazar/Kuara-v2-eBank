import { ApiError } from '../middleware/errorHandler.js';
import { generateTokenCode } from './tokens.js';

/** Same rotating 30s code scheme the client already showed the user; the server is the source of truth so it can't be bypassed by editing client state. */
export function assertSecurityToken(autoToken: boolean, provided?: string) {
  if (autoToken) return;
  if (!provided) throw new ApiError(400, 'Se requiere un Token de Seguridad para autorizar esta operación.');
  if (provided.trim() !== generateTokenCode()) {
    throw new ApiError(400, 'El Token de Seguridad ingresado es incorrecto o ya expiró.');
  }
}

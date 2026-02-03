import bcryptjs from 'bcryptjs';

const { compareSync, hashSync } = bcryptjs;

const defaultRoundsToHashPassword = 6;

export function comparePassword(password: string, hash: string) {
  return compareSync(password, hash);
}

/* OBS: Changes here must reflect in seeds */
export function hashPassword(password: string) {
  return hashSync(password, defaultRoundsToHashPassword);
}

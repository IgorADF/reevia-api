import { InvalidPassword } from '@/use-cases/errors/InvalidPassword';
import { generate } from 'generate-password';

export function validatePassword(password: string, throwException: boolean) {
  const minLength = /.{6,}/; // At least 6 characters
  const hasUppercase = /[A-Z]/; // At least 1 uppercase letter
  const hasLowercase = /[a-z]/; // At least 1 lowercase letter
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/; // At least 1 special character
  const hasNumber = /[0-9]/; // At least 1 number

  const isValid =
    minLength.test(password) &&
    hasUppercase.test(password) &&
    hasLowercase.test(password) &&
    hasSpecialChar.test(password) &&
    hasNumber.test(password);

  if (!isValid && throwException) {
    throw new InvalidPassword();
  }

  return isValid;
}

const maxGeneratePasswordCallTime = 10;

export function generatePassword(callTime = 1) {
  let password = generate({
    length: 12,
    numbers: true,
    uppercase: true,
    lowercase: true,
    symbols: true,
    strict: true,
  });

  const isPasswordValid = validatePassword(password, false);

  if (!isPasswordValid) {
    if (callTime > maxGeneratePasswordCallTime) {
      throw new InvalidPassword();
    }

    password = generatePassword(callTime + 1);
  }

  return password;
}

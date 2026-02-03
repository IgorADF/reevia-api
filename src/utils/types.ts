export function isFloat(num: number) {
  return Number(num) === num && !Number.isInteger(num);
}

export function isValueNullOrUndefined(value: unknown) {
  return value === undefined || value === null;
}

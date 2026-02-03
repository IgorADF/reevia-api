export const periodBreakChar = ':';

export class ValidateAgendaPeriod {
  static execute(value: string | undefined) {
    if (!value) {
      return true;
    }

    try {
      const [hh, mm] = value.split(periodBreakChar);

      if (hh.length != 2) {
        throw new Error('Invalid period. ');
      }

      if (mm.length != 2) {
        throw new Error('Invalid period. ');
      }

      const n_hh = Number(hh);
      if (isNaN(n_hh)) {
        throw new Error('Invalid period. ');
      }

      const n_mm = Number(mm);
      if (isNaN(n_mm)) {
        throw new Error('Invalid period. ');
      }

      return true;
    } catch {
      return false;
    }
  }
}

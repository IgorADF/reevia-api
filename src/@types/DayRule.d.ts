interface DayRuleNoAvailable {
  is_available: false;
  first_period_start: undefined;
  first_period_end: undefined;
  has_second_period: false;
  second_period_start: undefined;
  second_period_end: undefined;
}

interface DayRuleAvailableNoSecondPeriod {
  is_available: true;
  first_period_start: string;
  first_period_end: string;
  has_second_period: false;
  second_period_start: undefined;
  second_period_end: undefined;
}

interface DayRuleAvailableSecondPeriod {
  is_available: true;
  first_period_start: string;
  first_period_end: string;
  has_second_period: true;
  second_period_start: string;
  second_period_end: string;
}

export type DayRule =
  | DayRuleNoAvailable
  | DayRuleAvailableNoSecondPeriod
  | DayRuleAvailableSecondPeriod;

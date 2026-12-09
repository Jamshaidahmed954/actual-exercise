import { useEffect, useEffectEvent, useState } from 'react';

import {
  currentDay,
  differenceInCalendarDays,
  isValidYearMonthDay,
} from '@actual-app/core/shared/months';

import { useLocalPref } from './useLocalPref';

const DAYS_AWAY_THRESHOLD = 7;

/**
 * Whether to greet the user with the "Welcome back" panel, given the day
 * this budget was last opened on this device and today's date (both
 * `YYYY-MM-DD`). A missing value means this is the first open. Malformed or
 * future values are treated as "don't show".
 */
export function shouldShowWelcomeBack(
  lastSeen: string | undefined,
  today: string,
): boolean {
  if (!lastSeen || !isValidYearMonthDay(lastSeen)) {
    return false;
  }
  return differenceInCalendarDays(today, lastSeen) >= DAYS_AWAY_THRESHOLD;
}

/**
 * Decides once, when the budget is opened, whether to show the "Welcome
 * back" panel, then records today as the last visit. Mount it once per
 * budget (keyed by budget id) so the decision runs on each budget open.
 */
export function useWelcomeBack() {
  const [lastSeen, setLastSeen] = useLocalPref('welcomeBack.lastSeen');
  const [isVisible, setIsVisible] = useState(() =>
    shouldShowWelcomeBack(lastSeen, currentDay()),
  );

  const recordVisit = useEffectEvent(() => setLastSeen(currentDay()));
  useEffect(() => recordVisit(), []);

  return { isVisible, dismiss: () => setIsVisible(false) };
}

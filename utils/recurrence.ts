import { addDays, addWeeks, addMonths, getDay, setDay, nextDay, Day } from 'date-fns';
import { Recurrence } from '@/types';

const WEEKDAYS: Record<string, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export interface ParsedRecurrence {
  recurrence?: Recurrence;
  calculatedDueDate?: Date;
  cleanedText: string;
}

export function parseRecurrence(text: string): ParsedRecurrence {
  let cleanedText = text;
  let recurrence: Recurrence | undefined;
  let calculatedDueDate: Date | undefined;

  // Pattern: "every Friday" or "every monday" etc.
  const weekdayRegex = /\bevery\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i;
  const weekdayMatch = text.match(weekdayRegex);

  if (weekdayMatch) {
    const dayName = weekdayMatch[1].toLowerCase();
    const targetDay = WEEKDAYS[dayName];
    recurrence = {
      type: 'weekly',
      interval: 1,
      dayOfWeek: targetDay,
    } as any; // Type assertion since we expanded Recurrence type

    // Calculate next occurrence of this weekday
    const today = new Date();
    calculatedDueDate = nextDay(today, targetDay as Day);
    cleanedText = text.replace(weekdayMatch[0], '');
    return { recurrence, calculatedDueDate, cleanedText };
  }

  // Pattern: "every 3 days" or "every 2 weeks" etc.
  const intervalRegex = /\bevery\s+(\d+)\s+(day|week|month)s?\b/i;
  const intervalMatch = text.match(intervalRegex);

  if (intervalMatch) {
    const interval = parseInt(intervalMatch[1], 10);
    const unit = intervalMatch[2].toLowerCase() as 'daily' | 'weekly' | 'monthly' | 'day' | 'week' | 'month';
    
    let type: 'daily' | 'weekly' | 'monthly' = 'daily';
    if (unit === 'week' || unit === 'weekly') type = 'weekly';
    if (unit === 'month' || unit === 'monthly') type = 'monthly';

    recurrence = { type, interval };
    cleanedText = text.replace(intervalMatch[0], '');
    return { recurrence, cleanedText };
  }

  // Pattern: "every day", "every week", "every month"
  const simpleRegex = /\bevery\s+(day|week|month)\b/i;
  const simpleMatch = text.match(simpleRegex);

  if (simpleMatch) {
    const unit = simpleMatch[1].toLowerCase();
    let type: 'daily' | 'weekly' | 'monthly' = 'daily';
    if (unit === 'week') type = 'weekly';
    if (unit === 'month') type = 'monthly';

    recurrence = { type, interval: 1 };
    cleanedText = text.replace(simpleMatch[0], '');
    return { recurrence, cleanedText };
  }

  return { cleanedText };
}

export function calculateNextDueDate(currentDueDateStr: string | undefined, recurrence: Recurrence): Date | null {
  const baseDate = currentDueDateStr ? new Date(currentDueDateStr) : new Date();

  // If we have a specific day of the week (e.g., weekly on Friday)
  if (recurrence.type === 'weekly' && (recurrence as any).dayOfWeek !== undefined) {
    const targetDay = (recurrence as any).dayOfWeek;
    // Add weeks based on interval, then set the weekday
    const nextWeekDate = addWeeks(baseDate, recurrence.interval);
    return nextDay(baseDate, targetDay as Day); // Or nextDay(addWeeks(baseDate, recurrence.interval - 1), targetDay)
  }

  switch (recurrence.type) {
    case 'daily':
      return addDays(baseDate, recurrence.interval);
    case 'weekly':
      return addWeeks(baseDate, recurrence.interval);
    case 'monthly':
      return addMonths(baseDate, recurrence.interval);
    default:
      return null;
  }
}

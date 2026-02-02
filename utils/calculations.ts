
import { UserSettings, EarningState } from '../types';

/**
 * Calculates how many working days have passed in the current month up to (but not including) today.
 */
export const getWorkingDaysPassed = (settings: UserSettings): number => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  
  let passedCount = 0;
  let totalWeekdaysInMonth = 0;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dayOfWeek = date.getDay();
    const isWeekday = dayOfWeek !== 0 && dayOfWeek !== 6;
    
    if (isWeekday) {
      totalWeekdaysInMonth++;
      if (d < today) {
        passedCount++;
      }
    }
  }

  const scalingFactor = settings.workingDaysPerMonth / totalWeekdaysInMonth;
  return passedCount * scalingFactor;
};

export const calculateCurrentEarnings = (settings: UserSettings): EarningState => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  
  const currentTimeInSeconds = (hours * 3600) + (minutes * 60) + seconds;

  // --- 1. Working Hours Calculation (9:00-12:00, 13:00-End) ---
  const startSeconds = 9 * 3600;
  const breakStartSeconds = 12 * 3600;
  const breakEndSeconds = 13 * 3600;
  const totalWorkSeconds = settings.workingHoursPerDay * 3600;
  const endSeconds = startSeconds + totalWorkSeconds + (breakEndSeconds - breakStartSeconds);

  const hourlyRate = settings.monthlySalary / (settings.workingDaysPerMonth * settings.workingHoursPerDay);
  const perSecondRate = hourlyRate / 3600;

  let workedSecondsToday = 0;
  let status: EarningState['status'] = 'pending';
  let isWorking = false;

  if (currentTimeInSeconds < startSeconds) {
    workedSecondsToday = 0;
    status = 'pending';
  } else if (currentTimeInSeconds < breakStartSeconds) {
    workedSecondsToday = currentTimeInSeconds - startSeconds;
    status = 'working';
    isWorking = true;
  } else if (currentTimeInSeconds < breakEndSeconds) {
    workedSecondsToday = breakStartSeconds - startSeconds;
    status = 'break';
  } else if (currentTimeInSeconds < endSeconds) {
    workedSecondsToday = (breakStartSeconds - startSeconds) + (currentTimeInSeconds - breakEndSeconds);
    status = 'working';
    isWorking = true;
  } else {
    workedSecondsToday = totalWorkSeconds;
    status = 'finished';
  }

  const dailyTotal = workedSecondsToday * perSecondRate;
  const workingDaysPassed = getWorkingDaysPassed(settings);
  const monthlyTotal = (workingDaysPassed * (settings.workingHoursPerDay * hourlyRate)) + dailyTotal;

  // --- 2. Cycle-based Calculation (Payday to Payday) ---
  const todayDay = now.getDate();
  let cycleStart: Date;
  let cycleEnd: Date;

  if (todayDay >= settings.payDay) {
    cycleStart = new Date(year, month, settings.payDay);
    cycleEnd = new Date(year, month + 1, settings.payDay);
  } else {
    cycleStart = new Date(year, month - 1, settings.payDay);
    cycleEnd = new Date(year, month, settings.payDay);
  }

  const totalCycleSeconds = (cycleEnd.getTime() - cycleStart.getTime()) / 1000;
  const secondsElapsedInCycle = (now.getTime() - cycleStart.getTime()) / 1000;
  
  const calendarSecondRate = settings.monthlySalary / totalCycleSeconds;
  const calendarMonthlyTotal = secondsElapsedInCycle * calendarSecondRate;
  const cycleProgress = (secondsElapsedInCycle / totalCycleSeconds) * 100;

  return {
    dailyTotal,
    monthlyTotal,
    calendarMonthlyTotal,
    currentSecondRate: perSecondRate,
    calendarSecondRate,
    isWorking,
    status,
    cycleProgress
  };
};

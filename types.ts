
export interface UserSettings {
  monthlySalary: number;
  workingDaysPerMonth: number;
  workingHoursPerDay: number;
  payDay: number; // Day of month when salary is paid (1-31)
}

export interface EarningState {
  dailyTotal: number;
  monthlyTotal: number;
  calendarMonthlyTotal: number; // 24/7 cycle tracking
  currentSecondRate: number;
  calendarSecondRate: number; // 24/7 cycle rate
  isWorking: boolean;
  status: 'pending' | 'working' | 'break' | 'finished';
  cycleProgress: number; // Percentage of pay cycle completed
}

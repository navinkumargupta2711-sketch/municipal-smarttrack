export const toLocalDateKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const getRegistrationDateKey = (registrationDate?: string | null): string | null => {
  if (!registrationDate) return null;

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(registrationDate);
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return toLocalDateKey(date) === registrationDate ? registrationDate : null;
  }

  const date = new Date(registrationDate);
  return Number.isNaN(date.getTime()) ? null : toLocalDateKey(date);
};

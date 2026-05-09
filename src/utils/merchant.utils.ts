/**
 * Checks if a merchant is currently open based on their opening and closing times.
 * Times are expected in "HH:mm" format.
 */
export function isMerchantOpen(openingTime: string | null, closingTime: string | null): boolean {
  if (!openingTime || !closingTime) return true; // Default to open if no times set (as fallback)

  const now = new Date();
  const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();

  const [openHours, openMinutes] = openingTime.split(':').map(Number);
  const [closeHours, closeMinutes] = closingTime.split(':').map(Number);

  const openTotalMinutes = openHours * 60 + openMinutes;
  let closeTotalMinutes = closeHours * 60 + closeMinutes;

  // Handle case where closing time is early next morning (e.g., 02:00)
  if (closeTotalMinutes < openTotalMinutes) {
    // If it's before the closing time in early morning, it's still "today" for the merchant
    if (currentTotalMinutes < closeTotalMinutes) {
        return true;
    }
    // If it's after opening time, it's open
    return currentTotalMinutes >= openTotalMinutes;
  }

  return currentTotalMinutes >= openTotalMinutes && currentTotalMinutes < closeTotalMinutes;
}

/**
 * Formats time string "HH:mm" to a more readable format e.g. "08:00 AM"
 */
export function formatTime(time: string | null): string {
  if (!time) return 'N/A';
  const [hours, minutes] = time.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayHours = h % 12 || 12;
  return `${displayHours}:${minutes} ${ampm}`;
}

/**
 * Checks if the application itself is open for orders.
 * The app is closed from 22:00 to 06:00.
 */
export function isAppOpen(): boolean {
  const now = new Date();
  const hours = now.getHours();
  // App is open between 06:00 and 21:59.
  return hours >= 6 && hours < 22;
}

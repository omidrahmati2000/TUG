/**
 * Date utility functions for the API Gateway
 */

export class DateUtils {
  /**
   * Get timestamp for N days ago
   */
  static getDaysAgo(days: number): number {
    return Date.now() - (days * 24 * 60 * 60 * 1000);
  }

  /**
   * Get timestamp for start of today
   */
  static getStartOfToday(): number {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  }

  /**
   * Get timestamp for end of today
   */
  static getEndOfToday(): number {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();
  }

  /**
   * Get current timestamp
   */
  static getCurrentTimestamp(): number {
    return Date.now();
  }

  /**
   * Convert timestamp to ISO string
   */
  static timestampToISO(timestamp: number): string {
    return new Date(timestamp).toISOString();
  }

  /**
   * Validate if timestamp is valid
   */
  static isValidTimestamp(timestamp: number): boolean {
    return !isNaN(timestamp) && timestamp > 0 && timestamp <= Date.now();
  }
}
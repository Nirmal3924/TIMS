/**
 * Date Formatter Utility
 * Comprehensive date formatting functions for the Student Management System
 */

/**
 * Format date to readable string
 * @param {Date|string|number} date - Date input
 * @param {string} format - Output format (default: 'DD/MM/YYYY')
 * @returns {string} Formatted date
 */
export const formatDate = (date, format = "DD/MM/YYYY") => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");
  const formatMap = {
    "DD/MM/YYYY": `${day}/${month}/${year}`,
    "MM/DD/YYYY": `${month}/${day}/${year}`,
    "YYYY-MM-DD": `${year}-${month}-${day}`,
    "DD MMM YYYY": `${day} ${getMonthName(d.getMonth())} ${year}`,
    "DD MMMM YYYY": `${day} ${getMonthName(d.getMonth(), true)} ${year}`,
    "DD/MM/YYYY HH:mm": `${day}/${month}/${year} ${hours}:${minutes}`,
    "YYYY-MM-DD HH:mm:ss": `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
    "MMMM DD, YYYY": `${getMonthName(d.getMonth(), true)} ${parseInt(day)}, ${year}`,
  };
  return formatMap[format] || formatMap["DD/MM/YYYY"];
};

/**
 * Get month name
 * @param {number} month - Month index (0-11)
 * @param {boolean} full - Return full name (default: false for short)
 * @returns {string} Month name
 */
export const getMonthName = (month, full = false) => {
  const monthsShort = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const monthsFull = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return full ? monthsFull[month] : monthsShort[month];
};

/**
 * Get relative time (e.g., "2 days ago", "Just now")
 * @param {Date|string|number} date - Date input
 * @returns {string} Relative time string
 */
export const getRelativeTime = (date) => {
  if (!date) return "";
  const now = new Date();
  const targetDate = new Date(date);
  const diffMs = now.getTime() - targetDate.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffSecs < 60) return "Just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return formatDate(date, "DD MMM YYYY");
};

/**
 * Check if a date is today
 * @param {Date|string|number} date - Date input
 * @returns {boolean} True if date is today
 */
export const isToday = (date) => {
  if (!date) return false;
  const d = new Date(date);
  const today = new Date();
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
};

/**
 * Format date for API (ISO format without timezone)
 * @param {Date|string|number} date - Date input
 * @returns {string} ISO date string (YYYY-MM-DD)
 */
export const formatDateForApi = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/**
 * Format time only
 * @param {Date|string|number} date - Date input
 * @param {boolean} twelveHour - Use 12-hour format
 * @returns {string} Formatted time
 */
export const formatTime = (date, twelveHour = false) => {
  if (!date) return "";
  const d = new Date(date);
  if (twelveHour) {
    const hours = d.getHours() % 12 || 12;
    const ampm = d.getHours() >= 12 ? "PM" : "AM";
    return `${String(hours).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} ${ampm}`;
  }
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

/**
 * Get duration between two dates
 * @param {Date|string|number} start - Start date
 * @param {Date|string|number} end - End date
 * @returns {Object} Duration object
 */
export const getDuration = (start, end) => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffMs = endDate.getTime() - startDate.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds, totalMs: diffMs };
};

export default {
  formatDate,
  getMonthName,
  getRelativeTime,
  isToday,
  formatDateForApi,
  formatTime,
  getDuration,
};

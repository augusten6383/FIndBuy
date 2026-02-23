/**
 * Formats a price based on the user's current locale and timezone.
 * Defaults to USD if timezone is not India.
 * 
 * @param amount - The price amount to format
 * @returns The formatted price string (e.g., "₹500" or "$10")
 */
export const formatPrice = (amount: number | string): string => {
    // Detect user's timezone
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const isIndia = timeZone === 'Asia/Kolkata' || timeZone.includes('India');

    const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(numericAmount)) return '';

    if (isIndia) {
        return `₹${numericAmount}`;
    }

    // Default to USD
    return `$${numericAmount}`;
};

/**
 * Gets the currency symbol based on the user's current locale.
 */
export const getCurrencySymbol = (): string => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const isIndia = timeZone === 'Asia/Kolkata' || timeZone.includes('India');
    return isIndia ? '₹' : '$';
};

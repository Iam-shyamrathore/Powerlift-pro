/**
 * Calculates the powerlifting weight class based on bodyweight in kg.
 * This is a simplified example for men's categories.
 * @param {number} bodyweight - The user's bodyweight in kilograms.
 * @returns {string} The corresponding weight class.
 */
const calculateWeightCategory = (bodyweight) => {
    if (bodyweight <= 59) return 'Up to 59kg';
    if (bodyweight <= 66) return '66kg';
    if (bodyweight <= 74) return '74kg';
    if (bodyweight <= 83) return '83kg';
    if (bodyweight <= 93) return '93kg';
    if (bodyweight <= 105) return '105kg';
    if (bodyweight <= 120) return '120kg';
    return '120kg+';
};

module.exports = {
    calculateWeightCategory,
};

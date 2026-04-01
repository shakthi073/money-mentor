export const calculateFutureValue = (currentAmount, years, inflationRate = 6) => {
  if (years < 0) return currentAmount;
  return Math.round(currentAmount * Math.pow(1 + inflationRate / 100, years));
};

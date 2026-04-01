import { calculateFutureValue } from "./inflation";

export const calculateFIRE = ({
  currentAge,
  targetAge,
  baseExpense,
  yearlySavings,
  lifestyleMultiplier = 1,
  expectedReturnRate = 12,
  inflationRate = 6
}) => {
  const yearsToRetire = parseInt(targetAge) - parseInt(currentAge);
  
  if (yearsToRetire <= 0) {
    return { error: "Target age must be greater than current age." };
  }

  // Calculate actual inflated expenses
  const futureMonthlyExpense = calculateFutureValue(
    baseExpense * lifestyleMultiplier,
    yearsToRetire,
    inflationRate
  );

  // According to 4% rule
  const fireAmountNeeded = futureMonthlyExpense * 12 * 25;

  // Let's calculate the recommended SIP based on expected return rate (FV = P * [ (1 + r)^n - 1 ] / r * (1 + r)) 
  const r = expectedReturnRate / 100 / 12; // monthly rate
  const n = yearsToRetire * 12; // total months
  
  // SIP needed to reach fireAmountNeeded
  let recommendedSIP = 0;
  if (n > 0 && r > 0) {
    recommendedSIP = Math.round(
      fireAmountNeeded / (((Math.pow(1 + r, n) - 1) / r) * (1 + r))
    );
  } else if (n > 0) {
    recommendedSIP = Math.round(fireAmountNeeded / n);
  }

  // Calculate realistic years to fire given current yearlySavings
  let actualYearsToFire = null;
  const monthlySavings = yearlySavings / 12;
  
  if (monthlySavings > 0) {
    // How long will it take current monthlySavings to reach fireAmountNeeded?
    // Math.log((FV * r) / (PMT * (1+r)) + 1) / Math.log(1+r)
    const pmt = monthlySavings;
    const numerator = fireAmountNeeded * r / (pmt * (1 + r)) + 1;
    if (numerator > 0) {
      const months = Math.log(numerator) / Math.log(1 + r);
      actualYearsToFire = parseFloat((months / 12).toFixed(1));
    }
  }

  return {
    yearsToRetire,
    futureMonthlyExpense,
    fireAmountNeeded,
    recommendedSIP,
    actualYearsToFire
  };
};

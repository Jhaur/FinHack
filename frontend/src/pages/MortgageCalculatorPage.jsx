import MortgageCalculator from "../components/MortgageCalculator";

export default function MortgageCalculatorPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Mortgage Calculator</h1>
        <p className="text-sm text-white/50 mt-1">
          Estimate your monthly mortgage repayment based on property price, loan amount, interest rate, and tenure.
        </p>
      </div>
      <MortgageCalculator propertyPrice={1000000} />
    </div>
  );
}

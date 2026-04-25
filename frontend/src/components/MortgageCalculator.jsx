import { useState, useMemo } from "react";

function formatRM(value) {
  return `RM ${Number(value).toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function calculateMortgage({ loanAmount, interestRate, tenure }) {
  const n = tenure * 12; // total months
  const monthlyRate = interestRate / 100 / 12;

  let monthlyRepayment;
  let monthlyInterest;
  let monthlyPrincipal;

  if (interestRate === 0) {
    monthlyRepayment = Math.round((loanAmount / n) * 100) / 100;
    monthlyInterest = 0;
    monthlyPrincipal = monthlyRepayment;
  } else {
    const factor = Math.pow(1 + monthlyRate, n);
    monthlyRepayment =
      Math.round((loanAmount * ((monthlyRate * factor) / (factor - 1))) * 100) /
      100;
    monthlyInterest = Math.round(loanAmount * monthlyRate * 100) / 100;
    monthlyPrincipal =
      Math.round((monthlyRepayment - monthlyInterest) * 100) / 100;
  }

  const totalPayment = Math.round(monthlyRepayment * n * 100) / 100;
  const totalInterest = Math.round((totalPayment - loanAmount) * 100) / 100;

  return {
    monthlyRepayment,
    monthlyPrincipal,
    monthlyInterest,
    totalPayment,
    totalInterest,
  };
}

export { calculateMortgage };

export default function MortgageCalculator({ propertyPrice = 0 }) {
  const [price, setPrice] = useState(propertyPrice);
  const [loanPercent, setLoanPercent] = useState(90);
  const [interestRate, setInterestRate] = useState(4.5);
  const [tenure, setTenure] = useState(30);

  const loanAmount = Math.round(clamp(price * (loanPercent / 100), 0, price) * 100) / 100;
  const downpayment = Math.round((price - loanAmount) * 100) / 100;
  const downpaymentPercent = price > 0 ? Math.round((downpayment / price) * 100) : 0;
  const clampedTenure = clamp(tenure, 1, 35);

  const mortgage = useMemo(() => {
    if (loanAmount <= 0 || clampedTenure <= 0) {
      return {
        monthlyRepayment: 0,
        monthlyPrincipal: 0,
        monthlyInterest: 0,
        totalPayment: 0,
        totalInterest: 0,
      };
    }
    return calculateMortgage({
      loanAmount,
      interestRate: Math.max(interestRate, 0),
      tenure: clampedTenure,
    });
  }, [loanAmount, interestRate, clampedTenure]);

  const principalPercent =
    mortgage.monthlyRepayment > 0
      ? Math.round((mortgage.monthlyPrincipal / mortgage.monthlyRepayment) * 100)
      : 0;
  const interestPercent = 100 - principalPercent;

  return (
    <div className="glass-medium rounded-xl p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-6">Mortgage Calculator</h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Mortgage Breakdown */}
        <div className="space-y-6">
          {/* Monthly Repayment */}
          <div className="bg-blue-50 rounded-lg p-5">
            <p className="text-sm text-gray-500 mb-1">Monthly Repayment</p>
            <p className="text-3xl font-bold text-blue-600">
              {formatRM(mortgage.monthlyRepayment)}
            </p>
            <p className="text-xs text-gray-400 mt-1">per month</p>
          </div>

          {/* Principal vs Interest Bar */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">
              Monthly Breakdown
            </p>
            <div className="flex h-4 rounded-full overflow-hidden bg-gray-100">
              <div
                className="bg-blue-600 transition-all duration-300"
                style={{ width: `${principalPercent}%` }}
                title={`Principal: ${principalPercent}%`}
              />
              <div
                className="bg-amber-400 transition-all duration-300"
                style={{ width: `${interestPercent}%` }}
                title={`Interest: ${interestPercent}%`}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                <span className="text-gray-600">
                  Principal: {formatRM(mortgage.monthlyPrincipal)} ({principalPercent}%)
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                <span className="text-gray-600">
                  Interest: {formatRM(mortgage.monthlyInterest)} ({interestPercent}%)
                </span>
              </span>
            </div>
          </div>

          {/* Upfront Costs */}
          <div className="border-t border-gray-200 pt-4">
            <p className="text-sm font-semibold text-gray-700 mb-3">Upfront Costs</p>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Downpayment</span>
              <span className="text-sm font-semibold text-gray-900">
                {formatRM(downpayment)}{" "}
                <span className="text-gray-400 font-normal">
                  ({downpaymentPercent}%)
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Input Fields */}
        <div className="space-y-5">
          {/* Property Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Property Price (RM)
            </label>
            <input
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
              className="w-full border border-gray-200 bg-white/60 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition-colors placeholder:text-gray-400"
              placeholder="Enter property price"
            />
          </div>

          {/* Loan Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Loan Amount (RM)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="0"
                max={price}
                value={loanAmount}
                onChange={(e) => {
                  const val = clamp(Number(e.target.value), 0, price);
                  setLoanPercent(price > 0 ? (val / price) * 100 : 0);
                }}
                className="flex-1 border border-gray-200 bg-white/60 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition-colors placeholder:text-gray-400"
                placeholder="Loan amount"
              />
              <span className="text-sm text-gray-500 whitespace-nowrap w-14 text-right">
                {Math.round(loanPercent)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={loanPercent}
              onChange={(e) => setLoanPercent(Number(e.target.value))}
              className="w-full mt-2 accent-blue-600"
            />
          </div>

          {/* Interest Rate */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Interest Rate (% p.a.)
            </label>
            <input
              type="number"
              min="0"
              max="20"
              step="0.1"
              value={interestRate}
              onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value)))}
              className="w-full border border-gray-200 bg-white/60 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition-colors placeholder:text-gray-400"
              placeholder="Annual interest rate"
            />
          </div>

          {/* Loan Tenure */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Loan Tenure (Years)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max="35"
                value={tenure}
                onChange={(e) =>
                  setTenure(clamp(Number(e.target.value), 1, 35))
                }
                className="flex-1 border border-gray-200 bg-white/60 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none transition-colors placeholder:text-gray-400"
                placeholder="Loan tenure"
              />
              <span className="text-sm text-gray-500 whitespace-nowrap">
                years
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="35"
              step="1"
              value={clampedTenure}
              onChange={(e) => setTenure(Number(e.target.value))}
              className="w-full mt-2 accent-blue-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

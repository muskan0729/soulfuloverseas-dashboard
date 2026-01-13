const steps = [
  "Business Info",
  "Company & Bank",
  "Directors",
];

const ProgressBar = ({ currentStep }) => {
  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="mb-8">
      {/* Progress Line */}
      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="absolute h-full bg-[#b58351] transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step Labels */}
      <div className="flex justify-between mt-3 text-sm">
        {steps.map((label, index) => {
          const step = index + 1;
          return (
            <div
              key={label}
              className={`font-medium ${
                step === currentStep
                  ? "text-[#b58351]"
                  : step < currentStep
                  ? "text-green-600"
                  : "text-gray-400"
              }`}
            >
              {label}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressBar;

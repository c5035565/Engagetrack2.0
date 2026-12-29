import React from "react";

interface EngagementProgressBarProps {
  progress: number;
  label?: string;
  color?: string;
}

const EngagementProgressBar: React.FC<EngagementProgressBarProps> = ({
  progress,
  label = "Engagement Progress",
  color = "bg-blue-600",
}) => {
  // Keep progress between 0 and 100
  const safeProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className="w-full rounded-lg bg-white p-5 shadow">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">
          {label}
        </h3>

        <span className="text-sm font-semibold text-gray-900">
          {safeProgress}%
        </span>
      </div>

      <div
        className="h-3 w-full overflow-hidden rounded-full bg-gray-200"
        role="progressbar"
        aria-label={label}
        aria-valuenow={safeProgress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${safeProgress}%` }}
        />
      </div>
    </div>
  );
};

export default EngagementProgressBar;
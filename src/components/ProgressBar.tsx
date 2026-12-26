import "../css/ProgressBar.css";

interface ProgressBarProps {
  percentage: number;
  label: string;
}

function ProgressBar({
  percentage,
  label,
}: ProgressBarProps) {

// keep the percentage between 0 and 100 and handle invalid numbers
  const safePercentage = Number.isFinite(percentage)?Math.min(100,Math.max(0,percentage)):0;

  return (
    <div
      className="progress-bar"
      role="progressbar"
      aria-label={label}
      aria-valuenow={safePercentage}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="progress-fill"
        style={{ width: `${safePercentage}%` }}
      />
    </div>
  );
}

export default ProgressBar;
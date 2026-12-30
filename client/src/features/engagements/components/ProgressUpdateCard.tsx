import StatusBadge from "./StatusBadge";
import React from "react";
import type { ProgressUpdate } from "../types/manualProgress.types";

interface ProgressUpdateCardProps {
  update: ProgressUpdate;
  studentName?: string;
  activityName?: string;
  onEdit?: (update: ProgressUpdate) => void;
  onDelete?: (id: string) => void;
}

const ProgressUpdateCard: React.FC<ProgressUpdateCardProps> = ({
  update,
  studentName,
  activityName,
  onEdit,
  onDelete,
}) => {
  const progress = Math.min(
    100,
    Math.max(0, update.progressPercentage)
  );

  const formattedDate = new Date(update.updatedAt).toLocaleDateString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );

  const progressColor =
    progress === 100
      ? "bg-green-500"
      : progress >= 50
      ? "bg-blue-500"
      : progress > 0
      ? "bg-yellow-500"
      : "bg-gray-400";

  const handleDelete = () => {
    if (
      window.confirm(
        "Are you sure you want to delete this progress update?"
      )
    ) {
      onDelete?.(update.id);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            {activityName || `Activity ${update.activityId}`}
          </h3>

          <p className="text-sm text-gray-500 mt-1">
            Student: {studentName || update.studentId}
          </p>
        </div>

        <StatusBadge status={update.status} />
      </div>

      {/* Progress */}
      <div className="mt-5">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">
            Progress
          </span>

          <span className="text-sm font-semibold text-gray-800">
            {progress}%
          </span>
        </div>

        <div
          className="w-full bg-gray-200 rounded-full h-3 overflow-hidden"
          role="progressbar"
          aria-label="Activity progress"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`${progressColor} h-3 rounded-full transition-all duration-500`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Description */}
      <div className="mt-5">
        <h4 className="text-sm font-semibold text-gray-700 mb-1">
          Progress Description
        </h4>

        <p className="text-sm text-gray-600 leading-relaxed">
          {update.description || "No description provided."}
        </p>
      </div>

      {/* Teacher Feedback */}
      {update.teacherFeedback && (
        <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-3">
          <h4 className="text-sm font-semibold text-blue-800 mb-1">
            Teacher Feedback
          </h4>

          <p className="text-sm text-blue-700">
            {update.teacherFeedback}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-5 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-xs text-gray-500">
          <p>Last updated: {formattedDate}</p>
          <p className="mt-1">Updated by: {update.updatedBy}</p>
        </div>

        <div className="flex gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(update)}
              className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              Edit
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressUpdateCard;
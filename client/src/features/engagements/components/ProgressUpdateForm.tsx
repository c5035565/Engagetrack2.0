import React, { useState } from "react";
import type {
  ProgressUpdateFormData,
} from "../types/manualProgress.types";

interface ProgressUpdateFormProps {
  initialData?: ProgressUpdateFormData;
  projectId: string;
  students: {
    id: string;
    name: string;
  }[];
  activities: {
    id: string;
    name: string;
  }[];
  onSubmit: (data: ProgressUpdateFormData) => Promise<void>;
  onCancel?: () => void;
}

const ProgressUpdateForm: React.FC<ProgressUpdateFormProps> = ({
  projectId,
  students,
  activities,
  onSubmit,
  onCancel,
  initialData,
}) => {
  const [formData, setFormData] =
    useState<ProgressUpdateFormData>(initialData ?? {
      projectId,
      studentId: "",
      activityId: "",
      progressPercentage: 0,
      status: "Pending",
      description: "",
      teacherFeedback: "",
    });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "progressPercentage"
          ? Number(value)
          : value,
    }));

    setSuccess(false);
    setError("");
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!formData.studentId || !formData.activityId) {
      setError("Please select a student and activity.");
      return;
    }

    if (
      formData.progressPercentage < 0 ||
      formData.progressPercentage > 100
    ) {
      setError("Progress must be between 0 and 100.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Please provide a progress description.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      await onSubmit({
        ...formData,
        projectId,
      });

      setSuccess(true);

      setFormData({
        projectId,
        studentId: "",
        activityId: "",
        progressPercentage: 0,
        status: "Pending",
        description: "",
        teacherFeedback: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save progress update."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          Manual Progress Update
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Record student project activities and progress.
        </p>
      </div>

      {success && (
        <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700">
          Progress update saved successfully.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-lg bg-red-50 text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Student Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Student / Team Member
          </label>

          <select
            name="studentId"
            value={formData.studentId}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          >
            <option value="">Select student</option>

            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </select>
        </div>

        {/* Activity Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Project Activity / Task
          </label>

          <select
            name="activityId"
            value={formData.activityId}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          >
            <option value="">Select activity</option>

            {activities.map((activity) => (
              <option key={activity.id} value={activity.id}>
                {activity.name}
              </option>
            ))}
          </select>
        </div>

        {/* Progress Percentage */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Progress Percentage
          </label>

          <div className="flex items-center gap-4">
            <input
              type="range"
              name="progressPercentage"
              min="0"
              max="100"
              step="5"
              value={formData.progressPercentage}
              onChange={handleChange}
              className="w-full"
            />

            <span className="font-semibold text-blue-600 w-14">
              {formData.progressPercentage}%
            </span>
          </div>

          <div className="mt-2">
            <input
              type="number"
              name="progressPercentage"
              min="0"
              max="100"
              value={formData.progressPercentage}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
          </div>
        </div>

        {/* Activity Status */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Activity Status
          </label>

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          >
            <option value="Pending">Pending</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Progress Description */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Progress Description
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            required
            placeholder="Describe the work completed and current progress..."
            className="w-full border rounded-lg p-3"
          />
        </div>

        {/* Teacher Feedback */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Teacher Feedback
          </label>

          <textarea
            name="teacherFeedback"
            value={formData.teacherFeedback}
            onChange={handleChange}
            rows={3}
            placeholder="Enter feedback and recommendations..."
            className="w-full border rounded-lg p-3"
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-5 py-2 border rounded-lg"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Progress Update"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProgressUpdateForm;
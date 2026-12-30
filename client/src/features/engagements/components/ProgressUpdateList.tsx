import StatusBadge from "./StatusBadge";
import React, { useMemo, useState } from "react";
import type {
  ProgressUpdate,
  ActivityStatus,
} from "../types/manualProgress.types";


interface ProgressUpdateListProps {
  updates: ProgressUpdate[];
  loading?: boolean;
  error?: string | null;
  onEdit?: (update: ProgressUpdate) => void;
  onDelete?: (id: string) => void;
}

const ProgressUpdateList: React.FC<ProgressUpdateListProps> = ({
  updates,
  loading = false,
  error = null,
  onEdit,
  onDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<ActivityStatus | "All">("All");

  const filteredUpdates = useMemo(() => {
    return updates.filter((update) => {
      const matchesSearch =
        update.description
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        update.studentId
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        update.activityId
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        update.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [updates, searchTerm, statusFilter]);

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 text-center">
        Loading progress updates...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="bg-red-50 text-red-700 rounded-xl p-6"
      >
        {error}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Progress Updates
          </h2>

          <p className="text-sm text-gray-500">
            Review manually recorded student project progress.
          </p>
        </div>

        <span className="text-sm text-gray-500">
          {filteredUpdates.length} records found
        </span>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">

        <input
          type="text"
          placeholder="Search student, activity or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 border rounded-lg px-4 py-2"
        />

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as ActivityStatus | "All"
            )
          }
          className="border rounded-lg px-4 py-2"
        >
          <option value="All">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Progress Update Records */}
      {filteredUpdates.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No progress updates found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead>
              <tr className="border-b text-sm text-gray-500">
                <th className="py-3 px-3">Student ID</th>
                <th className="py-3 px-3">Activity ID</th>
                <th className="py-3 px-3">Progress</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Updated</th>
                <th className="py-3 px-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUpdates.map((update) => (
                <tr
                  key={update.id}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="py-4 px-3 font-medium">
                    {update.studentId}
                  </td>

                  <td className="py-4 px-3">
                    {update.activityId}
                  </td>

                  <td className="py-4 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(
                                0,
                                update.progressPercentage
                              )
                            )}%`,
                          }}
                        />
                      </div>

                      <span className="text-sm font-medium">
                        {update.progressPercentage}%
                      </span>
                    </div>
                  </td>

                  <td className="py-4 px-3">
                    <StatusBadge status={update.status} />
                  </td>

                  <td className="py-4 px-3 text-sm text-gray-600 max-w-xs">
                    {update.description}
                  </td>

                  <td className="py-4 px-3 text-sm text-gray-500">
                    {formatDate(update.updatedAt)}
                  </td>

                  <td className="py-4 px-3">
                    <div className="flex gap-2">
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(update)}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Edit
                        </button>
                      )}

                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                "Are you sure you want to delete this progress update?"
                              )
                            ) {
                              onDelete(update.id);
                            }
                          }}
                          className="text-red-600 hover:underline text-sm"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}
    </div>
  );
};

export default ProgressUpdateList;
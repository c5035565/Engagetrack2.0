import React from "react";

import useProgressUpdates from "../features/engagements/hooks/useProgressUpdates";

import EngagementStats from "../features/engagements/components/EngagementStats";
import EngagementProgressBar from "../features/engagements/components/EngagementProgressBar";
import EngagementTextSummary from "../features/engagements/components/EngagementTextSummary";

interface EngagementDashboardProps {
  projectId: string;
}

const EngagementDashboard: React.FC<EngagementDashboardProps> = ({
  projectId,
}) => {
  const {
    engagements,
    loading,
    error,
    refreshEngagements,
  } = useProgressUpdates(projectId);

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-600">
        Loading engagement data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-700">
        <p>{error}</p>
        <button
          onClick={refreshEngagements}
          className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  const totalStudents = new Set(
    engagements.map((engagement) => engagement.studentId)
  ).size;

  const activeStudents = new Set(
    engagements
      .filter((engagement) => engagement.status === "IN_PROGRESS")
      .map((engagement) => engagement.studentId)
  ).size;

  const averageEngagement =
    engagements.length > 0
      ? engagements.reduce(
          (total, engagement) => total + (engagement.progress ?? 0),
          0
        ) / engagements.length
      : 0;

  const completedActivities = engagements.filter(
    (engagement) => engagement.status === "COMPLETED"
  ).length;

  const totalActivities = engagements.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Engagement Dashboard
          </h1>
          <p className="text-sm text-gray-600">
            Overview of student engagement and progress.
          </p>
        </div>

        <button
          onClick={refreshEngagements}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Refresh Data
        </button>
      </div>

      <EngagementStats
        totalStudents={totalStudents}
        activeStudents={activeStudents}
        averageEngagement={averageEngagement}
        completedActivities={completedActivities}
      />

      <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Overall Engagement Progress
        </h2>

        <EngagementProgressBar
          progress={averageEngagement}
          label="Average student progress"
        />
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Engagement Summary
        </h2>

        <EngagementTextSummary
          totalStudents={totalStudents}
          activeStudents={activeStudents}
          averageEngagement={averageEngagement}
          completedActivities={completedActivities}
          totalActivities={totalActivities}
        />
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Student Progress
        </h2>

        {engagements.length === 0 ? (
          <p className="text-sm text-gray-500">
            No engagement records are available for this project.
          </p>
        ) : (
          <div className="space-y-4">
            {engagements.map((engagement) => (
              <div
                key={engagement.id}
                className="border-b border-gray-100 pb-4 last:border-0"
              >
                <div className="mb-2 flex justify-between gap-4">
                  <span className="font-medium text-gray-800">
                    {engagement.studentName ?? engagement.studentId}
                  </span>

                  <span className="text-sm text-gray-600">
                    {engagement.progress}%
                  </span>
                </div>

                <EngagementProgressBar
                  progress={engagement.progress ?? 0}
                  label="Student progress"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Status: {engagement.status}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default EngagementDashboard;
import React from "react";

interface EngagementStatsProps {
  totalStudents: number;
  activeStudents: number;
  averageEngagement: number;
  completedActivities: number;
}

const EngagementStats: React.FC<EngagementStatsProps> = ({
  totalStudents,
  activeStudents,
  averageEngagement,
  completedActivities,
}) => {
  const stats = [
    {
      title: "Total Students",
      value: totalStudents,
      color: "text-blue-600",
    },
    {
      title: "Active Students",
      value: activeStudents,
      color: "text-green-600",
    },
    {
      title: "Average Engagement",
      value: `${averageEngagement}%`,
      color: "text-purple-600",
    },
    {
      title: "Completed Activities",
      value: completedActivities,
      color: "text-orange-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="rounded-lg bg-white p-5 shadow"
        >
          <h3 className="text-sm font-medium text-gray-500">
            {stat.title}
          </h3>

          <p className={`mt-2 text-3xl font-bold ${stat.color}`}>
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
};

export default EngagementStats;
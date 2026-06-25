import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const Progress = () => {
  const [selectedMetric, setSelectedMetric] = useState("wellness");
  
  // Real data state
  const [progressData, setProgressData] = useState({
    stats: {
      sessions_completed: 0,
      total_sessions: 12,
      completion_percentage: 0,
      current_week: 1,
      total_weeks: 8,
      wellness_score: 45,
      improvement: 0
    },
    wellness_progression: [],
    milestones: [],
    loading: true,
    error: ""
  });

  // Load real data when component mounts
  useEffect(() => {
    loadProgressData();
  }, []);

  const loadProgressData = async () => {
    setProgressData(prev => ({ ...prev, loading: true, error: "" }));
    
    try {
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`${API_BASE}/api/patient/progress`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.status === 'success') {
        const realStats = data.data.stats || {};
        const realWellness = data.data.wellness_progression || [];
        const realMilestones = data.data.milestones || [];
        
        setProgressData(prev => ({
          ...prev,
          stats: {
            sessions_completed: realStats.sessions_completed || 0,
            total_sessions: realStats.total_sessions || 12,
            completion_percentage: realStats.completion_percentage || 0,
            current_week: realStats.current_week || 1,
            total_weeks: realStats.total_weeks || 8,
            wellness_score: realStats.wellness_score || 45,
            improvement: realStats.improvement || 0
          },
          wellness_progression: realWellness.length > 0 ? realWellness : fallbackWellnessData,
          milestones: realMilestones.length > 0 ? realMilestones : fallbackMilestones,
          loading: false
        }));
      } else {
        throw new Error('Failed to load progress');
      }
    } catch (err) {
      console.error('Progress data error:', err);
      setProgressData(prev => ({
        ...prev,
        error: 'Using sample data - book appointments to see real progress',
        wellness_progression: fallbackWellnessData,
        milestones: fallbackMilestones,
        loading: false
      }));
    }
  };

  // Fallback data (same as your original)
  const fallbackWellnessData = [
    { week: 1, score: 45 },
    { week: 2, score: 55 },
    { week: 3, score: 62 },
    { week: 4, score: 68 },
    { week: 5, score: 75 },
    { week: 6, score: 85 },
  ];

  const symptomData = [
    { symptom: "Pain Level", thisWeek: 8, lastWeek: 6 },
    { symptom: "Energy", thisWeek: 8, lastWeek: 5 },
    { symptom: "Sleep Quality", thisWeek: 7, lastWeek: 5 },
    { symptom: "Mood", thisWeek: 8, lastWeek: 6 },
    { symptom: "Appetite", thisWeek: 7, lastWeek: 5 },
  ];

  const fallbackMilestones = [
    {
      date: "2025-09-15",
      title: "Completed 8th Session",
      description: "Successfully completed Panchakarma session with positive response",
      achieved: true,
    },
    {
      date: "2025-09-10",
      title: "Wellness Score Above 80%",
      description: "Achieved wellness score milestone of 85%",
      achieved: true,
    },
    {
      date: "2025-09-22",
      title: "Complete Week 7",
      description: "Complete 7th week of Panchakarma treatment",
      achieved: false,
    },
    {
      date: "2025-10-15",
      title: "Program Completion",
      description: "Complete full 8-week Panchakarma program",
      achieved: false,
    },
  ];

  // Loading state
  if (progressData.loading) {
    return (
      <div className="max-w-6xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">Treatment Progress</h2>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
            <p className="text-[#434329] text-lg">Loading your progress data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <h2 className="text-2xl font-bold text-gray-800 mb-8">
        Treatment Progress
      </h2>

      {/* Error Message */}
      {progressData.error && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-700">{progressData.error}</p>
        </div>
      )}

      {/* Progress Overview Cards - Using Real Data */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            Current Wellness Score
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#228B22" }}>
            {progressData.stats.wellness_score}%
          </p>
          <p className="text-sm text-gray-500 mt-1">
            +{Math.max(0, Math.round(progressData.stats.improvement))}% from start
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            Sessions Completed
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#8B4513" }}>
            {progressData.stats.sessions_completed}/{progressData.stats.total_sessions}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {Math.round(progressData.stats.completion_percentage)}% complete
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            Treatment Week
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#D2691E" }}>
            {progressData.stats.current_week}/{progressData.stats.total_weeks}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {Math.max(0, progressData.stats.total_weeks - progressData.stats.current_week)} weeks remaining
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            Overall Improvement
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#228B22" }}>
            {Math.round(progressData.stats.improvement || 0)}%
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {progressData.stats.improvement > 50 ? 'Excellent' : progressData.stats.improvement > 20 ? 'Good' : 'Early'} progress
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Wellness Progress Chart - Using Real Data */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Wellness Score Progression
          </h3>
          {progressData.wellness_progression.length > 0 ? (
            <div className="h-64 flex items-end justify-between space-x-4">
              {progressData.wellness_progression.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full rounded-t-lg transition-all duration-500 relative"
                    style={{
                      backgroundColor: "#228B22",
                      height: `${(data.score / 100) * 200}px`,
                      minHeight: "20px",
                    }}
                  >
                    <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-sm font-semibold text-gray-700">
                      {data.score}%
                    </span>
                  </div>
                  <span className="text-sm text-gray-600 mt-2">
                    Week {data.week}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center">
              <p className="text-gray-500">Book appointments to track your wellness progression</p>
            </div>
          )}
        </div>

        {/* Symptom Improvement */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Symptom Improvement
          </h3>
          <div className="space-y-4">
            {symptomData.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    {item.symptom}
                  </span>
                  <div className="flex space-x-4">
                    <span className="text-sm text-gray-600">
                      Last: {item.lastWeek}/10
                    </span>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: "#228B22" }}
                    >
                      Now: {item.thisWeek}/10
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-gray-400 transition-all duration-500"
                      style={{ width: `${(item.lastWeek / 10) * 100}%` }}
                    ></div>
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: "#228B22",
                        width: `${(item.thisWeek / 10) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Milestones - Using Real Data */}
      <div className="mt-8 bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-xl font-bold text-gray-800 mb-6">
          Treatment Milestones
        </h3>
        {progressData.milestones.length > 0 ? (
          <div className="space-y-4">
            {progressData.milestones.map((milestone, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    milestone.achieved ? "text-white" : "border-2"
                  }`}
                  style={
                    milestone.achieved
                      ? { backgroundColor: "#228B22" }
                      : { borderColor: "#D2691E", color: "#D2691E" }
                  }
                >
                  {milestone.achieved ? "✓" : index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4
                        className={`font-semibold ${
                          milestone.achieved ? "text-gray-800" : "text-gray-600"
                        }`}
                      >
                        {milestone.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {milestone.description}
                      </p>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(milestone.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-[#8B4513]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-[#8B4513] text-2xl">🎯</span>
            </div>
            <p className="text-gray-500 text-lg mb-2">No milestones yet</p>
            <p className="text-gray-400">Book and complete appointments to track your treatment milestones.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Progress;

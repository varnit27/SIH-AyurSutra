// PractitionerSessions.jsx - Combined Beautiful UI + Functional Session Management
import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const PractitionerSessions = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [completionModal, setCompletionModal] = useState({
    isOpen: false,
    sessionId: null,
    sessionData: null,
    notes: ''
  });

  // Stats data (calculated from real sessions)
  const [statsData, setStatsData] = useState({
    todaySessions: 0,
    completed: 0,
    ongoing: 0,
    upcomingToday: 0
  });

  useEffect(() => {
    fetchTodaysSessions();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchTodaysSessions, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchTodaysSessions = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE}/api/practitioner/today-sessions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.status === 'success') {
        setSessions(data.data);
        
        // Calculate stats from real data
        const today = data.data;
        setStatsData({
          todaySessions: today.length,
          completed: today.filter(s => s.status === 'completed').length,
          ongoing: today.filter(s => s.status === 'ongoing').length,
          upcomingToday: today.filter(s => ['scheduled', 'confirmed'].includes(s.status)).length
        });
      }
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const startSession = async (sessionId) => {
    setActionLoading(prev => ({ ...prev, [sessionId]: 'starting' }));
    
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE}/api/practitioner/session/${sessionId}/start`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.status === 'success') {
        // Success feedback
        alert('✅ Session started! Patient is now marked as in your cabin.');
        fetchTodaysSessions(); // Refresh
      } else {
        alert(`❌ ${data.message}`);
      }
    } catch (error) {
      alert('❌ Failed to start session. Please try again.');
    } finally {
      setActionLoading(prev => ({ ...prev, [sessionId]: null }));
    }
  };

  const openCompletionModal = (session) => {
    setCompletionModal({
      isOpen: true,
      sessionId: session.id,
      sessionData: session,
      notes: ''
    });
  };

  const completeSession = async () => {
    const { sessionId, notes } = completionModal;
    setActionLoading(prev => ({ ...prev, [sessionId]: 'completing' }));
    
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE}/api/practitioner/session/${sessionId}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notes })
      });

      const data = await response.json();
      if (data.status === 'success') {
        alert(`🎉 Session completed! Duration: ${data.data.duration_minutes} minutes`);
        setCompletionModal({ isOpen: false, sessionId: null, sessionData: null, notes: '' });
        fetchTodaysSessions(); // Refresh
      } else {
        alert(`❌ ${data.message}`);
      }
    } catch (error) {
      alert('❌ Failed to complete session. Please try again.');
    } finally {
      setActionLoading(prev => ({ ...prev, [sessionId]: null }));
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'scheduled': '#434329',
      'confirmed': '#228B22',
      'ongoing': '#FF8C00',
      'completed': '#8B4513',
      'cancelled': '#DC143C'
    };
    return colors[status] || '#434329';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'scheduled': '📅',
      'confirmed': '✅',
      'ongoing': '🔄',
      'completed': '✔️',
      'cancelled': '❌'
    };
    return icons[status] || '📅';
  };

  const getSessionProgress = (session) => {
    if (session.status === 'ongoing' && session.session_start_time) {
      const startTime = new Date(session.session_start_time);
      const now = new Date();
      const elapsed = Math.floor((now - startTime) / (1000 * 60));
      return `${elapsed} min elapsed`;
    }
    return null;
  };

  if (loading) {
    return (
      <div className="max-w-7xl">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="grid grid-cols-4 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Today's Session Management</h2>
          <p className="text-gray-600">
            Manage your patient sessions and track treatment progress
          </p>
        </div>
        <button
          onClick={fetchTodaysSessions}
          className="px-4 py-2 bg-[#434329] text-white rounded-lg hover:opacity-90 transition-colors"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Stats Dashboard - Beautiful UI from MySessions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 flex flex-col justify-center">
          <h3 className="text-lg font-semibold text-gray-600 mb-4">
            Today's Sessions
          </h3>
          <p className="text-5xl font-bold mb-3" style={{ color: "#8B4513" }}>
            {statsData.todaySessions}
          </p>
          <p className="text-lg text-gray-500 font-medium">Total scheduled</p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 flex flex-col justify-center">
          <h3 className="text-lg font-semibold text-gray-600 mb-4">
            Completed
          </h3>
          <p className="text-5xl font-bold mb-3" style={{ color: "#434329" }}>
            {statsData.completed}
          </p>
          <p className="text-lg text-gray-500 font-medium">Sessions finished</p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 flex flex-col justify-center">
          <h3 className="text-lg font-semibold text-gray-600 mb-4">
            Ongoing Now
          </h3>
          <p className="text-5xl font-bold mb-3" style={{ color: "#FF8C00" }}>
            {statsData.ongoing}
          </p>
          <p className="text-lg text-gray-500 font-medium">In progress</p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 flex flex-col justify-center">
          <h3 className="text-lg font-semibold text-gray-600 mb-4">
            Upcoming
          </h3>
          <p className="text-5xl font-bold mb-3" style={{ color: "#D2691E" }}>
            {statsData.upcomingToday}
          </p>
          <p className="text-lg text-gray-500 font-medium">Waiting to start</p>
        </div>
      </div>

      {/* Session Management - Combined UI */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <div className="flex items-center space-x-4 mb-8">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: "#434329" }}></div>
          <h3 className="text-2xl font-bold text-gray-800">Patient Session Control</h3>
          <span className="text-sm text-gray-500">({new Date().toLocaleDateString()})</span>
        </div>

        <div className="space-y-6">
          {sessions.length > 0 ? (
            sessions.map((session) => (
              <div
                key={session.id}
                className="p-8 rounded-2xl border-2 border-gray-100 hover:shadow-md transition-all duration-300"
                style={{ 
                  backgroundColor: session.status === 'ongoing' ? "#FFF8E1" : "#F5F1E8"
                }}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-3">
                      <div className="text-2xl">
                        {getStatusIcon(session.status)}
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-gray-800 mb-1">
                          {session.patient_name}
                        </h4>
                        <p className="text-gray-700 font-medium">
                          {session.treatment} • Session {session.session_number}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <span>🕐 {session.time_range}</span>
                      <span>📞 {session.patient_phone}</span>
                      <span>⏱️ Expected: {session.expected_duration} min</span>
                      {session.actual_duration && (
                        <span className="text-green-600 font-medium">
                          ✓ Actual: {session.actual_duration} min
                        </span>
                      )}
                    </div>

                    {/* Session Progress for Ongoing */}
                    {session.status === 'ongoing' && (
                      <div className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
                          <span className="text-orange-800 font-bold">Session in Progress</span>
                          {getSessionProgress(session) && (
                            <span className="text-orange-700">• {getSessionProgress(session)}</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    <span
                      className="inline-block px-6 py-3 rounded-full text-sm font-bold text-white mb-4 shadow-lg"
                      style={{ backgroundColor: getStatusColor(session.status) }}
                    >
                      {session.status_display || session.status.toUpperCase()}
                    </span>
                    
                    <div className="flex items-center space-x-3">
                      {/* Start Session Button */}
                      {session.available_actions?.includes('start') && (
                        <button
                          onClick={() => startSession(session.id)}
                          disabled={actionLoading[session.id] === 'starting'}
                          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium transition-all shadow-md"
                        >
                          {actionLoading[session.id] === 'starting' ? (
                            <span className="flex items-center space-x-2">
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>Starting...</span>
                            </span>
                          ) : (
                            '🟢 Patient in Cabin'
                          )}
                        </button>
                      )}

                      {/* Complete Session Button */}
                      {session.available_actions?.includes('complete') && (
                        <button
                          onClick={() => openCompletionModal(session)}
                          disabled={actionLoading[session.id] === 'completing'}
                          className="px-6 py-3 bg-[#8B4513] text-white rounded-lg hover:opacity-90 disabled:opacity-50 font-medium transition-all shadow-md"
                        >
                          {actionLoading[session.id] === 'completing' ? (
                            <span className="flex items-center space-x-2">
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>Completing...</span>
                            </span>
                          ) : (
                            '✅ Complete Session'
                          )}
                        </button>
                      )}

                      {/* Completed Status */}
                      {session.status === 'completed' && (
                        <div className="text-right">
                          <div className="text-green-600 font-bold">✓ Session Completed</div>
                          {session.actual_duration && (
                            <div className="text-gray-600 text-sm mt-1">
                              Duration: {session.actual_duration} minutes
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Session Progress Bar */}
                {(session.status === 'ongoing' || session.status === 'completed') && (
                  <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
                    <div
                      className="h-3 rounded-full transition-all duration-500 shadow-sm relative"
                      style={{
                        backgroundColor: session.status === 'completed' ? "#434329" : "#FF8C00",
                        width: session.status === 'completed' ? '100%' : '60%',
                      }}
                    >
                      <span className="absolute right-2 top-0 h-full flex items-center text-xs font-bold text-white">
                        {session.status === 'completed' ? '100%' : 'In Progress'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-gray-400 text-3xl">📅</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No sessions scheduled for today</h3>
              <p className="text-gray-500">Your patient sessions will appear here when scheduled</p>
            </div>
          )}
        </div>
      </div>

      {/* Session Completion Modal */}
      {completionModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-800">Complete Session</h3>
              <p className="text-gray-600 mt-1">
                {completionModal.sessionData?.patient_name} • {completionModal.sessionData?.treatment}
              </p>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Session Notes (Optional)
                </label>
                <textarea
                  value={completionModal.notes}
                  onChange={(e) => setCompletionModal(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#434329] focus:border-transparent"
                  rows="4"
                  placeholder="Add any notes about this session (patient response, observations, recommendations)..."
                />
              </div>
              
              <div className="flex space-x-4">
                <button
                  onClick={() => setCompletionModal({ isOpen: false, sessionId: null, sessionData: null, notes: '' })}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={completeSession}
                  disabled={actionLoading[completionModal.sessionId] === 'completing'}
                  className="flex-1 px-4 py-3 bg-[#8B4513] text-white rounded-lg hover:opacity-90 font-medium disabled:opacity-50"
                >
                  {actionLoading[completionModal.sessionId] === 'completing' ? 'Completing...' : 'Complete Session'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PractitionerSessions;

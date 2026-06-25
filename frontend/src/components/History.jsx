import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const History = ({ user }) => {
  const [activeTab, setActiveTab] = useState("appointments");
  
  // API Data State
  const [historyData, setHistoryData] = useState({
    courses: [],
    appointments: [],
    treatments: [],
    loading: true,
    error: ""
  });

  // Course Detail Modal State
  const [courseDetailModal, setCourseDetailModal] = useState({
    isOpen: false,
    courseId: null,
    courseData: null,
    sessions: [],
    loading: false
  });

  // Load history data when component mounts
  useEffect(() => {
    if (user) {
      loadHistoryData();
    }
  }, [user]);

  const loadHistoryData = async () => {
    setHistoryData(prev => ({ ...prev, loading: true, error: "" }));
    
    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error('Please login again');
      }
      
      // Load appointments (individual sessions and courses)
      const appointmentsResponse = await fetch(`${API_BASE}/api/patient/appointments`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const appointmentsData = await appointmentsResponse.json();
      console.log('🔍 Appointments API Response:', appointmentsData);
      
      let appointments = [];
      let courses = [];
      
      if (appointmentsData.status === 'success' && appointmentsData.data) {
        // Group appointments by course_id or individual sessions
        const grouped = appointmentsData.data.reduce((acc, apt) => {
          if (apt.course_id) {
            // This is part of a course
            if (!acc.courses[apt.course_id]) {
              acc.courses[apt.course_id] = {
                course_id: apt.course_id,
                treatment: apt.treatment || apt.treatment_type,
                practitioner_name: apt.doctor || apt.practitioner_name,
                sessions: [],
                total_sessions: 0,
                completed_sessions: 0,
                status: 'active'
              };
            }
            acc.courses[apt.course_id].sessions.push(apt);
            acc.courses[apt.course_id].total_sessions++;
            if (apt.status === 'completed') {
              acc.courses[apt.course_id].completed_sessions++;
            }
          } else {
            // Individual appointment
            acc.individual.push(apt);
          }
          return acc;
        }, { courses: {}, individual: [] });

        // Format individual appointments
        appointments = grouped.individual.map(apt => ({
          id: apt.id,
          date: formatAppointmentDate(apt.date || apt.appointment_date),
          time: formatAppointmentTime(apt.time || apt.appointment_time, apt.duration_minutes),
          treatment: apt.treatment || apt.treatment_type || "Therapy Session",
          doctor: apt.doctor || apt.practitioner_name || "Dr. Unknown",
          status: formatStatus(apt.status),
          notes: apt.notes || `${apt.treatment || 'Therapy'} session`,
          session_number: apt.session_number || 1,
          raw_date: apt.date || apt.appointment_date
        }));

        // Format therapy courses
        courses = Object.values(grouped.courses).map(course => {
          const firstSession = course.sessions.sort((a, b) => 
            new Date(a.date || a.appointment_date) - new Date(b.date || b.appointment_date)
          )[0];
          
          const lastSession = course.sessions.sort((a, b) => 
            new Date(b.date || b.appointment_date) - new Date(a.date || a.appointment_date)
          )[0];

          const progress = course.total_sessions > 0 
            ? Math.round((course.completed_sessions / course.total_sessions) * 100)
            : 0;

          return {
            id: course.course_id,
            treatment: course.treatment,
            practitioner_name: course.practitioner_name,
            total_sessions: course.total_sessions,
            completed_sessions: course.completed_sessions,
            progress: progress,
            status: progress === 100 ? 'Completed' : course.completed_sessions > 0 ? 'In Progress' : 'Scheduled',
            start_date: formatAppointmentDate(firstSession?.date || firstSession?.appointment_date),
            end_date: formatAppointmentDate(lastSession?.date || lastSession?.appointment_date),
            next_session: getNextSession(course.sessions),
            sessions: course.sessions
          };
        });
      }
      
      console.log('📊 Processed data:', { appointments, courses });
      
      setHistoryData({
        courses: courses,
        appointments: appointments,
        treatments: [], // Can add treatment stats later
        loading: false,
        error: ""
      });
      
    } catch (err) {
      console.error('❌ Load error:', err);
      setHistoryData({
        courses: [],
        appointments: [],
        treatments: [],
        loading: false,
        error: err.message || "Failed to load history data"
      });
    }
  };

  // Helper functions
  const formatAppointmentDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const formatAppointmentTime = (timeStr, duration = 60) => {
    if (!timeStr) return `Duration: ${duration} minutes`;
    
    // Handle different time formats
    if (timeStr.includes(':') && timeStr.includes('-')) {
      return timeStr; // Already formatted range
    }
    
    try {
      // Try to format as time range
      const time = timeStr.includes(':') ? timeStr : `${timeStr}:00`;
      return `${time} (${duration} min)`;
    } catch {
      return `Duration: ${duration} minutes`;
    }
  };

  const formatStatus = (status) => {
    const statusMap = {
      'scheduled': 'Scheduled',
      'confirmed': 'Confirmed',
      'completed': 'Completed',
      'cancelled': 'Cancelled',
      'ongoing': 'Ongoing'
    };
    return statusMap[status] || status || 'Scheduled';
  };

  const getNextSession = (sessions) => {
    const today = new Date();
    const upcoming = sessions
      .filter(s => {
        const sessionDate = new Date(s.date || s.appointment_date);
        return sessionDate >= today && s.status === 'scheduled';
      })
      .sort((a, b) => new Date(a.date || a.appointment_date) - new Date(b.date || b.appointment_date));
    
    return upcoming.length > 0 ? upcoming[0] : null;
  };

  const getStatusColor = (status) => {
    const colors = {
      'Scheduled': '#434329',
      'Confirmed': '#228B22',
      'Completed': '#8B4513',
      'Cancelled': '#DC143C',
      'Ongoing': '#FF8C00',
      'In Progress': '#4682B4'
    };
    return colors[status] || '#434329';
  };

  const viewCourseDetails = async (courseId) => {
    setCourseDetailModal({
      isOpen: true,
      courseId: courseId,
      courseData: null,
      sessions: [],
      loading: true
    });

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE}/api/therapy-course/${courseId}/sessions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.status === 'success') {
        setCourseDetailModal(prev => ({
          ...prev,
          courseData: data.data.course,
          sessions: data.data.sessions,
          loading: false
        }));
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      console.error('Course details error:', err);
      setCourseDetailModal(prev => ({
        ...prev,
        loading: false,
        error: err.message
      }));
    }
  };

  // Safe display data
  const displayAppointments = historyData.appointments || [];
  const displayCourses = historyData.courses || [];

  // Calculate stats
  const totalSessions = displayAppointments.length + displayCourses.reduce((sum, course) => sum + course.total_sessions, 0);
  const completedSessions = displayAppointments.filter(apt => apt.status === 'Completed').length + 
                           displayCourses.reduce((sum, course) => sum + course.completed_sessions, 0);
  const thisMonthSessions = displayAppointments.filter(apt => {
    if (!apt.raw_date) return false;
    const aptDate = new Date(apt.raw_date);
    const now = new Date();
    return aptDate.getMonth() === now.getMonth() && aptDate.getFullYear() === now.getFullYear();
  }).length;

  // Loading state
  if (historyData.loading) {
    return (
      <div className="max-w-6xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">Medical History</h2>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
            <p className="text-[#434329] text-lg">Loading your history...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Medical History</h2>
        <button
          onClick={loadHistoryData}
          className="px-4 py-2 bg-[#434329] text-white rounded-lg hover:opacity-90 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {historyData.error && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-700">{historyData.error}</p>
          <button
            onClick={loadHistoryData}
            className="mt-2 px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total Sessions</h3>
          <p className="text-3xl font-bold" style={{ color: "#8B4513" }}>
            {totalSessions}
          </p>
          <p className="text-sm text-gray-500">All appointments</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Completed</h3>
          <p className="text-3xl font-bold" style={{ color: "#228B22" }}>
            {completedSessions}
          </p>
          <p className="text-sm text-gray-500">Finished sessions</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Therapy Courses</h3>
          <p className="text-3xl font-bold" style={{ color: "#434329" }}>
            {displayCourses.length}
          </p>
          <p className="text-sm text-gray-500">Multi-session treatments</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">This Month</h3>
          <p className="text-3xl font-bold" style={{ color: "#D2691E" }}>
            {thisMonthSessions}
          </p>
          <p className="text-sm text-gray-500">Recent sessions</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6">
        <button
          onClick={() => setActiveTab("appointments")}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            activeTab === "appointments"
              ? "text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
          style={
            activeTab === "appointments" ? { backgroundColor: "#8B4513" } : {}
          }
        >
          📅 Individual Sessions ({displayAppointments.length})
        </button>
        <button
          onClick={() => setActiveTab("courses")}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            activeTab === "courses"
              ? "text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
          style={
            activeTab === "courses" ? { backgroundColor: "#8B4513" } : {}
          }
        >
          🎯 Therapy Courses ({displayCourses.length})
        </button>
      </div>

      {/* Individual Appointments Tab */}
      {activeTab === "appointments" && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {displayAppointments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead style={{ backgroundColor: "#F5F1E8" }}>
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Date & Time
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Treatment
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Doctor
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {displayAppointments.map((appointment) => (
                    <tr key={appointment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-gray-800">
                            {appointment.date}
                          </p>
                          <p className="text-sm text-gray-600">
                            {appointment.time}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">
                        {appointment.treatment}
                        {appointment.session_number > 1 && (
                          <div className="text-xs text-gray-500">Session {appointment.session_number}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-800">
                        {appointment.doctor}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="inline-block px-3 py-1 rounded-full text-sm font-semibold text-white"
                          style={{
                            backgroundColor: getStatusColor(appointment.status),
                          }}
                        >
                          {appointment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {appointment.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-[#8B4513]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-[#8B4513] text-2xl">📋</span>
              </div>
              <p className="text-gray-500 text-lg mb-2">No individual appointments yet</p>
              <p className="text-gray-400">Your individual session history will appear here.</p>
            </div>
          )}
        </div>
      )}

      {/* Therapy Courses Tab */}
      {activeTab === "courses" && (
        <div className="space-y-6">
          {displayCourses.length > 0 ? (
            displayCourses.map((course) => (
              <div key={course.id} className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">
                      {course.treatment}
                    </h3>
                    <p className="text-gray-600 mb-2">
                      Dr. {course.practitioner_name}
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{course.start_date} → {course.end_date}</span>
                      <span>•</span>
                      <span>{course.completed_sessions}/{course.total_sessions} sessions</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className="inline-block px-3 py-1 rounded-full text-sm font-semibold text-white mb-2"
                      style={{ backgroundColor: getStatusColor(course.status) }}
                    >
                      {course.status}
                    </span>
                    <div className="text-2xl font-bold" style={{ color: "#8B4513" }}>
                      {course.progress}%
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="h-3 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: "#8B4513",
                        width: `${course.progress}%`
                      }}
                    ></div>
                  </div>
                </div>

                {/* Next Session Info */}
                {course.next_session && (
                  <div className="bg-blue-50 rounded-lg p-4 mb-4">
                    <p className="text-blue-800 font-medium">
                      Next Session: {formatAppointmentDate(course.next_session.date || course.next_session.appointment_date)} 
                      at {course.next_session.time || 'TBD'}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => viewCourseDetails(course.id)}
                    className="px-4 py-2 bg-[#434329] text-white rounded-lg hover:opacity-90 transition-colors"
                  >
                    View All Sessions
                  </button>
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                    Download Progress Report
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-[#8B4513]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-[#8B4513] text-2xl">🎯</span>
              </div>
              <p className="text-gray-500 text-lg mb-2">No therapy courses yet</p>
              <p className="text-gray-400">Your multi-session treatment courses will appear here.</p>
            </div>
          )}
        </div>
      )}

      {/* Course Detail Modal */}
      {courseDetailModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-800">Course Details</h3>
                <button
                  onClick={() => setCourseDetailModal({ isOpen: false, courseId: null, courseData: null, sessions: [], loading: false })}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {courseDetailModal.loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
                  <p>Loading course details...</p>
                </div>
              ) : courseDetailModal.courseData ? (
                <div>
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold mb-2">{courseDetailModal.courseData.therapy_name}</h4>
                    <p className="text-gray-600">Progress: {courseDetailModal.courseData.progress_percentage}% complete</p>
                  </div>
                  
                  <div className="space-y-4">
                    {courseDetailModal.sessions.map((session, index) => (
                      <div key={session.id} className="flex items-center p-4 border rounded-lg">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold mr-4"
                             style={{ backgroundColor: getStatusColor(session.display_status) }}>
                          {session.session_number}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{session.formatted_date}</p>
                          <p className="text-sm text-gray-600">{session.time_range}</p>
                        </div>
                        <span className="text-sm font-medium" style={{ color: getStatusColor(session.display_status) }}>
                          {session.display_status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500">Unable to load course details.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;

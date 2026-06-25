import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const Dashboard = ({ user }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  
  // API Data State
  const [dashboardData, setDashboardData] = useState({
    stats: {
      sessionsComplete: 0,
      totalSessions: 0,
      currentTherapy: 'None',
      currentWeek: 'Week 1/1',
      nextSession: 'No upcoming sessions',
      wellnessScore: 0
    },
    appointments: [],
    loading: true,
    error: "",
    hasData: false
  });

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    setDashboardData(prev => ({ ...prev, loading: true, error: "" }));
    
    try {
      const token = localStorage.getItem('access_token');
      
      // Fetch both appointments and therapy courses
      const [appointmentsRes, coursesRes] = await Promise.all([
        fetch(`${API_BASE}/api/patient/appointments`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }),
        fetch(`${API_BASE}/api/patient/therapy-courses`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      ]);
      
      const [appointmentsData, coursesData] = await Promise.all([
        appointmentsRes.json(),
        coursesRes.json()
      ]);
      
      if (appointmentsData.status === 'success') {
        const appointments = appointmentsData.data || [];
        const courses = coursesData.status === 'success' ? coursesData.data || [] : [];
        
        // Calculate real stats from appointments
        const completedSessions = appointments.filter(apt => apt.status === 'completed').length;
        const totalSessions = appointments.length;
        
        // Get current therapy from courses or latest appointment
        let currentTherapy = 'None';
        let currentWeek = 'Week 1/1';
        
        if (courses.length > 0) {
          const activeCourse = courses.find(c => c.course_status === 'active') || courses[0];
          currentTherapy = activeCourse.therapy_name;
          const weeksElapsed = Math.ceil(activeCourse.completed_sessions / 2); // Assuming 2 sessions per week
          const totalWeeks = Math.ceil(activeCourse.total_sessions / 2);
          currentWeek = `Week ${Math.max(1, weeksElapsed)}/${totalWeeks}`;
        } else if (appointments.length > 0) {
          currentTherapy = appointments[appointments.length - 1].treatment || 'Therapy';
        }
        
        // Get next session
        const upcomingAppointments = appointments
          .filter(apt => new Date(apt.date) >= new Date() && apt.status === 'scheduled')
          .sort((a, b) => new Date(a.date) - new Date(b.date));
        
        const nextSession = upcomingAppointments.length > 0
          ? formatNextSession(upcomingAppointments[0].date)
          : 'No upcoming sessions';
        
        // Calculate wellness score
        const wellnessScore = totalSessions > 0 
          ? Math.round((completedSessions / totalSessions) * 100)
          : 0;

        setDashboardData({
          stats: {
            sessionsComplete: completedSessions,
            totalSessions: totalSessions,
            currentTherapy: currentTherapy,
            currentWeek: currentWeek,
            nextSession: nextSession,
            wellnessScore: wellnessScore
          },
          appointments: upcomingAppointments.slice(0, 3),
          loading: false,
          error: "",
          hasData: appointments.length > 0 || courses.length > 0
        });
      } else {
        throw new Error('Failed to load appointments');
      }
    } catch (err) {
      console.error('Dashboard data error:', err);
      
      // Show empty state with frontend team's fallback values for UI
      setDashboardData({
        stats: {
          sessionsComplete: 0,
          totalSessions: 0,
          currentTherapy: 'None',
          currentWeek: 'Week 1/1',
          nextSession: 'No upcoming sessions',
          wellnessScore: 0
        },
        appointments: [],
        loading: false,
        error: 'Unable to load appointments. Please check your connection.',
        hasData: false
      });
    }
  };

  const formatNextSession = (scheduledAt) => {
    const sessionDate = new Date(scheduledAt);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    if (sessionDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (sessionDate.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      const diffDays = Math.ceil((sessionDate - today) / (1000 * 60 * 60 * 24));
      if (diffDays <= 7) {
        return `In ${diffDays} days`;
      } else {
        return sessionDate.toLocaleDateString();
      }
    }
  };

  // Generate calendar days (from frontend team)
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    const days = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    return days;
  };

  // Get appointment dates from real data or fallback
  const getAppointmentDates = () => {
    if (dashboardData.hasData && dashboardData.appointments.length > 0) {
      const currentMonth = currentDate.getMonth();
      const currentYear = currentDate.getFullYear();
      
      return dashboardData.appointments
        .filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate.getMonth() === currentMonth && aptDate.getFullYear() === currentYear;
        })
        .map(apt => new Date(apt.date).getDate());
    } else {
      // Fallback from frontend team for demo purposes
      return [20, 22, 25];
    }
  };

  const appointmentDates = getAppointmentDates();
  const today = new Date().getDate();
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const isToday = (day) =>
    day === today &&
    currentDate.getMonth() === currentMonth &&
    currentDate.getFullYear() === currentYear;

  const hasAppointment = (day) => appointmentDates.includes(day);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const navigateMonth = (direction) => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1)
    );
  };

  const getUserInitials = () => {
    const name = user?.username || 'P U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getUserAge = () => {
    if (user?.dob) {
      const birthDate = new Date(user.dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    }
    return 'N/A';
  };

  if (dashboardData.loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
          <p className="text-[#434329] text-lg">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Error Message */}
      {dashboardData.error && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-700">{dashboardData.error}</p>
        </div>
      )}

      {/* Stats Cards - FRONTEND TEAM'S 3-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            Sessions Complete
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#8B4513" }}>
            {dashboardData.hasData 
              ? `${dashboardData.stats.sessionsComplete}/${dashboardData.stats.totalSessions}`
              : "8/12" // Fallback from frontend team
            }
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            {dashboardData.hasData ? dashboardData.stats.currentTherapy : "Vamana"}
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#8B4513" }}>
            {dashboardData.hasData ? dashboardData.stats.currentWeek : "Week 6/8"}
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            Next Session
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#8B4513" }}>
            {dashboardData.stats.nextSession}
          </p>
        </div>
      </div>

      {/* Calendar - FRONTEND TEAM'S FULL WIDTH LAYOUT */}
      <div className="bg-white rounded-xl p-8 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
          <h3 className="text-xl font-bold text-gray-800">
            Upcoming Sessions Calendar
          </h3>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigateMonth(-1)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              ←
            </button>
            <h4 className="text-lg font-semibold text-gray-700">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h4>
            <button
              onClick={() => navigateMonth(1)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {/* Day Headers */}
          {dayNames.map((day) => (
            <div
              key={day}
              className="p-2 text-center text-sm font-medium text-gray-600"
            >
              {day}
            </div>
          ))}
          
          {/* Calendar Days */}
          {generateCalendarDays().map((day, index) => (
            <div
              key={index}
              className={`p-3 text-center text-sm rounded-lg cursor-pointer transition-all duration-200 ${
                day === null
                  ? ""
                  : isToday(day)
                  ? "ring-2 ring-blue-500 bg-blue-50 font-bold text-white"
                  : hasAppointment(day)
                  ? "text-white font-semibold"
                  : "hover:bg-gray-100"
              }`}
              style={hasAppointment(day) ? { backgroundColor: "#434329" } : {}}
              onClick={() => day && setSelectedDate(day)}
            >
              {day || ""}
              {hasAppointment(day) && (
                <div className="w-1 h-1 bg-white rounded-full mx-auto mt-1"></div>
              )}
            </div>
          ))}
        </div>
        
        {/* Legend */}
        <div className="flex flex-wrap justify-center space-x-6 mt-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-gray-600">Today</span>
          </div>
          <div className="flex items-center space-x-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: "#434329" }}
            ></div>
            <span className="text-gray-600">Appointments</span>
          </div>
        </div>
      </div>

      {/* Patient Profile Section - ADDED FROM YOUR VERSION */}
      {user && (
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold"
              style={{ backgroundColor: "#8B4513" }}
            >
              {getUserInitials()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">{user?.username || 'Patient'}</h3>
              <p className="text-gray-600">
                Age: {getUserAge()} • {user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : 'N/A'}
              </p>
              <p className="text-sm text-gray-500">Patient ID: #{user?.id || 'N/A'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600">Current Therapy:</p>
              <p className="font-semibold text-gray-800">{dashboardData.stats.currentTherapy}</p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600">Progress:</p>
              <p className="font-semibold text-gray-800">
                {dashboardData.stats.totalSessions > 0 
                  ? `${Math.round((dashboardData.stats.sessionsComplete / dashboardData.stats.totalSessions) * 100)}% Complete`
                  : 'Not Started'
                }
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600">Wellness Score:</p>
              <p className="font-semibold text-gray-800">{dashboardData.stats.wellnessScore}%</p>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming Appointments - ENHANCED */}
      {dashboardData.hasData && dashboardData.appointments.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Next Appointments</h3>
          <div className="space-y-4">
            {dashboardData.appointments.map((appointment, index) => (
              <div
                key={appointment.id || index}
                className="flex justify-between items-center p-4 rounded-lg"
                style={{ backgroundColor: "#F5F1E8" }}
              >
                <div>
                  <h4 className="font-semibold text-gray-800">{appointment.treatment || 'Therapy Session'}</h4>
                  <p className="text-gray-600">{appointment.doctor || 'Dr. Practitioner'}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(appointment.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })} • Duration: 60min
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800">
                    {appointment.time || '10:00 AM'}
                  </p>
                  <span
                    className="inline-block px-3 py-1 rounded-full text-sm text-white"
                    style={{ backgroundColor: "#434329" }}
                  >
                    {appointment.status || 'Scheduled'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

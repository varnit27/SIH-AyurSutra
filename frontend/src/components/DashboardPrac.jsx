import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

// UpcomingSessions Component - UNCHANGED
const UpcomingSessions = ({ upcoming_days = [], remainingAppointments = 0 }) => {
  const dates = upcoming_days.length > 0 ? upcoming_days.slice(0, 4).map((day, idx) => ({
    day: parseInt(day),
    month: "Sep",
    appointments: idx === 0 ? remainingAppointments : 0,
    selected: idx === 0
  })) : [
    { day: 21, month: "Sep", appointments: remainingAppointments, selected: true },
    { day: 22, month: "Sep", appointments: 0, selected: false },
    { day: 23, month: "Sep", appointments: 0, selected: false },
    { day: 24, month: "Sep", appointments: 0, selected: false }
  ];

  return (
    <div className="bg-white rounded-lg shadow flex flex-col justify-center items-center h-48 min-h-[180px] p-0 w-full">
      <div className="w-full flex flex-col items-center">
        <div className="text-2xl font-bold text-[#23283A] mb-6 text-center">
          Upcoming Sessions
        </div>
        <div className="flex gap-6 items-center mb-2 justify-center w-full">
          {dates.map((d, idx) => (
            <div key={idx} className="flex flex-col items-center min-w-[56px]">
              <div
                className={`rounded font-bold h-9 w-9 flex items-center justify-center text-xl
                  ${d.selected ? "bg-[#B77033] text-white" : "bg-transparent text-[#23283A]"}`}
              >
                {d.day}
              </div>
              <div
                className={`text-lg mt-2 font-semibold ${
                  d.selected ? "text-[#B77033]" : "text-[#23283A]"
                }`}
              >
                {d.month}
              </div>
            </div>
          ))}
        </div>
        <div className="text-sm text-[#23283A] font-semibold pt-0 text-center w-full">
          {dates.find((d) => d.selected)?.appointments || 0} appointments left today
        </div>
      </div>
    </div>
  );
};

// REAL DATA Appointment Calendar - NO FAKE DATA
const AppointmentCalendar = ({ todaysAppointments = [] }) => {
  // Generate time slots from 9 AM to 5 PM
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      const time = `${hour.toString().padStart(2, '0')}:00`;
      
      // Check if this time slot has an appointment
      const appointment = todaysAppointments.find(apt => 
        apt.time && apt.time.startsWith(time)
      );
      
      slots.push({
        time,
        available: !appointment,
        patient: appointment ? appointment.patient_name : null,
        appointmentId: appointment ? appointment.id : null,
        status: appointment ? appointment.status : null
      });
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  if (timeSlots.length === 0) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-xl font-bold text-gray-800 mb-6">
          Today's Schedule & Availability
        </h3>
        <div className="text-center py-12">
          <p className="text-gray-500">No schedule data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h3 className="text-xl font-bold text-gray-800 mb-6">
        Today's Schedule & Availability
      </h3>
      
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {timeSlots.map((slot, index) => (
          <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50">
            <div className="flex items-center space-x-3">
              <div className="text-lg font-semibold text-gray-800">
                {slot.time}
              </div>
              <div className={`w-3 h-3 rounded-full ${slot.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
            </div>
            
            <div className="flex items-center space-x-3">
              {slot.available ? (
                <span className="text-green-600 font-medium">Available</span>
              ) : (
                <span className="text-gray-800 font-medium">{slot.patient}</span>
              )}
              
              {slot.available ? (
                <button className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-full hover:bg-green-200">
                  Book Slot
                </button>
              ) : (
                <span className={`px-3 py-1 text-sm rounded-full ${
                  slot.status === 'completed' ? 'bg-green-100 text-green-700' :
                  slot.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {slot.status || 'Booked'}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-sm text-gray-600">Available ({timeSlots.filter(s => s.available).length})</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-sm text-gray-600">Booked ({timeSlots.filter(s => !s.available).length})</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const PractitionerDashboard = ({ user }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    
    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error('Please login to access dashboard');
      }

      console.log('🔄 Fetching practitioner dashboard...');
      const response = await fetch(`${API_BASE}/api/practitioner/dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      console.log('📊 Dashboard response:', data);
      
      if (data.status === 'success') {
        setDashboardData(data.data);
      } else {
        throw new Error(data.message || 'Failed to load dashboard data');
      }
    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message || 'Failed to load dashboard data');
      setDashboardData(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F1E8] p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
              <p className="text-lg text-gray-600">Loading your dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="min-h-screen bg-[#F5F1E8] p-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h3 className="text-red-800 font-semibold mb-2">Unable to load dashboard</h3>
            <p className="text-red-700 mb-4">{error}</p>
            <button 
              onClick={fetchDashboardData}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { practitioner, stats, weekly_data, schedule, treatment_stats, upcoming_days } = dashboardData;

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
      case "upcoming":
        return "bg-blue-100 text-blue-700";
      case "completed":
      case "in progress":
        return "bg-green-100 text-green-700";
      case "pending":
      case "scheduled":
        return "bg-purple-100 text-purple-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const remainingAppointments = Math.max(0, stats.total_scheduled - stats.sessions_today);

  return (
    <div className="min-h-screen bg-[#F5F1E8] p-4">
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        {/* STATS CARDS - REAL DATA ONLY */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Sessions Today Card */}
          <div className="bg-white rounded-xl p-8 shadow flex flex-col justify-between h-48 min-w-[230px] w-full">
            <h3 className="text-2xl font-bold text-gray-700 mb-6">
              Sessions today
            </h3>
            <div className="flex items-center justify-between w-full">
              <div>
                <div className="text-3xl font-bold" style={{ color: "#8B4513" }}>
                  {stats.sessions_today}
                  <span className="text-xl text-gray-500">
                    / {stats.total_scheduled}
                  </span>
                </div>
                <div className="text-base text-gray-600">
                  {stats.total_scheduled} scheduled
                </div>
              </div>
              <div className="text-lg font-medium text-gray-600">
                {remainingAppointments} left
              </div>
            </div>
          </div>

          {/* Sessions Per Month Card */}
          <div className="bg-white rounded-xl p-8 shadow flex flex-col justify-between h-48 min-w-[230px] w-full">
            <h3 className="text-2xl font-bold text-gray-700 mb-6">
              Sessions this month
            </h3>
            <div className="flex items-center justify-between w-full">
              <div>
                <div className="text-3xl font-bold" style={{ color: "#8B4513" }}>
                  {stats.sessions_month}
                </div>
                <div className="text-base text-gray-600">
                  {new Date().toLocaleDateString('en-US', { month: 'long' })}
                </div>
              </div>
              <div className="text-lg font-medium text-gray-600">
                completed
              </div>
            </div>
          </div>

          {/* Upcoming Sessions */}
          <UpcomingSessions 
            upcoming_days={upcoming_days} 
            remainingAppointments={remainingAppointments}
          />
        </div>

        {/* TWO COLUMN LAYOUT - REAL DATA ONLY */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Today's Schedule */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800">
                Today's Patients ({schedule?.length || 0})
              </h3>
              <button className="px-5 py-3 bg-[#E0D6C3] text-[#8B4513] rounded-lg font-semibold text-base hover:bg-[#d8c79f] transition">
                + Add Session
              </button>
            </div>
            
            {schedule && schedule.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {schedule.map((item, idx) => (
                  <li key={idx} className="flex items-center py-4">
                    <div className="flex-1">
                      <span className="font-semibold text-gray-800">
                        {item.patient_name}
                      </span>
                      <span className="ml-3 text-gray-500 text-base">
                        {item.treatment}
                      </span>
                      {item.notes && (
                        <p className="text-xs text-gray-500 mt-1">{item.notes}</p>
                      )}
                    </div>
                    <div className="ml-6 text-gray-700 text-base">
                      {item.time}
                    </div>
                    <span
                      className={`ml-6 px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(item.status)}`}
                    >
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-gray-400 text-2xl">📅</span>
                </div>
                <p className="text-gray-500 text-lg mb-2">No patients scheduled for today</p>
                <p className="text-gray-400">Your appointments will appear here</p>
              </div>
            )}
          </div>

          {/* Right: Real Appointment Calendar - PASS REAL DATA */}
          <AppointmentCalendar todaysAppointments={schedule || []} />
        </div>

        {/* Weekly Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-bold text-gray-800 mb-6">
              Weekly Session Performance
            </h3>
            {weekly_data && weekly_data.length > 0 ? (
              <div className="h-64">
                <div className="flex items-end justify-between h-full space-x-4">
                  {weekly_data.map((data, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full rounded-t-lg transition-all duration-500"
                        style={{
                          backgroundColor: "#D2691E",
                          height: `${Math.max((data.sessions / Math.max(...weekly_data.map(d => d.sessions), 1)) * 200, 20)}px`,
                          minHeight: "20px",
                        }}
                      ></div>
                      <span className="text-sm text-gray-600 mt-2">{data.day}</span>
                      <span className="text-xs text-gray-500">{data.sessions}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                No weekly data available
              </div>
            )}
          </div>

          {/* Patient Satisfaction */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-bold text-gray-800 mb-6">
              Patient Satisfaction
            </h3>
            <div className="text-center py-8">
              <div className="text-5xl font-bold mb-4" style={{ color: "#8B4513" }}>
                {stats.patient_satisfaction}/5
              </div>
              <p className="text-gray-600 text-lg mb-4">Average Rating</p>
              <div className="flex justify-center mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`text-3xl ${
                      star <= Math.round(stats.patient_satisfaction) 
                        ? 'text-yellow-400' 
                        : 'text-gray-300'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Treatment Summary - REAL DATA ONLY */}
        {treatment_stats && treatment_stats.length > 0 && (
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-bold text-gray-800 mb-6">
              Treatment Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {treatment_stats.map((treatment, index) => (
                <div
                  key={index}
                  className="text-center p-4 rounded-lg"
                  style={{ backgroundColor: "#F5F1E8" }}
                >
                  <p className="text-xl font-bold" style={{ color: "#434329" }}>
                    {treatment.count}
                  </p>
                  <p className="text-sm text-gray-600 font-medium">{treatment.therapy}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {treatment.success_rate}% success rate
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PractitionerDashboard;

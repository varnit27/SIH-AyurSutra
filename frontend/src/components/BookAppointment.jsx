import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const BookAppointment = () => {
  const [formData, setFormData] = useState({
    type: "",
    therapistGender: "",
    date: "",
    time: "",
    doctor: "",
    bookingType: "course", // NEW: Default to full course booking
  });

  const [apiData, setApiData] = useState({
    therapies: [],
    practitioners: [],
    loading: false,
    error: ""
  });

  const [timeSlots, setTimeSlots] = useState([]);
  const [selectedTherapyInfo, setSelectedTherapyInfo] = useState(null); // NEW: Track selected therapy info

  // Helper functions for dynamic time slots
  const generateTimeSlots = (therapyDuration) => {
    const baseSlots = [
      "09:00 AM",
      "11:00 AM", 
      "01:00 PM",
      "03:00 PM",
      "05:00 PM"
    ];
    
    return baseSlots.map(startTime => {
      const endTime = calculateEndTime(startTime, therapyDuration);
      return {
        value: startTime,
        display: `${startTime} - ${endTime}`,
        duration: therapyDuration
      };
    });
  };

  const calculateEndTime = (startTime, durationMinutes) => {
    const timeString = startTime.replace(' ', '');
    const [time, period] = [timeString.slice(0, -2), timeString.slice(-2)];
    const [hours, minutes] = time.split(':').map(Number);
    
    let hour24 = hours;
    if (period === 'PM' && hours !== 12) hour24 += 12;
    if (period === 'AM' && hours === 12) hour24 = 0;
    
    const startDate = new Date();
    startDate.setHours(hour24, minutes, 0, 0);
    
    const endDate = new Date(startDate.getTime() + durationMinutes * 60000);
    
    return endDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  useEffect(() => {
    loadTherapies();
  }, []);

  useEffect(() => {
    if (formData.type && formData.therapistGender) {
      loadPractitioners();
    }
  }, [formData.type, formData.therapistGender]);

  // Generate time slots when therapy is selected
  useEffect(() => {
    if (formData.type && apiData.therapies.length > 0) {
      const selectedTherapy = apiData.therapies.find(t => t.name === formData.type);
      const duration = selectedTherapy?.duration || 120;
      
      // NEW: Set selected therapy info
      setSelectedTherapyInfo(selectedTherapy);
      
      const slots = generateTimeSlots(duration);
      setTimeSlots(slots);
      
      // Reset time selection when therapy changes
      setFormData(prev => ({ ...prev, time: "" }));
    }
  }, [formData.type, apiData.therapies]);

  const loadTherapies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`${API_BASE}/api/treatments`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.status === 'success') {
        setApiData(prev => ({ ...prev, therapies: data.data }));
      } else {
        console.error('Failed to load therapies:', data.message);
        setApiData(prev => ({ ...prev, error: 'Failed to load treatments' }));
      }
    } catch (err) {
      console.error('Failed to load therapies:', err);
      setApiData(prev => ({ ...prev, error: 'Failed to load treatments' }));
    }
  };

  const loadPractitioners = async () => {
    setApiData(prev => ({ ...prev, loading: true }));
    
    try {
      const token = localStorage.getItem('access_token');
      const gender = formData.therapistGender.toLowerCase();
      
      const response = await fetch(
        `${API_BASE}/api/doctors?gender=${gender}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      const data = await response.json();
      
      if (data.status === 'success') {
        setApiData(prev => ({ 
          ...prev, 
          practitioners: data.data,
          loading: false 
        }));
      } else {
        console.error('Failed to load practitioners:', data.message);
        setApiData(prev => ({ ...prev, loading: false, error: 'Failed to load doctors' }));
      }
    } catch (err) {
      console.error('Failed to load practitioners:', err);
      setApiData(prev => ({ ...prev, loading: false, error: 'Failed to load doctors' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiData(prev => ({ ...prev, loading: true, error: "" }));
    
    try {
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error('Please login to book an appointment');
      }
      
      // Find selected therapy and practitioner
      const selectedTherapy = apiData.therapies.find(t => t.name === formData.type);
      const selectedPractitioner = apiData.practitioners.find(p => p.name === formData.doctor);
      
      if (!selectedTherapy || !selectedPractitioner) {
        throw new Error('Please select valid therapy and practitioner');
      }

      // Extract start time from selected time slot
      const selectedTimeSlot = timeSlots.find(slot => slot.display === formData.time);
      const startTime = selectedTimeSlot ? selectedTimeSlot.value : formData.time;
      
      const timeMapping = {
        "09:00 AM": "09:00",
        "11:00 AM": "11:00", 
        "01:00 PM": "13:00",
        "03:00 PM": "15:00",
        "05:00 PM": "17:00"
      };

      const bookingData = {
        doctor_id: selectedPractitioner.id,
        therapy_id: selectedTherapy.id,
        date: formData.date,
        time: timeMapping[startTime] || timeMapping[formData.time],
        booking_type: formData.bookingType // NEW: Add booking type
      };

      console.log('Booking data:', bookingData); // Debug log

      const response = await fetch(`${API_BASE}/api/book`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookingData)
      });

      const result = await response.json();
      
      if (result.status === 'success') {
        // NEW: Enhanced success message with session details
        const sessionsInfo = result.data.sessions_scheduled ? 
          `\n• Sessions Scheduled: ${result.data.sessions_scheduled}/${result.data.total_sessions || selectedTherapy.sessions}` +
          `${result.data.first_session ? `\n• First Session: ${result.data.first_session.date} at ${result.data.first_session.time}` : ''}` +
          `${result.data.estimated_completion ? `\n• Estimated Completion: ${result.data.estimated_completion}` : ''}`
          : '';
        
        alert(`🎉 ${result.data.sessions_scheduled > 1 ? 'Complete therapy course' : 'Appointment'} booked successfully!\n\nDetails:\n• Appointment ID: ${result.data.appointment_id || result.data.course_id}\n• Doctor: ${result.data.doctor}\n• Treatment: ${result.data.therapy}\n• Date: ${result.data.date}\n• Time: ${result.data.time}${sessionsInfo}`);
        
        // Reset form
        setFormData({
          type: "",
          therapistGender: "",
          date: "",
          time: "",
          doctor: "",
          bookingType: "course",
        });
        setApiData(prev => ({ ...prev, practitioners: [] }));
        setTimeSlots([]);
        setSelectedTherapyInfo(null); // NEW: Reset therapy info
      } else {
        throw new Error(result.message || 'Failed to book appointment');
      }
    } catch (err) {
      console.error('Booking error:', err);
      setApiData(prev => ({ ...prev, error: err.message }));
    } finally {
      setApiData(prev => ({ ...prev, loading: false }));
    }
  };

  const getTreatmentTypes = () => {
    return apiData.therapies.length > 0 
      ? apiData.therapies.map(t => t.name)
      : ["Vamana", "Virechana", "Basti", "Nasya", "Raktamokshana"];
  };

  const getDoctorsList = () => {
    return apiData.practitioners.length > 0 
      ? apiData.practitioners.map(p => p.name)
      : [];
  };

  const isFormComplete = () => {
    return (
      formData.type &&
      formData.therapistGender &&
      formData.date &&
      formData.time
    );
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold text-gray-800 mb-8">
        Book New Appointment
      </h2>

      {apiData.error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{apiData.error}</p>
        </div>
      )}

      <div className="bg-white rounded-xl p-8 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Treatment Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Treatment Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) =>
                setFormData({ ...formData, type: e.target.value, doctor: "" })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent text-gray-800 font-medium"
              style={{ focusRingColor: "#434329" }}
              required
            >
              <option value="">Select Treatment Type</option>
              {getTreatmentTypes().map((treatment) => (
                <option key={treatment} value={treatment}>
                  {treatment}
                </option>
              ))}
            </select>
            {/* NEW: Show therapy info when selected */}
            {selectedTherapyInfo && (
              <div className="mt-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-sm text-blue-800">
                  <strong>{selectedTherapyInfo.name}</strong>
                  <br />
                  • Sessions Required: <strong>{selectedTherapyInfo.sessions}</strong>
                  <br />
                  • Duration per Session: <strong>{selectedTherapyInfo.duration} minutes</strong>
                  <br />
                  • Price per Session: <strong>₹{selectedTherapyInfo.price}</strong>
                  <br />
                  • Total Course Cost: <strong>₹{selectedTherapyInfo.price * selectedTherapyInfo.sessions}</strong>
                </div>
              </div>
            )}
          </div>

          {/* NEW: Booking Type Selection */}
          {selectedTherapyInfo && selectedTherapyInfo.sessions > 1 && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Booking Type *
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, bookingType: "course" })}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 font-semibold ${
                    formData.bookingType === "course"
                      ? "border-2 text-white"
                      : "border-gray-300 text-gray-700 hover:border-gray-400"
                  }`}
                  style={
                    formData.bookingType === "course"
                      ? { backgroundColor: "#434329", borderColor: "#434329" }
                      : {}
                  }
                >
                  Complete Course
                  <div className="text-xs mt-1 opacity-75">
                    Auto-schedule all {selectedTherapyInfo.sessions} sessions
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, bookingType: "single" })}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 font-semibold ${
                    formData.bookingType === "single"
                      ? "border-2 text-white"
                      : "border-gray-300 text-gray-700 hover:border-gray-400"
                  }`}
                  style={
                    formData.bookingType === "single"
                      ? { backgroundColor: "#434329", borderColor: "#434329" }
                      : {}
                  }
                >
                  Single Session
                  <div className="text-xs mt-1 opacity-75">
                    Book only the first session
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Preferred Therapist Gender */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Preferred Therapist Gender *
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() =>
                  setFormData({
                    ...formData,
                    therapistGender: "Male",
                    doctor: "",
                  })
                }
                className={`p-4 rounded-lg border-2 transition-all duration-200 font-semibold ${
                  formData.therapistGender === "Male"
                    ? "border-2 text-white"
                    : "border-gray-300 text-gray-700 hover:border-gray-400"
                }`}
                style={
                  formData.therapistGender === "Male"
                    ? { backgroundColor: "#434329", borderColor: "#434329" }
                    : {}
                }
              >
                Male Therapist
              </button>
              <button
                type="button"
                onClick={() =>
                  setFormData({
                    ...formData,
                    therapistGender: "Female",
                    doctor: "",
                  })
                }
                className={`p-4 rounded-lg border-2 transition-all duration-200 font-semibold ${
                  formData.therapistGender === "Female"
                    ? "border-2 text-white"
                    : "border-gray-300 text-gray-700 hover:border-gray-400"
                }`}
                style={
                  formData.therapistGender === "Female"
                    ? { backgroundColor: "#434329", borderColor: "#434329" }
                    : {}
                }
              >
                Female Therapist
              </button>
            </div>
          </div>

          {/* Date Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Preferred Date *
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent text-gray-800 font-medium"
              style={{ focusRingColor: "#434329" }}
              min={new Date().toISOString().split("T")[0]}
              required
            />
          </div>

          {/* Time Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Preferred Time Slot *
            </label>
            
            {!formData.type ? (
              <p className="text-gray-500 text-center py-8 bg-gray-50 rounded-lg">
                Please select a treatment type first to see available time slots
              </p>
            ) : timeSlots.length === 0 ? (
              <p className="text-gray-500 text-center py-8 bg-gray-50 rounded-lg">
                Loading time slots...
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {timeSlots.map((slot, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setFormData({ ...formData, time: slot.display })}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 font-semibold ${
                      formData.time === slot.display
                        ? "border-2 text-white"
                        : "border-gray-300 text-gray-700 hover:border-gray-400"
                    }`}
                    style={
                      formData.time === slot.display
                        ? { backgroundColor: "#434329", borderColor: "#434329" }
                        : {}
                    }
                  >
                    {slot.display}
                    <div className="text-xs mt-1 opacity-75">
                      Duration: {slot.duration} min
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Doctor Selection */}
          {isFormComplete() && (
            <div
              className="mt-6 p-6 border-2 border-dashed rounded-lg animate-fadeIn"
              style={{ borderColor: "#434329", backgroundColor: "#F5F1E8" }}
            >
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Preferred Doctor * {apiData.loading && "(Loading...)"}
              </label>
              <select
                value={formData.doctor}
                onChange={(e) =>
                  setFormData({ ...formData, doctor: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent text-gray-800 font-medium"
                style={{ focusRingColor: "#434329" }}
                required
                disabled={apiData.loading}
              >
                <option value="">Select Doctor</option>
                {getDoctorsList().map((doctor) => (
                  <option key={doctor} value={doctor}>
                    {doctor}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!formData.doctor || apiData.loading}
            className={`w-full py-4 px-4 rounded-lg font-bold text-lg transition-all duration-200 ${
              formData.doctor && !apiData.loading
                ? "text-white hover:opacity-90"
                : "text-gray-400 cursor-not-allowed bg-gray-200"
            }`}
            style={formData.doctor && !apiData.loading ? { backgroundColor: "#434329" } : {}}
          >
            {apiData.loading
              ? "Processing..."
              : formData.doctor
              ? `Book ${formData.bookingType === "course" && selectedTherapyInfo?.sessions > 1 ? "Complete Course" : "Appointment"}`
              : "Complete All Fields to Book"}
          </button>
        </form>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default BookAppointment;

import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const Records = () => {
  const [activeTab, setActiveTab] = useState("patients");
  const [searchTerm, setSearchTerm] = useState("");
  const [recordsData, setRecordsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailModal, setDetailModal] = useState({ isOpen: false, patient: null });

  // Fetch comprehensive records data
  useEffect(() => {
    fetchRecordsData();
  }, []);

  const fetchRecordsData = async () => {
    setLoading(true);
    setError("");
    
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Please login to access records');
      }

      console.log('🔄 Fetching comprehensive practitioner records...');
      
      // Fetch multiple endpoints to get complete data
      const [recordsResponse, appointmentsResponse] = await Promise.all([
        fetch(`${API_BASE}/api/practitioner/records`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }),
        fetch(`${API_BASE}/api/practitioner/appointments`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      ]);

      const recordsData = await recordsResponse.json();
      const appointmentsData = await appointmentsResponse.json();

      console.log('📊 Records response:', recordsData);
      console.log('📅 Appointments response:', appointmentsData);
      
      if (recordsData.status === 'success') {
        // Enhance records with appointment data
        const enhancedData = enhanceRecordsWithAppointments(recordsData.data, appointmentsData);
        setRecordsData(enhancedData);
      } else {
        throw new Error(recordsData.message || 'Failed to load records data');
      }
    } catch (err) {
      console.error('Records error:', err);
      setError(err.message || 'Failed to load records data');
      setRecordsData(null);
    } finally {
      setLoading(false);
    }
  };

  // Enhanced data processing function
  const enhanceRecordsWithAppointments = (records, appointments) => {
    // Process appointments data if available
    let allAppointments = [];
    if (appointments?.status === 'success' && appointments?.data) {
      allAppointments = appointments.data;
    }

    // Create comprehensive patient records
    const patientMap = new Map();
    
    // Group appointments by patient
    allAppointments.forEach(apt => {
      const patientKey = apt.patient_name || apt.patient_id;
      if (!patientMap.has(patientKey)) {
        patientMap.set(patientKey, {
          id: apt.patient_id || apt.id,
          name: apt.patient_name || "Unknown Patient",
          phone: apt.patient_phone || "N/A",
          treatment: apt.treatment_type || apt.therapy_name || "General",
          sessions: 0,
          completedSessions: 0,
          age: apt.patient_age || "N/A",
          gender: apt.patient_gender || "N/A",
          lastVisit: null,
          nextVisit: null,
          status: "Active",
          appointments: []
        });
      }

      const patient = patientMap.get(patientKey);
      patient.appointments.push(apt);
      patient.sessions++;
      
      if (apt.status === 'completed') {
        patient.completedSessions++;
      }
      
      // Track last visit
      if (apt.status === 'completed' && apt.appointment_date) {
        const visitDate = new Date(apt.appointment_date);
        if (!patient.lastVisit || visitDate > new Date(patient.lastVisit)) {
          patient.lastVisit = apt.appointment_date;
        }
      }
      
      // Track next visit
      if (['scheduled', 'confirmed'].includes(apt.status) && apt.appointment_date) {
        const visitDate = new Date(apt.appointment_date);
        if (!patient.nextVisit || visitDate < new Date(patient.nextVisit)) {
          patient.nextVisit = apt.appointment_date;
        }
      }
    });

    // Calculate progress and status for each patient
    const enhancedPatients = Array.from(patientMap.values()).map(patient => {
      const progress = patient.sessions > 0 
        ? Math.round((patient.completedSessions / patient.sessions) * 100) 
        : 0;
      
      let status = "Active";
      if (progress === 100) {
        status = "Completed";
      } else if (patient.nextVisit && new Date(patient.nextVisit) < new Date()) {
        status = "Overdue";
      }

      return {
        ...patient,
        progress: `${progress}%`,
        status: status
      };
    });

    // Create session notes from completed appointments
    const sessionNotes = allAppointments
      .filter(apt => apt.status === 'completed' && apt.session_notes)
      .map(apt => ({
        id: apt.id,
        patient: apt.patient_name || "Unknown",
        treatment: apt.treatment_type || apt.therapy_name || "Treatment",
        date: apt.appointment_date || apt.session_end_time || new Date().toISOString(),
        notes: apt.session_notes,
        nextSession: getNextAppointmentDate(allAppointments, apt.patient_id) || "Treatment Complete"
      }));

    // Create treatment plans summary
    const treatmentPlans = generateTreatmentPlans(allAppointments);

    // Calculate overview stats
    const overview = {
      total_patients: enhancedPatients.length,
      active_treatments: enhancedPatients.filter(p => p.status === "Active").length,
      treatment_plans: treatmentPlans.length,
      success_rate: enhancedPatients.length > 0 
        ? Math.round(enhancedPatients.filter(p => p.status === "Completed").length / enhancedPatients.length * 100) + "%"
        : "0%"
    };

    return {
      overview,
      patient_records: enhancedPatients,
      treatment_plans: treatmentPlans,
      session_notes: sessionNotes
    };
  };

  // Helper function to get next appointment date
  const getNextAppointmentDate = (appointments, patientId) => {
    const upcoming = appointments
      .filter(apt => 
        apt.patient_id === patientId && 
        ['scheduled', 'confirmed'].includes(apt.status) &&
        new Date(apt.appointment_date) >= new Date()
      )
      .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));
    
    return upcoming.length > 0 ? upcoming[0].appointment_date : null;
  };

  // Helper function to generate treatment plans
  const generateTreatmentPlans = (appointments) => {
    const treatmentMap = new Map();
    
    appointments.forEach(apt => {
      const treatment = apt.treatment_type || apt.therapy_name || "General Treatment";
      if (!treatmentMap.has(treatment)) {
        treatmentMap.set(treatment, {
          id: treatment.toLowerCase().replace(/\s+/g, '_'),
          planName: treatment,
          sessions: 0,
          activePatients: new Set(),
          completedSessions: 0,
          duration: "Variable"
        });
      }
      
      const plan = treatmentMap.get(treatment);
      plan.sessions++;
      plan.activePatients.add(apt.patient_id || apt.patient_name);
      
      if (apt.status === 'completed') {
        plan.completedSessions++;
      }
    });

    return Array.from(treatmentMap.values()).map(plan => ({
      ...plan,
      activePatients: plan.activePatients.size,
      successRate: plan.sessions > 0 
        ? Math.round((plan.completedSessions / plan.sessions) * 100) + "%"
        : "0%"
    }));
  };

  const openPatientDetail = (patient) => {
    setDetailModal({ isOpen: true, patient });
  };

  const closePatientDetail = () => {
    setDetailModal({ isOpen: false, patient: null });
  };

  // Loading state
  if (loading) {
    return (
      <div className="max-w-7xl">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
            <p className="text-lg text-gray-600">Loading comprehensive records...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !recordsData) {
    return (
      <div className="max-w-7xl">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-red-800 font-semibold mb-2">Unable to load records</h3>
          <p className="text-red-700 mb-4">{error}</p>
          <button 
            onClick={fetchRecordsData}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const { overview, patient_records, treatment_plans, session_notes } = recordsData;

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "#434329";
      case "Completed":
        return "#8B4513";
      case "Overdue":
        return "#DC143C";
      case "Inactive":
        return "#D2691E";
      default:
        return "#6B7280";
    }
  };

  const filteredRecords = patient_records.filter(
    (record) =>
      record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.treatment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Patient Records & Treatment Analytics
          </h2>
          <p className="text-gray-600 mt-1">
            Comprehensive view of all your patients and treatments
          </p>
        </div>
        <div className="flex space-x-4">
          <input
            type="text"
            placeholder="Search patients, treatments, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent min-w-64"
            style={{ focusRingColor: "#434329" }}
          />
          <button
            onClick={fetchRecordsData}
            className="px-4 py-2 bg-[#434329] text-white rounded-lg hover:opacity-90 transition-colors"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Enhanced Overview Stats - REAL DATA */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">
                Total Patients
              </h3>
              <p className="text-3xl font-bold" style={{ color: "#434329" }}>
                {overview.total_patients}
              </p>
              <p className="text-sm text-gray-500">All time records</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">
                Active Treatments
              </h3>
              <p className="text-3xl font-bold" style={{ color: "#8B4513" }}>
                {overview.active_treatments}
              </p>
              <p className="text-sm text-gray-500">Currently ongoing</p>
            </div>
            <div className="text-3xl">🔄</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">
                Treatment Types
              </h3>
              <p className="text-3xl font-bold" style={{ color: "#D2691E" }}>
                {overview.treatment_plans}
              </p>
              <p className="text-sm text-gray-500">Different therapies</p>
            </div>
            <div className="text-3xl">💊</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">
                Success Rate
              </h3>
              <p className="text-3xl font-bold" style={{ color: "#434329" }}>
                {overview.success_rate}
              </p>
              <p className="text-sm text-gray-500">Completion rate</p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6">
        <button
          onClick={() => setActiveTab("patients")}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            activeTab === "patients"
              ? "text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
          style={activeTab === "patients" ? { backgroundColor: "#8B4513" } : {}}
        >
          Patient Records ({patient_records.length})
        </button>
        <button
          onClick={() => setActiveTab("plans")}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            activeTab === "plans"
              ? "text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
          style={activeTab === "plans" ? { backgroundColor: "#8B4513" } : {}}
        >
          Treatment Plans ({treatment_plans.length})
        </button>
        <button
          onClick={() => setActiveTab("notes")}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            activeTab === "notes"
              ? "text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
          style={activeTab === "notes" ? { backgroundColor: "#8B4513" } : {}}
        >
          Session Notes ({session_notes.length})
        </button>
      </div>

      {/* Patient Records Tab - ENHANCED WITH ALL DATA */}
      {activeTab === "patients" && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {filteredRecords.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead style={{ backgroundColor: "#F5F1E8" }}>
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Patient Info
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Contact
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Treatment
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Progress
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Last Visit
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Next Visit
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredRecords.map((patient) => (
                    <tr key={patient.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-gray-800">
                            {patient.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {patient.age}Y / {patient.gender}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-800">{patient.phone}</p>
                        <p className="text-sm text-gray-500">{patient.sessions} total sessions</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-800">{patient.treatment}</p>
                        <p className="text-sm text-gray-500">
                          {patient.completedSessions} completed
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-full bg-gray-200 rounded-full h-2 max-w-24">
                            <div
                              className="h-2 rounded-full"
                              style={{
                                backgroundColor: "#434329",
                                width: patient.progress,
                              }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-600">
                            {patient.progress}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {patient.lastVisit ? new Date(patient.lastVisit).toLocaleDateString() : "Never"}
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {patient.nextVisit ? new Date(patient.nextVisit).toLocaleDateString() : "Not scheduled"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="inline-block px-3 py-1 rounded-full text-sm font-semibold text-white"
                          style={{
                            backgroundColor: getStatusColor(patient.status),
                          }}
                        >
                          {patient.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openPatientDetail(patient)}
                            className="px-3 py-1 text-sm font-medium rounded-lg text-white"
                            style={{ backgroundColor: "#434329" }}
                          >
                            View Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-gray-400 text-2xl">👥</span>
              </div>
              <p className="text-gray-500 text-lg mb-2">
                {searchTerm ? `No patients found for "${searchTerm}"` : "No patient records found"}
              </p>
              <p className="text-gray-400">Patient records will appear here once treatments begin</p>
            </div>
          )}
        </div>
      )}

      {/* Treatment Plans Tab - ENHANCED */}
      {activeTab === "plans" && (
        <div>
          {treatment_plans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {treatment_plans.map((plan) => (
                <div key={plan.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-lg font-bold text-gray-800 mb-2">
                        {plan.planName}
                      </h4>
                      <p className="text-gray-600">Duration: {plan.duration}</p>
                    </div>
                    <span
                      className="px-3 py-1 rounded-full text-sm font-semibold text-white"
                      style={{ backgroundColor: "#434329" }}
                    >
                      {plan.successRate}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div
                      className="text-center p-3 rounded-lg"
                      style={{ backgroundColor: "#F5F1E8" }}
                    >
                      <p className="text-xl font-bold" style={{ color: "#8B4513" }}>
                        {plan.sessions}
                      </p>
                      <p className="text-sm text-gray-600">Total Sessions</p>
                    </div>
                    <div
                      className="text-center p-3 rounded-lg"
                      style={{ backgroundColor: "#F5F1E8" }}
                    >
                      <p className="text-xl font-bold" style={{ color: "#D2691E" }}>
                        {plan.activePatients}
                      </p>
                      <p className="text-sm text-gray-600">Patients</p>
                    </div>
                  </div>

                  <button
                    className="w-full mt-4 px-4 py-2 rounded-lg font-medium text-white"
                    style={{ backgroundColor: "#434329" }}
                  >
                    View Treatment Details
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-gray-400 text-2xl">📋</span>
              </div>
              <p className="text-gray-500 text-lg mb-2">No treatment plans available</p>
              <p className="text-gray-400">Treatment plans will appear here based on your patient appointments</p>
            </div>
          )}
        </div>
      )}

      {/* Session Notes Tab - ENHANCED */}
      {activeTab === "notes" && (
        <div>
          {session_notes.length > 0 ? (
            <div className="space-y-6">
              {session_notes.map((note) => (
                <div key={note.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-lg font-bold text-gray-800">
                        {note.patient}
                      </h4>
                      <p className="text-gray-600">
                        {note.treatment} - {new Date(note.date).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-gray-500">
                      Next: {note.nextSession === "Treatment Complete" ? "Complete" : new Date(note.nextSession).toLocaleDateString()}
                    </span>
                  </div>

                  <div
                    className="p-4 rounded-lg mb-4"
                    style={{ backgroundColor: "#F5F1E8" }}
                  >
                    <p className="text-gray-700 leading-relaxed">{note.notes}</p>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500">
                      Session completed on {new Date(note.date).toLocaleDateString()}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        className="px-4 py-2 text-sm font-medium rounded-lg text-white"
                        style={{ backgroundColor: "#434329" }}
                      >
                        Add Follow-up
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-gray-400 text-2xl">📝</span>
              </div>
              <p className="text-gray-500 text-lg mb-2">No session notes available</p>
              <p className="text-gray-400">Session notes will appear here after completing appointments</p>
            </div>
          )}
        </div>
      )}

      {/* Patient Detail Modal */}
      {detailModal.isOpen && detailModal.patient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    {detailModal.patient.name}
                  </h3>
                  <p className="text-gray-600 mt-1">
                    {detailModal.patient.treatment} Treatment
                  </p>
                </div>
                <button
                  onClick={closePatientDetail}
                  className="text-gray-400 hover:text-gray-600 text-xl"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Patient Info</h4>
                  <p className="text-gray-600">Age: {detailModal.patient.age}</p>
                  <p className="text-gray-600">Gender: {detailModal.patient.gender}</p>
                  <p className="text-gray-600">Phone: {detailModal.patient.phone}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Treatment Progress</h4>
                  <p className="text-gray-600">Total Sessions: {detailModal.patient.sessions}</p>
                  <p className="text-gray-600">Completed: {detailModal.patient.completedSessions}</p>
                  <p className="text-gray-600">Progress: {detailModal.patient.progress}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Visit History</h4>
                  <p className="text-gray-600">
                    Last Visit: {detailModal.patient.lastVisit ? new Date(detailModal.patient.lastVisit).toLocaleDateString() : "Never"}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Upcoming</h4>
                  <p className="text-gray-600">
                    Next Visit: {detailModal.patient.nextVisit ? new Date(detailModal.patient.nextVisit).toLocaleDateString() : "Not scheduled"}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={closePatientDetail}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  className="px-4 py-2 bg-[#434329] text-white rounded-lg hover:opacity-90"
                >
                  View Full History
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Records;

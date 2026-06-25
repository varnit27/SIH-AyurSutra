import React, { useState, useEffect } from "react";

// 🧪 DEBUG VERSION - Let's see what's happening
const debugAPI = {
  async testConnection() {
    console.log('🔍 Testing connection to Flask backend...');
    
    try {
      // Test 1: Check if Flask is running
      console.log('📡 Step 1: Testing Flask server...');
      const testResponse = await fetch('http://127.0.0.1:5000/', {
        method: 'GET',
      });
      console.log('Flask server response:', testResponse.status);
      
      // Test 2: Try admin login
      console.log('🔑 Step 2: Testing admin login...');
      const loginResponse = await fetch('http://127.0.0.1:5000/admin/test-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const loginData = await loginResponse.json();
      console.log('Login response:', loginData);
      
      if (loginData.status === 'success') {
        localStorage.setItem('access_token', loginData.data.access_token);
        
        // Test 3: Try to get patients
        console.log('👥 Step 3: Testing patients API...');
        const patientsResponse = await fetch('http://127.0.0.1:5000/api/admin/patients', {
          headers: {
            'Authorization': `Bearer ${loginData.data.access_token}`,
            'Content-Type': 'application/json'
          }
        });
        const patientsData = await patientsResponse.json();
        console.log('Patients response:', patientsData);
        
        return { success: true, patients: patientsData };
      } else {
        return { success: false, error: 'Login failed' };
      }
      
    } catch (error) {
      console.error('🚨 Connection test failed:', error);
      return { success: false, error: error.message };
    }
  }
};

// Fallback data
const fallbackPatients = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@demo.com",
    phone: "555-0101",
    joined_date: "2025-09-15",
    total_appointments: 3,
    last_appointment: "2025-09-15",
    status: "active",
  },
  {
    id: 2,
    name: "Bob Smith",
    email: "bob@demo.com", 
    phone: "555-0102",
    joined_date: "2025-09-14",
    total_appointments: 5,
    last_appointment: "2025-09-14",
    status: "active",
  },
  {
    id: 3,
    name: "Carol Davis",
    email: "carol@demo.com",
    phone: "555-0103",
    joined_date: "2025-09-16",
    total_appointments: 1,
    last_appointment: null,
    status: "inactive",
  },
];

const statusClass = (status) =>
  status.toLowerCase() === "active"
    ? "bg-green-50 text-green-700 border-green-200"
    : status.toLowerCase() === "inactive"
    ? "bg-orange-50 text-orange-700 border-orange-200"
    : "bg-blue-50 text-blue-700 border-blue-200";

const Patients = () => {
  const [patients, setPatients] = useState(fallbackPatients);
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('not-tested');
  const [debugInfo, setDebugInfo] = useState('');
  const [usingFallback, setUsingFallback] = useState(true);

  // Manual test button
  const testBackendConnection = async () => {
    setLoading(true);
    setConnectionStatus('testing');
    setDebugInfo('Testing connection...');
    
    const result = await debugAPI.testConnection();
    
    if (result.success) {
      setConnectionStatus('connected');
      setDebugInfo('✅ Connected to Flask backend successfully!');
      setUsingFallback(false);
      
      // If we got real patients data, use it
      if (result.patients && result.patients.data && result.patients.data.patients) {
        setPatients(result.patients.data.patients);
        setDebugInfo(`✅ Loaded ${result.patients.data.patients.length} real patients from backend`);
      }
    } else {
      setConnectionStatus('failed');
      setDebugInfo(`❌ Connection failed: ${result.error}`);
      setUsingFallback(true);
    }
    
    setLoading(false);
  };

  // Check basic requirements on load
  useEffect(() => {
    const checkRequirements = () => {
      let info = '🔍 System Check:\n';
      
      // Check if we're in browser
      if (typeof window !== 'undefined') {
        info += '✅ Running in browser\n';
      } else {
        info += '❌ Not in browser environment\n';
      }
      
      // Check localStorage
      try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        info += '✅ LocalStorage works\n';
      } catch (e) {
        info += '❌ LocalStorage blocked\n';
      }
      
      // Check if fetch is available
      if (typeof fetch !== 'undefined') {
        info += '✅ Fetch API available\n';
      } else {
        info += '❌ Fetch API not available\n';
      }
      
      info += '\n💡 Click "Test Backend Connection" to check Flask server';
      setDebugInfo(info);
    };
    
    checkRequirements();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-6 bg-[#F5F1E8] min-h-screen">
      {/* Header with debug controls */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          Patients Management
        </h2>
        
        <div className="flex items-center space-x-4">
          {/* Connection test button */}
          <button
            onClick={testBackendConnection}
            disabled={loading}
            className={`px-4 py-2 rounded-lg font-medium ${
              loading 
                ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                : connectionStatus === 'connected'
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {loading ? '🔄 Testing...' : '🧪 Test Backend Connection'}
          </button>
          
          {/* Status indicator */}
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-500' :
              connectionStatus === 'failed' ? 'bg-red-500' :
              connectionStatus === 'testing' ? 'bg-yellow-500' :
              'bg-gray-400'
            }`}></div>
            <span className="text-sm text-gray-600">
              {connectionStatus === 'connected' ? 'Backend Connected' :
               connectionStatus === 'failed' ? 'Backend Failed' :
               connectionStatus === 'testing' ? 'Testing...' :
               'Backend Not Tested'}
            </span>
          </div>
        </div>
      </div>

      {/* Debug info panel */}
      <div className="mb-6 p-4 bg-gray-100 rounded-lg">
        <details className="cursor-pointer">
          <summary className="font-medium text-gray-700 mb-2">🔍 Debug Information</summary>
          <pre className="text-sm text-gray-600 whitespace-pre-wrap bg-white p-3 rounded border overflow-auto max-h-40">
            {debugInfo}
          </pre>
        </details>
      </div>

      {/* Status message */}
      {usingFallback && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800 text-sm">
            📋 Showing demo data. Click "Test Backend Connection" to check your Flask server.
          </p>
        </div>
      )}

      {/* Patients table - your original styling */}
      <div className="bg-white rounded-xl shadow-sm p-6 overflow-auto">
        <table className="w-full text-left border-collapse border border-gray-300">
          <thead>
            <tr style={{ backgroundColor: "#F5F1E8" }}>
              <th className="px-6 py-3 font-semibold border border-gray-300">Name</th>
              <th className="px-6 py-3 font-semibold border border-gray-300">Contact</th>
              <th className="px-6 py-3 font-semibold border border-gray-300">Appointments</th>
              <th className="px-6 py-3 font-semibold border border-gray-300">Last Visit</th>
              <th className="px-6 py-3 font-semibold border border-gray-300">Status</th>
              <th className="px-6 py-3 font-semibold border border-gray-300">Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.id} className="border-b border-gray-300 hover:bg-gray-50">
                <td className="px-6 py-3">
                  <div>
                    <div className="font-medium text-gray-900">{patient.name}</div>
                    <div className="text-sm text-gray-500">ID: {patient.id}</div>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div>
                    <div className="text-sm text-gray-900">{patient.email}</div>
                    <div className="text-sm text-gray-500">{patient.phone}</div>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <div>
                    <div className="text-sm font-medium">{patient.total_appointments || 0} total</div>
                    <div className="text-xs text-gray-500">Joined: {patient.joined_date}</div>
                  </div>
                </td>
                <td className="px-6 py-3">{patient.last_appointment || 'Never'}</td>
                <td className="px-6 py-3">
                  <span className={`px-3 py-1 rounded-full border font-semibold text-xs ${statusClass(patient.status)}`}>
                    {patient.status}
                  </span>
                </td>
                <td className="px-6 py-3">
                  <span className="text-[#D2691E] hover:underline cursor-pointer font-semibold mr-2">
                    View
                  </span>
                  <span className="text-[#8B4513] hover:underline cursor-pointer font-semibold">
                    Edit
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer */}
        <div className="mt-4 text-center text-sm text-gray-500">
          {usingFallback ? (
            <p>📋 Demo data active. Test your backend connection above.</p>
          ) : (
            <p>✅ Live data from Flask backend - {patients.length} patients</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Patients;

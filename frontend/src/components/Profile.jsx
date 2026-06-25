import React, { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const Profile = ({ user, setUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Profile data state - initialized from user prop
  const [profileData, setProfileData] = useState({
    name: "",
    age: "",
    gender: "",
    email: "",
    phone: "",
    address: "",
    emergencyContact: "",
    medicalHistory: "",
    allergies: "",
    currentMedications: "",
    bloodGroup: "",
    therapistGenderPref: "",
    dob: ""
  });

  // Load user data when component mounts or user changes
  useEffect(() => {
    if (user) {
      loadUserProfile();
    }
  }, [user]);

  const loadUserProfile = async () => {
    if (!user) return;
    
    // Try to load from API first
    try {
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`${API_BASE}/api/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.status === 'success') {
        const userData = data.data;
        
        // Calculate age from dob
        const calculateAge = (dob) => {
          if (!dob) return "N/A";
          const birthDate = new Date(dob);
          const today = new Date();
          let age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }
          return age.toString();
        };
        
        // Use API data
        setProfileData({
          name: userData.username || "",
          age: calculateAge(userData.dob),
          gender: userData.gender ? userData.gender.charAt(0).toUpperCase() + userData.gender.slice(1) : "",
          email: userData.email || "",
          phone: userData.phoneno || "",
          address: "",
          emergencyContact: userData.emergency_contact_phone || "",
          medicalHistory: userData.medical_history || "",
          allergies: "",
          currentMedications: "",
          bloodGroup: userData.blood_group || "",
          therapistGenderPref: userData.therapist_gender_pref || "",
          dob: userData.dob || ""
        });
        
        return; // Exit early if API success
      }
    } catch (err) {
      console.log('API failed, using fallback data');
    }
    
    // Fallback to user prop data if API fails
    const calculateAge = (dob) => {
      if (!dob) return "N/A";
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age.toString();
    };

    // Populate form with user data (fallback)
    setProfileData({
      name: user.username || "",
      age: calculateAge(user.dob),
      gender: user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : "",
      email: user.email || "",
      phone: user.phoneno || "",
      address: "", 
      emergencyContact: user.emergency_contact_phone || "",
      medicalHistory: user.medical_history || "",
      allergies: "",
      currentMedications: "",
      bloodGroup: user.blood_group || "",
      therapistGenderPref: user.therapist_gender_pref || "",
      dob: user.dob || ""
    });
  };

  const handleSave = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem('access_token');
      
      // Prepare update data
      const updateData = {
        username: profileData.name,
        phoneno: profileData.phone,
        dob: profileData.dob,
        gender: profileData.gender.toLowerCase(),
        // Patient-specific fields
        emergency_contact_phone: profileData.emergencyContact,
        medical_history: profileData.medicalHistory,
        blood_group: profileData.bloodGroup,
        therapist_gender_pref: profileData.therapistGenderPref
      };

      const response = await fetch(`${API_BASE}/api/user/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      const data = await response.json();
      
      if (data.status === 'success') {
        setSuccess("Profile updated successfully!");
        setIsEditing(false);
        
        // Update user state in parent component
        if (setUser) {
          const updatedUser = { ...user, ...updateData };
          setUser(updatedUser);
        }
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(data.message || "Failed to update profile");
      }
    } catch (err) {
      console.error('Profile update error:', err);
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError("");
    setSuccess("");
    // Reload original data
    loadUserProfile();
  };

  const getUserInitials = () => {
    const name = profileData.name || user?.username || 'P U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getMemberSince = () => {
    if (user?.created_at) {
      const createdDate = new Date(user.created_at);
      const now = new Date();
      const months = (now.getFullYear() - createdDate.getFullYear()) * 12 + (now.getMonth() - createdDate.getMonth());
      return {
        date: createdDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        duration: `${months} month${months !== 1 ? 's' : ''}`
      };
    }
    return { date: 'January 2025', duration: '8 months' };
  };

  const memberSince = getMemberSince();

  return (
    <div className="max-w-7xl">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-8 mb-8 shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg"
              style={{ backgroundColor: "#8B4513" }}
            >
              {getUserInitials()}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Patient Profile
              </h1>
              <p className="text-gray-600">
                Manage your personal and medical information
              </p>
              {user?.id && (
                <p className="text-sm text-gray-500 mt-1">
                  Patient ID: #{user.id}
                </p>
              )}
            </div>
          </div>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-8 py-3 rounded-xl text-white font-semibold hover:opacity-90 transition-all duration-200 shadow-lg"
              style={{ backgroundColor: "#434329" }}
            >
              Edit Profile
            </button>
          ) : (
            <div className="space-x-4">
              <button
                onClick={handleSave}
                disabled={loading}
                className={`px-6 py-3 rounded-xl text-white font-semibold hover:opacity-90 transition-all duration-200 shadow-lg ${
                  loading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                style={{ backgroundColor: "#434329" }}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={handleCancel}
                disabled={loading}
                className="px-6 py-3 rounded-xl border-2 font-semibold hover:bg-gray-50 transition-colors shadow-lg bg-white"
                style={{ borderColor: "#8B4513", color: "#8B4513" }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
          <p className="text-green-700 font-medium">{success}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Profile Summary - Enhanced Left Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-8 shadow-lg h-fit border border-gray-100">
            <div className="text-center mb-8">
              <div
                className="w-32 h-32 rounded-full mx-auto flex items-center justify-center text-white text-4xl font-bold mb-6 shadow-xl"
                style={{ backgroundColor: "#8B4513" }}
              >
                {getUserInitials()}
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                {profileData.name || 'Patient'}
              </h3>
              <div
                className="px-4 py-2 rounded-full text-sm font-medium text-white mb-4"
                style={{ backgroundColor: "#434329" }}
              >
                Patient ID: #{user?.id || 'P2025-089'}
              </div>
            </div>

            <div className="space-y-6">
              <div
                className="text-center p-4 rounded-xl"
                style={{ backgroundColor: "#F5F1E8" }}
              >
                <p className="text-sm font-medium text-gray-600 mb-1">Age</p>
                <p className="font-bold text-gray-800 text-2xl">
                  {profileData.age || 'N/A'}
                </p>
                <p className="text-sm text-gray-500">years old</p>
              </div>

              <div
                className="text-center p-4 rounded-xl"
                style={{ backgroundColor: "#F5F1E8" }}
              >
                <p className="text-sm font-medium text-gray-600 mb-1">Gender</p>
                <p className="font-bold text-gray-800 text-xl">
                  {profileData.gender || 'Not specified'}
                </p>
              </div>

              <div
                className="text-center p-4 rounded-xl"
                style={{ backgroundColor: "#F5F1E8" }}
              >
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Member Since
                </p>
                <p className="font-bold text-gray-800 text-lg">{memberSince.date}</p>
                <p className="text-sm text-gray-500">{memberSince.duration}</p>
              </div>

              <div className="text-center p-4 rounded-xl border-2 border-dashed border-gray-300">
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Account Status
                </p>
                <span
                  className="inline-block px-3 py-1 rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: user?.is_active ? "#434329" : "#DC2626" }}
                >
                  {user?.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Information Panel */}
        <div className="lg:col-span-3 space-y-8">
          {/* Contact Information */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <div className="flex items-center space-x-3 mb-8">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#434329" }}
              >
                <span className="text-white font-bold">📞</span>
              </div>
              <h4 className="text-2xl font-bold text-gray-800">
                Contact Information
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) =>
                      setProfileData({ ...profileData, name: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                  />
                ) : (
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                    <p className="font-semibold text-gray-800 text-lg">
                      {profileData.name || 'Not specified'}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Email Address
                </label>
                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                  <p className="font-semibold text-gray-800 text-lg">
                    {profileData.email}
                  </p>
                  <p className="text-sm text-gray-500">Email cannot be changed</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) =>
                      setProfileData({ ...profileData, phone: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                  />
                ) : (
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                    <p className="font-semibold text-gray-800 text-lg">
                      {profileData.phone || 'Not specified'}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Date of Birth
                </label>
                {isEditing ? (
                  <input
                    type="date"
                    value={profileData.dob}
                    onChange={(e) => {
                      setProfileData({ ...profileData, dob: e.target.value });
                      // Recalculate age
                      const calculateAge = (dob) => {
                        if (!dob) return "N/A";
                        const birthDate = new Date(dob);
                        const today = new Date();
                        let age = today.getFullYear() - birthDate.getFullYear();
                        const monthDiff = today.getMonth() - birthDate.getMonth();
                        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                          age--;
                        }
                        return age.toString();
                      };
                      setProfileData(prev => ({ ...prev, age: calculateAge(e.target.value) }));
                    }}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                  />
                ) : (
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                    <p className="font-semibold text-gray-800 text-lg">
                      {profileData.dob ? new Date(profileData.dob).toLocaleDateString() : 'Not specified'}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Gender
                </label>
                {isEditing ? (
                  <select
                    value={profileData.gender.toLowerCase()}
                    onChange={(e) =>
                      setProfileData({ ...profileData, gender: e.target.value.charAt(0).toUpperCase() + e.target.value.slice(1) })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                ) : (
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                    <p className="font-semibold text-gray-800 text-lg">
                      {profileData.gender || 'Not specified'}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Emergency Contact
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={profileData.emergencyContact}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        emergencyContact: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                    placeholder="Emergency contact number"
                  />
                ) : (
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                    <p className="font-semibold text-gray-800 text-lg">
                      {profileData.emergencyContact || 'Not specified'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Medical Information */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <div className="flex items-center space-x-3 mb-8">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#434329" }}
              >
                <span className="text-white font-bold">🏥</span>
              </div>
              <h4 className="text-2xl font-bold text-gray-800">
                Medical Information
              </h4>
            </div>

            <div className="space-y-8">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Medical History
                </label>
                {isEditing ? (
                  <textarea
                    value={profileData.medicalHistory}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        medicalHistory: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                    rows="4"
                    placeholder="Enter your medical history..."
                  />
                ) : (
                  <div className="p-6 rounded-xl border border-gray-200 bg-gray-50">
                    <p className="font-semibold text-gray-800 text-lg leading-relaxed">
                      {profileData.medicalHistory || 'No medical history recorded'}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Blood Group
                  </label>
                  {isEditing ? (
                    <select
                      value={profileData.bloodGroup}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          bloodGroup: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                    >
                      <option value="">Select Blood Group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  ) : (
                    <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                      <p className="font-semibold text-gray-800 text-lg">
                        {profileData.bloodGroup || 'Not specified'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Therapist Gender Preference
                  </label>
                  {isEditing ? (
                    <select
                      value={profileData.therapistGenderPref}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          therapistGenderPref: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                    >
                      <option value="">No preference</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  ) : (
                    <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                      <p className="font-semibold text-gray-800 text-lg capitalize">
                        {profileData.therapistGenderPref || 'No preference'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

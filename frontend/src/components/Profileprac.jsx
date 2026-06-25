import React, { useState, useEffect } from "react";

const Profile = ({ user }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [practiceStats, setPracticeStats] = useState(null);

  // Fetch real practitioner data from database
  useEffect(() => {
    const fetchProfileData = async () => {
      setLoading(true);
      setError("");
      
      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          throw new Error('Please login to access profile');
        }
        
        console.log('📡 Fetching profile data...');
        const response = await fetch('http://127.0.0.1:5000/api/practitioner/profile', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log('📡 Profile response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('📦 Profile data received:', data);
          
          if (data.status === 'success') {
            const userData = data.data.user;
            const practitionerData = data.data.profile;
            
            console.log('✅ Processing profile data...');
            
            // Set profile data from real API response
            setProfileData({
              name: userData.username || "Practitioner",
              specialization: practitionerData.specialization || "Ayurvedic Medicine",
              experience: practitionerData.experience_years ? `${practitionerData.experience_years} years` : "0 years",
              email: userData.email || "",
              phone: userData.phoneno || "",
              address: "", // Not in current API - will be empty
              license: practitionerData.license_no || "",
              education: practitionerData.qualification || "",
              certifications: "", // Not in current API - will be empty
              bio: `${practitionerData.specialization || 'Ayurvedic'} practitioner with ${practitionerData.experience_years || 0} years of experience.`,
              gender: userData.gender || "",
              dob: userData.dob || "",
              created_at: userData.created_at || "",
              consultation_fee: practitionerData.consultation_fee || 0,
              availability_status: practitionerData.availability_status || false
            });

            // Set practice stats from real data
            setPracticeStats([
              { label: "Experience Years", value: practitionerData.experience_years?.toString() || "0", color: "#434329" },
              { label: "Consultation Fee", value: practitionerData.consultation_fee ? `₹${practitionerData.consultation_fee}` : "Not Set", color: "#8B4513" },
              { label: "Status", value: practitionerData.availability_status ? "Active" : "Inactive", color: "#D2691E" },
              { label: "License Valid", value: practitionerData.license_no ? "Yes" : "Pending", color: "#434329" },
            ]);

          } else {
            throw new Error(data.message || 'Invalid response format');
          }
        } else {
          const errorText = await response.text();
          throw new Error(`API Error: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.error('❌ Error fetching profile data:', error);
        setError(error.message || 'Failed to load profile data');
        setProfileData(null);
        setPracticeStats(null);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfileData();
  }, []);

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Please login to save changes');
      }

      console.log('💾 Saving profile changes...');
      const response = await fetch('http://127.0.0.1:5000/api/practitioner/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: profileData.name,
          email: profileData.email,
          phoneno: profileData.phone,
          specialization: profileData.specialization,
          license_no: profileData.license,
          qualification: profileData.education
        })
      });

      if (response.ok) {
        console.log('✅ Profile updated successfully');
        setIsEditing(false);
      } else {
        const errorData = await response.json();
        console.error('❌ Save failed:', errorData.message);
        alert('Failed to save changes: ' + (errorData.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('❌ Save error:', error);
      alert('Failed to save changes: ' + error.message);
    }
  };

  // Generate initials from name
  const getInitials = (name) => {
    if (!name) return "PR";
    return name.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
  };

  // Loading state
  if (loading) {
    return (
      <div className="max-w-6xl">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
            <p className="text-lg text-gray-600">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !profileData) {
    return (
      <div className="max-w-6xl">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-red-800 font-semibold mb-2">Unable to load profile</h3>
          <p className="text-red-700 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const initials = getInitials(profileData.name);

  return (
    <div className="max-w-6xl">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-8 mb-8 shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg"
              style={{ backgroundColor: "#8B4513" }}
            >
              {initials}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
  {profileData.name}'s Profile
</h1>
              <p className="text-gray-600">
                Manage your professional information and credentials
              </p>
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
                className="px-6 py-3 rounded-xl text-white font-semibold hover:opacity-90 transition-all duration-200 shadow-lg"
                style={{ backgroundColor: "#434329" }}
              >
                Save Changes
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-6 py-3 rounded-xl border-2 font-semibold hover:bg-gray-50 transition-colors shadow-lg bg-white"
                style={{ borderColor: "#8B4513", color: "#8B4513" }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Practice Statistics - REAL DATA ONLY */}
      {practiceStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {practiceStats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-sm text-center"
            >
              <p
                className="text-3xl font-bold mb-2"
                style={{ color: stat.color }}
              >
                {stat.value}
              </p>
              <p className="text-sm font-medium text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Profile Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-8 shadow-lg h-fit border border-gray-100">
            <div className="text-center mb-8">
              <div
                className="w-32 h-32 rounded-full mx-auto flex items-center justify-center text-white text-4xl font-bold mb-6 shadow-xl"
                style={{ backgroundColor: "#8B4513" }}
              >
                {initials}
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                {profileData.name}
              </h3>
              <div
                className="px-4 py-2 rounded-full text-sm font-medium text-white mb-4"
                style={{ backgroundColor: "#434329" }}
              >
                {profileData.specialization}
              </div>
            </div>

            <div className="space-y-6">
              <div
                className="text-center p-4 rounded-xl"
                style={{ backgroundColor: "#F5F1E8" }}
              >
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Experience
                </p>
                <p className="font-bold text-gray-800 text-2xl">
                  {profileData.experience}
                </p>
              </div>

              <div
                className="text-center p-4 rounded-xl"
                style={{ backgroundColor: "#F5F1E8" }}
              >
                <p className="text-sm font-medium text-gray-600 mb-1">
                  License
                </p>
                <p className="font-bold text-gray-800 text-lg">
                  {profileData.license || "Not Set"}
                </p>
              </div>

              <div className="text-center p-4 rounded-xl border-2 border-dashed border-gray-300">
                <p className="text-sm font-medium text-gray-600 mb-1">Status</p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-semibold text-white ${
                    profileData.availability_status ? 'bg-green-600' : 'bg-red-600'
                  }`}
                >
                  {profileData.availability_status ? 'Active Practitioner' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Information */}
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
                  Email Address
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) =>
                      setProfileData({ ...profileData, email: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                    placeholder="Enter email address"
                  />
                ) : (
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                    <p className="font-semibold text-gray-800 text-lg">
                      {profileData.email || "Not provided"}
                    </p>
                  </div>
                )}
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
                    placeholder="Enter phone number"
                  />
                ) : (
                  <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                    <p className="font-semibold text-gray-800 text-lg">
                      {profileData.phone || "Not provided"}
                    </p>
                  </div>
                )}
              </div>

              {/* Consultation Fee */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Consultation Fee
                </label>
                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                  <p className="font-semibold text-gray-800 text-lg">
                    ₹{profileData.consultation_fee || 0}
                  </p>
                </div>
              </div>

              {/* Date of Birth */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Date of Birth
                </label>
                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                  <p className="font-semibold text-gray-800 text-lg">
                    {profileData.dob ? new Date(profileData.dob).toLocaleDateString() : "Not provided"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <div className="flex items-center space-x-3 mb-8">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#434329" }}
              >
                <span className="text-white font-bold">🎓</span>
              </div>
              <h4 className="text-2xl font-bold text-gray-800">
                Professional Information
              </h4>
            </div>

            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Specialization
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={profileData.specialization}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          specialization: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                      placeholder="Enter specialization"
                    />
                  ) : (
                    <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                      <p className="font-semibold text-gray-800 text-lg">
                        {profileData.specialization}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    License Number
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={profileData.license}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          license: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                      placeholder="Enter license number"
                    />
                  ) : (
                    <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                      <p className="font-semibold text-gray-800 text-lg">
                        {profileData.license || "Not provided"}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Education & Qualifications
                </label>
                {isEditing ? (
                  <textarea
                    value={profileData.education}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        education: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:border-transparent text-gray-800 font-medium transition-all duration-200"
                    rows="3"
                    placeholder="Enter education and qualifications"
                  />
                ) : (
                  <div className="p-6 rounded-xl border border-gray-200 bg-gray-50">
                    <p className="font-semibold text-gray-800 text-lg leading-relaxed">
                      {profileData.education || "Not provided"}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Professional Bio
                </label>
                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                  <p className="font-semibold text-gray-800 text-lg">
                    {profileData.bio}
                  </p>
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

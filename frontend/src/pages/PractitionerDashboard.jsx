import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import DashboardPrac from "../components/DashboardPrac";
import Profileprac from "../components/Profileprac";
import Appointment from "../components/MySessions";
import Records from "../components/Records";
import Notification from "../components/Notification";
import VedaLogo from "../assets/Veda Logo.svg";

const PractitionerDashboard = () => {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [userData, setUserData] = useState(null); // Store complete user data
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch complete user profile from database
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('access_token');
        console.log('🔑 Token exists:', !!token);
        
        if (!token) {
          console.log('❌ No access token found, redirecting to login');
          navigate('/login');
          return;
        }
        
        console.log('📡 Making API call to fetch profile...');
        const response = await fetch('http://127.0.0.1:5000/api/practitioner/profile', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log('📡 Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('📦 Profile data received:', data);
          
          if (data.status === 'success' && data.data?.user) {
            console.log('✅ Setting user data:', data.data.user);
            setUserData(data.data.user);
          } else {
            console.log('❌ Invalid data structure:', data);
            setUserData({ username: 'Practitioner', role: 'practitioner' }); // Fallback
          }
        } else {
          console.log('❌ API response not OK:', response.status);
          const errorText = await response.text();
          console.log('Error response:', errorText);
          
          if (response.status === 401) {
            // Token expired, redirect to login
            localStorage.removeItem('access_token');
            navigate('/login');
            return;
          }
          
          // Set fallback data for other errors
          setUserData({ username: 'Practitioner', role: 'practitioner' });
        }
      } catch (error) {
        console.error('❌ Error fetching user profile:', error);
        setUserData({ username: 'Practitioner', role: 'practitioner' }); // Fallback
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserProfile();
  }, [navigate]);

  const handleLogout = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("Logout button clicked");

    // Clear any stored authentication data
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');

    // Navigate to login page
    try {
      navigate("/login");
    } catch (error) {
      console.error("Navigation error:", error);
      window.location.href = "/login";
    }
  };

  const menuItems = [
    { id: "dashboard", name: "Dashboard" },
    { id: "profile", name: "Profile" },
    { id: "appointment", name: "Appointment" },
    { id: "records", name: "Records" },
    { id: "notification", name: "Notification" },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardPrac user={userData} />; // Pass user data
      case "profile":
        return <Profileprac user={userData} />;
      case "appointment":
        return <Appointment user={userData} />;
      case "records":
        return <Records user={userData} />;
      case "notification":
        return <Notification user={userData} />;
      default:
        return <DashboardPrac user={userData} />;
    }
  };

  // Generate initials from user name
  const getInitials = (name) => {
    if (!name) return "DR";
    return name.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
  };

  // Get display name
  const getDisplayName = () => {
    if (!userData?.username) return "Doctor";
    return userData.username;
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F1E8] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  console.log('🔍 Current user data in render:', userData);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F5F1E8" }}>
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-64 h-64 rounded-full opacity-10 animate-float"
          style={{
            backgroundColor: "#8B4513",
            top: "10%",
            left: "20%",
            animationDelay: "0s",
          }}
        ></div>
        <div
          className="absolute w-32 h-32 rounded-full opacity-10 animate-float"
          style={{
            backgroundColor: "#434329",
            top: "60%",
            left: "80%",
            animationDelay: "2s",
          }}
        ></div>
        <div
          className="absolute w-48 h-48 rounded-full opacity-10 animate-float"
          style={{
            backgroundColor: "#D2691E",
            top: "30%",
            left: "70%",
            animationDelay: "4s",
          }}
        ></div>
        <div
          className="absolute w-24 h-24 rounded-full opacity-10 animate-float"
          style={{
            backgroundColor: "#8B4513",
            top: "80%",
            left: "10%",
            animationDelay: "6s",
          }}
        ></div>
      </div>

      <div className="flex relative z-10">
        {/* Fixed Left Sidebar */}
        <div className="w-72 bg-white shadow-lg fixed left-0 top-0 h-full z-20">
          {/* Veda Logo */}
          <div className="px-8 py-4 border-b border-gray-200 h-20 flex items-center">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <img
                  src={VedaLogo}
                  alt="Veda Logo"
                  className="w-16 h-16"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextElementSibling.style.display = "flex";
                  }}
                />
                <div
                  className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-2xl hidden"
                  style={{ backgroundColor: "#434329" }}
                >
                  V
                </div>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Veda Wellness
                </h2>
                <p className="text-sm text-gray-600">Practitioner Portal</p>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="mt-4">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full text-left px-8 py-4 text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center space-x-3 ${
                  activeSection === item.id
                    ? "border-r-4 bg-gray-50 font-semibold"
                    : ""
                }`}
                style={
                  activeSection === item.id
                    ? {
                        borderRightColor: "#8B4513",
                        backgroundColor: "#F5F1E8",
                      }
                    : {}
                }
              >
                <span className="text-lg">{item.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 ml-72">
          {/* Header - NOW SHOWS REAL USER NAME */}
          <header className="bg-white shadow-sm border-b px-8 py-4 sticky top-0 z-10 h-20 flex items-center">
            <div className="flex justify-between items-center w-full">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Good morning, {getDisplayName()}!
                </h1>
                <p className="text-gray-600">
                  Your today's shift: 8:00 am - 4:00 pm
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                    style={{ backgroundColor: "#8B4513" }}
                  >
                    {getInitials(getDisplayName())}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{getDisplayName()}</p>
                    <p className="text-sm text-gray-600">Practitioner</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-lg text-white font-semibold hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: "#8B4513" }}
                >
                  Logout
                </button>
              </div>
            </div>
          </header>

          {/* Scrollable Content Area */}
          <main className="p-8 overflow-y-auto">{renderContent()}</main>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          33% {
            transform: translateY(-20px) rotate(120deg);
          }
          66% {
            transform: translateY(20px) rotate(240deg);
          }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default PractitionerDashboard;

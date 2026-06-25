import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Dashboard from "../components/Dashboard";
import Profile from "../components/Profile";
import BookAppointment from "../components/BookAppointment";
import History from "../components/History";
import Progress from "../components/Progress";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const PatientDashboard = () => {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const menuItems = [
    { id: "dashboard", name: "Dashboard" },
    { id: "profile", name: "Profile" },
    { id: "book-appointment", name: "Book Appointment" },
    { id: "history", name: "History" },
    { id: "progress", name: "Progress" },
  ];

  // Check authentication and load user data on component mount
  useEffect(() => {
    checkAuthAndLoadUser();
  }, []);

  const checkAuthAndLoadUser = async () => {
    const token = localStorage.getItem('access_token');
    const role = localStorage.getItem('role');

    // Check if user has valid token and correct role
    if (!token || role !== 'patient') {
      localStorage.removeItem('access_token');
      localStorage.removeItem('role');
      navigate('/login');
      return;
    }

    try {
      // Fetch user profile data
      const response = await fetch(`${API_BASE}/api/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok && data.status === 'success') {
        setUser(data.data);
      } else {
        // Token might be expired or invalid
        throw new Error('Failed to fetch user data');
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError('Session expired. Please login again.');
      localStorage.removeItem('access_token');
      localStorage.removeItem('role');
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    // Clear all auth data
    localStorage.removeItem('access_token');
    localStorage.removeItem('role');
    
    // Optional: Call logout API endpoint
    // fetch(`${API_BASE}/api/logout`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` } });
    
    // Redirect to login
    navigate('/login');
  };

  const renderContent = () => {
    // Pass user data to all components
    const props = { user, setUser };
    
    switch (activeSection) {
      case "dashboard":
        return <Dashboard {...props} />;
      case "profile":
        return <Profile {...props} />;
      case "book-appointment":
        return <BookAppointment {...props} />;
      case "history":
        return <History {...props} />;
      case "progress":
        return <Progress {...props} />;
      default:
        return <Dashboard {...props} />;
    }
  };

  // Show loading screen while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F5F1E8" }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#8B4513] mx-auto mb-4"></div>
          <p className="text-[#434329] text-lg font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Show error if something went wrong
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F5F1E8" }}>
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg">
            <p className="font-medium">{error}</p>
            <button
              onClick={() => navigate('/login')}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Get user's first name for display
  const getFirstName = () => {
    return user?.username?.split(' ')[0] || 'Patient';
  };

  // Get user's initials for avatar
  const getUserInitials = () => {
    const name = user?.username || 'P U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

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
          <div className="p-8 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <img
                  src="/src/assets/Veda Logo.svg"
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
                <p className="text-sm text-gray-600">Patient Portal</p>
              </div>
            </div>
          </div>

          {/* User Info Section */}
          <div className="p-6 bg-gradient-to-r from-[#F5F1E8] to-white border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                style={{ backgroundColor: "#8B4513" }}
              >
                {getUserInitials()}
              </div>
              <div>
                <p className="font-semibold text-gray-800">{user?.username}</p>
                <p className="text-sm text-gray-600">ID: #{user?.id || 'P2025-089'}</p>
                {user?.email && (
                  <p className="text-xs text-gray-500">{user.email}</p>
                )}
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

          {/* Logout Button at bottom of sidebar */}
          <div className="absolute bottom-6 left-6 right-6">
            <button
              onClick={handleLogout}
              className="w-full px-4 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Main Content Area with left margin for fixed sidebar */}
        <div className="flex-1 ml-72">
          {/* Header */}
          <header className="bg-white shadow-sm border-b px-8 py-4 sticky top-0 z-10">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Welcome back, {getFirstName()}! 🙏
                </h1>
                <p className="text-gray-600">
                  Your wellness journey continues • Patient ID: #{user?.id || 'P2025-089'}
                </p>
                {user?.role && (
                  <p className="text-sm text-[#8B4513] font-medium capitalize">
                    Role: {user.role} • Joined: {new Date(user?.created_at || Date.now()).toLocaleDateString()}
                  </p>
                )}
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                    style={{ backgroundColor: "#8B4513" }}
                  >
                    {getUserInitials()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{user?.username}</p>
                    <p className="text-sm text-gray-600">
                      {user?.gender ? `${user.gender.charAt(0).toUpperCase()}${user.gender.slice(1)}` : 'Patient'}
                    </p>
                  </div>
                </div>
                <button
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

export default PatientDashboard;

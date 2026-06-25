import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import VedaLogo from "../assets/Veda Logo.svg"; // Adjust path as necessary
import Dashboardadmin from "../components/Dashboardadmin";
import Sessions from "../components/Sessions";
import Patients from "../components/Patients";
import Practitioners from "../components/Practitioners";
// import NotificationAdmin from "../components/NotificationAdmin";
// import Reports from "../components/Reports";

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState("dashboard");
  const navigate = useNavigate();

  const menuItems = [
    { id: "dashboard", name: "Dashboard" },
    { id: "sessions", name: "Sessions" },
    { id: "patients", name: "Patients" },
    { id: "practitioners", name: "Practitioners" },
    { id: "notification", name: "Notification" },
    { id: "reports", name: "Reports" },
  ];

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/login");
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboardadmin />;
      case "sessions":
        return <Sessions />;
      case "patients":
        return <Patients />;
      case "practitioners":
        return <Practitioners />;
      case "notification":
        return <NotificationAdmin />;
      case "reports":
        return <Reports />;
      default:
        return <Dashboardadmin />;
    }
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
        />
        <div
          className="absolute w-32 h-32 rounded-full opacity-10 animate-float"
          style={{
            backgroundColor: "#434329",
            top: "60%",
            left: "80%",
            animationDelay: "2s",
          }}
        />
        <div
          className="absolute w-48 h-48 rounded-full opacity-10 animate-float"
          style={{
            backgroundColor: "#D2691E",
            top: "30%",
            left: "70%",
            animationDelay: "4s",
          }}
        />
        <div
          className="absolute w-24 h-24 rounded-full opacity-10 animate-float"
          style={{
            backgroundColor: "#8B4513",
            top: "80%",
            left: "10%",
            animationDelay: "6s",
          }}
        />
      </div>
      <div className="flex relative z-10">
        {/* Sidebar */}
        <div className="w-72 bg-white shadow-lg fixed left-0 top-0 h-full z-20">
          <div className="px-8 py-4 border-b border-gray-200 h-20 flex items-center">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <img
                  src={VedaLogo}
                  alt="Veda Logo"
                  className="w-16 h-16 object-contain"
                />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Veda</h2>
                <p className="text-sm text-gray-600">Admin Portal</p>
              </div>
            </div>
          </div>
          <nav className="mt-4">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full text-left px-6 py-4 text-gray-700 hover:bg-gray-50 transition-all ${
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
        {/* Main Content */}
        <div className="flex-1 ml-72">
          <header className="bg-white shadow-sm border-b px-8 py-4 sticky top-0 z-10 flex items-center h-20">
            <div className="flex justify-between items-center w-full">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Good morning, Admin
                </h1>
                <p className="text-gray-600">
                  Clinic management overview and controls
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-lg"
                    style={{ backgroundColor: "#434329" }}
                  >
                    AD
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">Admin</p>
                    <p className="text-gray-600">Super Admin</p>
                  </div>
                </div>
                <button
                  className="px-4 py-2 rounded bg-[#8B4513] text-white hover:opacity-90 transition"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </div>
          </header>
          <main className="p-8 overflow-y-auto">{renderContent()}</main>
        </div>
      </div>
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0) rotate(0);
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

export default AdminDashboard;
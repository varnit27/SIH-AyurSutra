import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import VedaLogo from "../assets/Veda Logo.svg";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.status === "success") {
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("userToken", data.access_token);

        if (data.role === "admin") {
          navigate("/AdminDashboard");
        } else if (data.role === "practitioner") {
          navigate("/PractitionerDashboard");
        } else if (data.role === "patient") {
          navigate("/PatientDashboard");
        } else {
          navigate("/PatientDashboard");
        }
      } else {
        setError(data.message || "Login failed. Please try again.");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    localStorage.setItem("userToken", "google-token-456");
    localStorage.setItem(
      "userData",
      JSON.stringify({
        name: "Sarah Johnson",
        role: "patient",
      })
    );
    navigate("/patient");
  };

  return (
    <div className="relative min-h-screen bg-[#F6E9D9] flex items-center justify-center py-6 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute opacity-20"
          style={{
            top: "5%",
            left: "-30%",
            width: "160%",
            height: "400px",
            background: "linear-gradient(45deg, #C45A2A 0%, transparent 70%)",
            borderRadius: "50%",
            animation: "floatWave1 18s ease-in-out infinite",
            transform: "rotate(-15deg)",
          }}
        />
        <div
          className="absolute opacity-15"
          style={{
            top: "20%",
            right: "-40%",
            width: "180%",
            height: "350px",
            background: "linear-gradient(-45deg, #434329 0%, transparent 60%)",
            borderRadius: "50%",
            animation: "floatWave2 22s ease-in-out infinite",
            transform: "rotate(20deg)",
          }}
        />
        <div
          className="absolute opacity-12"
          style={{
            bottom: "15%",
            left: "-25%",
            width: "140%",
            height: "300px",
            background: "linear-gradient(60deg, #8B4513 0%, transparent 80%)",
            borderRadius: "50%",
            animation: "floatWave3 25s ease-in-out infinite",
            transform: "rotate(-25deg)",
          }}
        />
        <div
          className="absolute opacity-18"
          style={{
            bottom: "30%",
            right: "-35%",
            width: "200%",
            height: "280px",
            background: "linear-gradient(-30deg, #228B22 0%, transparent 50%)",
            borderRadius: "50%",
            animation: "floatWave4 20s ease-in-out infinite",
            transform: "rotate(35deg)",
          }}
        />
        <div
          className="absolute opacity-25"
          style={{
            top: "15%",
            right: "15%",
            width: "80px",
            height: "80px",
            animation: "leafFloat1 12s ease-in-out infinite",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-full h-full text-[#8B4513]"
          >
            <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,15.5C2,15.5 2,16.75 3,16.75C3,16.75 3.75,15.5 7,15.5C10.25,15.5 17,8 17,8Z" />
          </svg>
        </div>
        <div
          className="absolute opacity-20"
          style={{
            top: "45%",
            left: "8%",
            width: "60px",
            height: "60px",
            animation: "leafFloat2 15s ease-in-out infinite",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-full h-full text-[#228B22]"
          >
            <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4Z" />
          </svg>
        </div>
        <div
          className="absolute opacity-22"
          style={{
            top: "70%",
            right: "20%",
            width: "70px",
            height: "70px",
            animation: "leafFloat3 18s ease-in-out infinite",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-full h-full text-[#CD853F]"
          >
            <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,15.5C2,15.5 2,16.75 3,16.75C3,16.75 3.75,15.5 7,15.5C10.25,15.5 17,8 17,8Z" />
          </svg>
        </div>
        <div
          className="absolute opacity-18"
          style={{
            bottom: "25%",
            left: "12%",
            width: "50px",
            height: "50px",
            animation: "leafFloat4 14s ease-in-out infinite",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-full h-full text-[#DAA520]"
          >
            <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4Z" />
          </svg>
        </div>
        <div
          className="absolute opacity-15"
          style={{
            top: "25%",
            left: "5%",
            width: "100px",
            height: "100px",
            animation: "symbolRotate1 25s linear infinite",
          }}
        >
          <svg
            viewBox="0 0 100 100"
            fill="currentColor"
            className="w-full h-full text-[#D2691E]"
          >
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              opacity="0.4"
            />
            <circle
              cx="50"
              cy="50"
              r="30"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.3"
            />
            <circle
              cx="50"
              cy="50"
              r="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.2"
            />
            <path
              d="M50,20 L60,40 L50,35 L40,40 Z"
              fill="currentColor"
              opacity="0.3"
            />
            <path
              d="M50,80 L60,60 L50,65 L40,60 Z"
              fill="currentColor"
              opacity="0.3"
            />
          </svg>
        </div>
        <div
          className="absolute opacity-12"
          style={{
            top: "55%",
            right: "8%",
            width: "90px",
            height: "90px",
            animation: "symbolRotate2 30s linear infinite reverse",
          }}
        >
          <svg
            viewBox="0 0 100 100"
            fill="currentColor"
            className="w-full h-full text-[#B8860B]"
          >
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.3"
            />
            <circle
              cx="50"
              cy="50"
              r="25"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.2"
            />
            <circle
              cx="50"
              cy="50"
              r="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.1"
            />
            <path
              d="M20,50 L40,60 L35,50 L40,40 Z"
              fill="currentColor"
              opacity="0.3"
            />
            <path
              d="M80,50 L60,40 L65,50 L60,60 Z"
              fill="currentColor"
              opacity="0.3"
            />
          </svg>
        </div>
        <div
          className="absolute opacity-10"
          style={{
            bottom: "35%",
            left: "25%",
            width: "120px",
            height: "120px",
            animation: "symbolRotate3 35s linear infinite",
          }}
        >
          <svg
            viewBox="0 0 100 100"
            fill="currentColor"
            className="w-full h-full text-[#A0522D]"
          >
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.2"
            />
            <circle
              cx="50"
              cy="50"
              r="35"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.3"
            />
            <circle
              cx="50"
              cy="50"
              r="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.2"
            />
            <circle cx="50" cy="50" r="8" fill="currentColor" opacity="0.1" />
          </svg>
        </div>
        <div
          className="absolute opacity-8"
          style={{
            top: "35%",
            left: "30%",
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            backgroundColor: "#8B4513",
            animation: "particleFloat1 20s ease-in-out infinite",
          }}
        />
        <div
          className="absolute opacity-6"
          style={{
            top: "60%",
            right: "35%",
            width: "15px",
            height: "15px",
            borderRadius: "50%",
            backgroundColor: "#228B22",
            animation: "particleFloat2 16s ease-in-out infinite",
          }}
        />
        <div
          className="absolute opacity-10"
          style={{
            bottom: "45%",
            left: "45%",
            width: "25px",
            height: "25px",
            borderRadius: "50%",
            backgroundColor: "#D2691E",
            animation: "particleFloat3 24s ease-in-out infinite",
          }}
        />
      </div>
      <div
        className="relative w-1/2 min-w-[600px] bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden z-10"
        style={{ minHeight: "700px" }}
      >
        <div
          className="p-8 flex flex-col justify-center"
          style={{ minHeight: "700px" }}
        >
          <div className="absolute top-6 left-6">
            <Link
              to="/"
              className="flex items-center gap-2 text-[#434329] hover:text-[#C45A2A] transition-colors font-medium"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Home
            </Link>
          </div>
          <div className="mb-6 flex justify-center">
            <Link to="/">
              <img
                src={VedaLogo}
                alt="AyurSutra Logo"
                className="w-32 h-32 object-contain hover:scale-105 transition-transform cursor-pointer"
              />
            </Link>
          </div>
          <h1 className="text-5xl font-bold text-[#434329] text-center mb-4">
            Welcome Back!
          </h1>
          <p className="text-gray-600 text-center mb-8 text-lg">
            Please fill the information to access your account
          </p>
          <form onSubmit={handleSubmit} className="space-y-6 mb-8">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
              required
              disabled={isLoading}
            />
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:border-[#434329] focus:ring-2 focus:ring-[#434329]/20 transition-all text-base"
              required
              disabled={isLoading}
            />
            <button
              type="submit"
              className="w-full bg-[#C45A2A] hover:bg-[#a54e25] text-white font-semibold py-4 rounded-xl transition-all duration-200 hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin h-5 w-5 mr-2 text-white"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Signing In...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
          
          <div className="text-center space-y-4">
            <div>
              <a
                href="#forgot"
                className="text-[#C45A2A] hover:text-[#a54e25] text-sm font-medium hover:underline transition-colors"
              >
                Forgot your password?
              </a>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <p className="text-gray-600 text-sm">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="text-[#C45A2A] hover:text-[#a54e25] font-semibold hover:underline transition-colors"
                >
                  Create Account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes floatWave1 {
          0%,
          100% {
            transform: translateY(0px) rotate(-15deg) scale(1);
          }
          50% {
            transform: translateY(-50px) rotate(-10deg) scale(1.05);
          }
        }
        @keyframes floatWave2 {
          0%,
          100% {
            transform: translateY(0px) rotate(20deg) scale(1);
          }
          50% {
            transform: translateY(40px) rotate(25deg) scale(1.08);
          }
        }
        @keyframes floatWave3 {
          0%,
          100% {
            transform: translateY(0px) rotate(-25deg) scale(1);
          }
          50% {
            transform: translateY(-30px) rotate(-20deg) scale(1.03);
          }
        }
        @keyframes floatWave4 {
          0%,
          100% {
            transform: translateY(0px) rotate(35deg) scale(1);
          }
          50% {
            transform: translateY(45px) rotate(40deg) scale(1.06);
          }
        }
        @keyframes leafFloat1 {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg) scale(1);
          }
          33% {
            transform: translateY(-25px) rotate(10deg) scale(1.1);
          }
          66% {
            transform: translateY(15px) rotate(-5deg) scale(0.9);
          }
        }
        @keyframes leafFloat2 {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg) scale(1);
          }
          50% {
            transform: translateY(-35px) rotate(15deg) scale(1.15);
          }
        }
        @keyframes leafFloat3 {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg) scale(1);
          }
          25% {
            transform: translateY(-20px) rotate(-8deg) scale(1.05);
          }
          75% {
            transform: translateY(25px) rotate(12deg) scale(0.95);
          }
        }
        @keyframes leafFloat4 {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg) scale(1);
          }
          40% {
            transform: translateY(-15px) rotate(6deg) scale(1.08);
          }
          80% {
            transform: translateY(20px) rotate(-10deg) scale(0.92);
          }
        }
        @keyframes symbolRotate1 {
          0% {
            transform: rotate(0deg) scale(1);
          }
          25% {
            transform: rotate(90deg) scale(1.1);
          }
          50% {
            transform: rotate(180deg) scale(1.2);
          }
          75% {
            transform: rotate(270deg) scale(1.1);
          }
          100% {
            transform: rotate(360deg) scale(1);
          }
        }
        @keyframes symbolRotate2 {
          0% {
            transform: rotate(0deg) scale(1) translateX(0);
          }
          50% {
            transform: rotate(180deg) scale(1.15) translateX(10px);
          }
          100% {
            transform: rotate(360deg) scale(1) translateX(0);
          }
        }
        @keyframes symbolRotate3 {
          0% {
            transform: rotate(0deg) scale(1) translateY(0);
          }
          33% {
            transform: rotate(120deg) scale(1.05) translateY(-5px);
          }
          66% {
            transform: rotate(240deg) scale(1.1) translateY(5px);
          }
          100% {
            transform: rotate(360deg) scale(1) translateY(0);
          }
        }
        @keyframes particleFloat1 {
          0%,
          100% {
            transform: translateY(0px) translateX(0px) scale(1);
          }
          25% {
            transform: translateY(-30px) translateX(20px) scale(1.2);
          }
          50% {
            transform: translateY(-10px) translateX(-15px) scale(0.8);
          }
          75% {
            transform: translateY(-40px) translateX(10px) scale(1.1);
          }
        }
        @keyframes particleFloat2 {
          0%,
          100% {
            transform: translateY(0px) translateX(0px) scale(1);
          }
          50% {
            transform: translateY(-45px) translateX(-25px) scale(1.3);
          }
        }
        @keyframes particleFloat3 {
          0%,
          100% {
            transform: translateY(0px) translateX(0px) scale(1);
          }
          20% {
            transform: translateY(-20px) translateX(15px) scale(1.1);
          }
          40% {
            transform: translateY(-35px) translateX(-10px) scale(0.9);
          }
          60% {
            transform: translateY(-15px) translateX(25px) scale(1.2);
          }
          80% {
            transform: translateY(-50px) translateX(-5px) scale(0.85);
          }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;

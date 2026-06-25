import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import Register from "./pages/Register";
import PatientDashboard from "./pages/PatientDashboard";
import PractitionerDashboard from "./pages/PractitionerDashboard";
import Home from "./pages/Home";
import AboutUs from "./pages/AboutUs";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default route */}
        <Route path="/AdminDashboard" element={<AdminDashboard />} />
        <Route path="/Login" element={<Login />} />
        <Route path="/Register" element={<Register />} />
        <Route path="/PatientDashboard" element={<PatientDashboard />} />
        <Route path="/PractitionerDashboard" element={<PractitionerDashboard />} />
        <Route path="/" element={<Home />} />
        <Route path="/About" element={<AboutUs />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;

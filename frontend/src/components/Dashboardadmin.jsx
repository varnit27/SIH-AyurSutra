import React from "react";

const upcomingSessions = [
  {
    patient: "Sarah Johnson",
    treatment: "Vamana",
    time: "09:00 AM",
    status: "confirmed",
  },
  {
    patient: "Mike Chen",
    treatment: "Nasya",
    time: "11:30 AM",
    status: "pending",
  },
  {
    patient: "Emma Wilson",
    treatment: "Virechana",
    time: "02:00 PM",
    status: "confirmed",
  },
  {
    patient: "David Brown",
    treatment: "Raktamokshana",
    time: "04:30 PM",
    status: "upcoming",
  },
];

const statusStyle = (status) => {
  if (status === "confirmed") return "bg-green-100 text-green-700";
  if (status === "pending" || status === "upcoming")
    return "bg-orange-100 text-orange-700";
  return "bg-gray-100 text-gray-600";
};

const Dashboardadmin = () => (
  <div className="max-w-7xl mx-auto p-6 bg-[#F5F1E8] min-h-screen">
    <h2 className="text-2xl font-bold text-gray-800 mb-8">Dashboard</h2>

    {/* Summary Metrics */}
    <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-6 mb-8">
      <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col">
        <div className="text-sm font-medium text-gray-600 mb-1">
          Total Appointments
        </div>
        <div className="text-3xl font-bold" style={{ color: "#8B4513" }}>
          178
        </div>
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col">
        <div className="text-sm font-medium text-gray-600 mb-1">Completed</div>
        <div className="text-3xl font-bold" style={{ color: "#434329" }}>
          120
        </div>
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col">
        <div className="text-sm font-medium text-gray-600 mb-1">Ongoing</div>
        <div className="text-3xl font-bold" style={{ color: "#D2691E" }}>
          30
        </div>
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col">
        <div className="text-sm font-medium text-gray-600 mb-1">Upcoming</div>
        <div className="text-3xl font-bold" style={{ color: "#D2691E" }}>
          15
        </div>
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col">
        <div className="text-sm font-medium text-gray-600 mb-1">Cancelled</div>
        <div className="text-3xl font-bold" style={{ color: "#D2691E" }}>
          13
        </div>
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col">
        <div className="text-sm font-medium text-gray-600 mb-1">
          Patients Booked Today
        </div>
        <div className="text-3xl font-bold" style={{ color: "#8B4513" }}>
          34
        </div>
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col">
        <div className="text-sm font-medium text-gray-600 mb-1">
          Practitioners Active
        </div>
        <div className="text-3xl font-bold" style={{ color: "#434329" }}>
          8
        </div>
      </div>
    </div>

    {/* Upcoming Sessions Preview */}
    <div className="bg-white rounded-xl p-6 shadow-sm mb-10">
      <h3 className="text-2xl font-bold text-gray-800 mb-6">
        Upcoming Sessions Preview
      </h3>
      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
        {upcomingSessions.map((sess, i) => (
          <div
            key={i}
            className="flex flex-col gap-1 bg-[#F5F1E8] rounded-lg px-4 py-6 border border-gray-100 shadow-sm hover:shadow transition-all"
          >
            <div className="flex items-center gap-3 mb-1">
              <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center text-lg font-bold rounded-full bg-[#8B4513] text-white">
                {sess.patient
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div>
                <div className="font-semibold text-lg text-[#23283A]">
                  {sess.patient}
                </div>
                <div className="text-sm text-gray-500">{sess.treatment}</div>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[#434329] font-semibold text-lg">
                {sess.time}
              </span>
              <span
                className={`ml-2 px-3 py-1 rounded-full text-xs font-bold capitalize ${statusStyle(
                  sess.status
                )}`}
              >
                {sess.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Charts and Recent Patients */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="text-md font-semibold text-gray-600 mb-3">
          Weekly Session Trends
        </div>
        <div className="h-56 flex justify-center items-center text-gray-300 font-semibold">
          [Session Line Chart]
        </div>
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="text-md font-semibold text-gray-600 mb-3">
          Monthly Patient Distribution
        </div>
        <div className="h-56 flex justify-center items-center text-gray-300 font-semibold">
          [Patient Bar Chart]
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="text-md font-semibold text-gray-600 mb-3">
          Treatment Types Distribution
        </div>
        <div className="h-56 flex justify-center items-center text-gray-300 font-semibold">
          [Donut Chart]
        </div>
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-md font-semibold text-gray-600 mb-3">
          Recent Patients
        </h3>
        <table className="w-full table-auto mt-2 border-collapse border border-gray-300">
          <thead className="bg-[#F5F1E8]">
            <tr>
              <th className="px-2 py-1 text-left font-medium border border-gray-300">
                Patient
              </th>
              <th className="px-2 py-1 text-left font-medium border border-gray-300">
                Treatment
              </th>
              <th className="px-2 py-1 text-left font-medium border border-gray-300">
                Practitioner
              </th>
              <th className="px-2 py-1 text-left font-medium border border-gray-300">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-300">
              <td className="px-2 py-1">John Doe</td>
              <td className="px-2 py-1">Vamana</td>
              <td className="px-2 py-1">Dr. Smith</td>
              <td className="px-2 py-1">
                <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700 font-semibold">
                  Completed
                </span>
              </td>
            </tr>
            <tr className="border-b border-gray-300">
              <td className="px-2 py-1">Sarah Wilson</td>
              <td className="px-2 py-1">Virechana</td>
              <td className="px-2 py-1">Dr. Johnson</td>
              <td className="px-2 py-1">
                <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800 font-semibold">
                  In Progress
                </span>
              </td>
            </tr>
            <tr>
              <td className="px-2 py-1">Mike Chen</td>
              <td className="px-2 py-1">Virechana</td>
              <td className="px-2 py-1">Dr. Williams</td>
              <td className="px-2 py-1">
                <span className="px-2 py-1 rounded-full text-xs bg-orange-100 text-orange-800 font-semibold">
                  Scheduled
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default Dashboardadmin;
import React from "react";

const practitioners = [
  {
    name: "Dr. Sarah Smith",
    type: "Vamana",
    patients: 15,
    rating: "4.8",
    status: "Available",
    color: "#8B4513",
    initial: "S",
  },
  {
    name: "Dr. John Johnson",
    type: "Virechana",
    patients: 12,
    rating: "4.7",
    status: "Busy",
    color: "#D2691E",
    initial: "J",
  },
  {
    name: "Dr. Lisa Williams",
    type: "Basti",
    patients: 18,
    rating: "4.9",
    status: "Available",
    color: "#434329",
    initial: "L",
  },
];

const statusColor = (status) =>
  status === "Available"
    ? "bg-green-50 text-green-700 border-green-300"
    : "bg-red-50 text-red-700 border-red-300";

const Practitioners = () => (
  <div className="max-w-7xl mx-auto p-6 bg-[#F5F1E8] min-h-screen">
    <h2 className="text-2xl font-bold text-gray-800 mb-6">
      Practitioners Management
    </h2>
    <div className="flex flex-wrap gap-6">
      {practitioners.map((pr) => (
        <div
          key={pr.name}
          className="bg-white rounded-xl border border-gray-200 flex-1 min-w-[340px] max-w-md shadow p-6"
        >
          <div className="flex items-center">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-2xl mr-4"
              style={{ backgroundColor: pr.color }}
            >
              {pr.initial}
            </div>
            <div>
              <div className="text-lg font-bold text-gray-800">{pr.name}</div>
              <div className="text-sm text-gray-500">{pr.type}</div>
            </div>
          </div>
          <div className="flex items-center mt-4 mb-2 text-sm">
            <div className="mr-6">
              <span className="font-semibold text-gray-700">Patients:</span>{" "}
              {pr.patients}
            </div>
            <div>
              <span className="font-semibold text-gray-700">Rating:</span>{" "}
              <span className="font-bold" style={{ color: "#D2691E" }}>
                {pr.rating}
              </span>
            </div>
          </div>
          <div className="flex justify-between items-end text-sm">
            <div>
              <span className="font-semibold text-gray-700">Status:</span>{" "}
              <span
                className={`inline-block px-3 py-1 font-semibold rounded-full border ${statusColor(
                  pr.status
                )}`}
              >
                {pr.status}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default Practitioners;
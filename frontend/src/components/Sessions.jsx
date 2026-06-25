import React, { useState } from "react";

const theme = {
  orange: "#D2691E",
  brown: "#8B4513",
  olive: "#434329",
  gold: "#F4A300",
  bg: "#F5F1E8",
};

const statCardColors = [theme.orange, theme.brown, theme.olive, theme.gold];

const Sessions = () => {
  const [view, setView] = useState("Month");

  // Dummy session numbers for the calendar
  const monthDays = [
    [31, null, null, null, null, null, null], // prior month fill
    [1, 2, 3, 4, 5, 6, 7], // first week
  ];
  const monthBadges = {
    1: 7,
    3: 3,
    6: 8,
  };

  const weekData = [
    { day: "Mon", date: "1", sessions: 7, color: theme.brown },
    { day: "Tue", date: "2", sessions: 0 },
    { day: "Wed", date: "3", sessions: 3, color: theme.orange },
    { day: "Thu", date: "4", sessions: 0 },
    { day: "Fri", date: "5", sessions: 0 },
    { day: "Sat", date: "6", sessions: 8, color: theme.olive },
    { day: "Sun", date: "7", sessions: 0 },
  ];

  // Basic day view sample
  const todayView = [
    { slot: "09:00–10:00", count: 2, color: theme.brown },
    { slot: "10:00–11:00", count: 1, color: theme.orange },
    { slot: "11:00–12:00", count: 0 },
    { slot: "12:00–13:00", count: 3, color: theme.olive },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 bg-[#F5F1E8] min-h-screen">
      {/* Session Controls */}
      <div className="bg-white rounded-xl shadow-sm p-6 flex flex-wrap items-center justify-between mb-8">
        <div className="flex gap-2">
          <button
            className={`px-6 py-2 rounded-xl font-semibold text-base transition
              ${
                view === "Month"
                  ? "bg-[#D2691E] text-white"
                  : "border-[3px] border-[#D2691E] text-[#D2691E] bg-white"
              }
            `}
            onClick={() => setView("Month")}
          >
            Month
          </button>
          <button
            className={`px-6 py-2 rounded-xl font-semibold text-base transition
              ${
                view === "Week"
                  ? "bg-[#8B4513] text-white"
                  : "border-[3px] border-[#8B4513] text-[#8B4513] bg-white"
              }
            `}
            onClick={() => setView("Week")}
          >
            Week
          </button>
          <button
            className={`px-6 py-2 rounded-xl font-semibold text-base transition
              ${
                view === "Day"
                  ? "bg-[#434329] text-white"
                  : "border-[3px] border-[#434329] text-[#434329] bg-white"
              }
            `}
            onClick={() => setView("Day")}
          >
            Day
          </button>
        </div>
        <button className="px-7 py-2 rounded-xl bg-[#8B4513] text-white font-semibold text-base hover:bg-[#6e360e] transition">
          Add Session
        </button>
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
        <div className="text-center text-lg font-semibold text-gray-700 mb-3">
          September 2025
        </div>

        {view === "Month" && (
          <table className="w-full text-center border-separate border-spacing-0">
            <thead>
              <tr style={{ backgroundColor: "#F5F1E8" }}>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <th className="py-2 text-lg font-bold" key={d}>
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-5 text-gray-300 font-bold">31</td>
                <td className="py-5 font-semibold">
                  1{" "}
                  {monthBadges[1] ? (
                    <span
                      className="inline-block ml-2 px-3 py-1 text-white rounded-full text-md font-bold"
                      style={{ background: theme.brown }}
                    >
                      {monthBadges[1]}
                    </span>
                  ) : null}
                </td>
                <td className="py-5 font-semibold">2</td>
                <td className="py-5 font-semibold">
                  3{" "}
                  {monthBadges[3] ? (
                    <span
                      className="inline-block ml-2 px-3 py-1 text-white rounded-full text-md font-bold"
                      style={{ background: theme.orange }}
                    >
                      {monthBadges[3]}
                    </span>
                  ) : null}
                </td>
                <td className="py-5 font-semibold">4</td>
                <td className="py-5 font-semibold">5</td>
                <td className="py-5 font-semibold">
                  6{" "}
                  {monthBadges[6] ? (
                    <span
                      className="inline-block ml-2 px-3 py-1 text-white rounded-full text-md font-bold"
                      style={{ background: theme.olive }}
                    >
                      {monthBadges[6]}
                    </span>
                  ) : null}
                </td>
              </tr>
            </tbody>
          </table>
        )}

        {view === "Week" && (
          <div className="flex items-center justify-between px-6 py-6">
            {weekData.map((w) => (
              <div
                key={w.day}
                className="flex flex-col items-center min-w-[50px]"
              >
                <span className="text-md font-semibold mb-1">{w.day}</span>
                <span className="text-lg font-bold mb-2">{w.date}</span>
                {w.sessions ? (
                  <span
                    className="inline-block px-3 py-1 text-white rounded-full text-md font-bold"
                    style={{ background: w.color || theme.brown }}
                  >
                    {w.sessions}
                  </span>
                ) : (
                  <span className="inline-block px-3 py-1 text-xs text-gray-400">
                    0
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {view === "Day" && (
          <div className="w-full flex flex-col gap-4 items-center pt-4">
            {todayView.map((slot, i) => (
              <div
                key={slot.slot}
                className="w-full max-w-lg mx-auto rounded-xl flex justify-between items-center px-6 py-3"
                style={{
                  border: `2px solid ${slot.color || "#E5E4DF"}`,
                  background: slot.count > 0 ? "#fcf7f2" : "#fff",
                }}
              >
                <span className={`text-lg font-semibold text-[#434329]`}>
                  {slot.slot}
                </span>
                <span
                  className={`text-lg font-bold rounded-full px-4 py-1 ${
                    slot.count ? "text-white" : "text-gray-400"
                  }`}
                  style={{
                    background: slot.count
                      ? slot.color || theme.olive
                      : "#f3f3f2",
                  }}
                >
                  {slot.count}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="text-sm text-right pr-2 pt-3 text-gray-400">
          Current view: {view}
        </div>
      </div>

      {/* Stats Cards - solid theme colors */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-8">
        <div
          className="rounded-2xl p-9 shadow-lg text-white flex flex-col justify-center"
          style={{ background: theme.orange }}
        >
          <div className="text-3xl font-bold mb-3">8</div>
          <div className="text-2xl font-bold mb-1">Today's Sessions</div>
          <div className="text-lg font-normal">5 completed, 3 upcoming</div>
        </div>
        <div
          className="rounded-2xl p-9 shadow-lg text-white flex flex-col justify-center"
          style={{ background: theme.brown }}
        >
          <div className="text-3xl font-bold mb-3">42</div>
          <div className="text-2xl font-bold mb-1">This Week</div>
          <div className="text-lg font-normal">36 completed, 6 remaining</div>
        </div>
        <div
          className="rounded-2xl p-9 shadow-lg text-white flex flex-col justify-center"
          style={{ background: theme.olive }}
        >
          <div className="text-3xl font-bold mb-3">8</div>
          <div className="text-2xl font-bold mb-1">Active Practitioners</div>
          <div className="text-lg font-normal">All available today</div>
        </div>
        <div
          className="rounded-2xl p-9 shadow-lg text-white flex flex-col justify-center"
          style={{ background: theme.gold }}
        >
          <div className="text-3xl font-bold mb-3">85%</div>
          <div className="text-2xl font-bold mb-1">Room Utilization</div>
          <div className="text-lg font-normal">Above average</div>
        </div>
      </div>
    </div>
  );
};

export default Sessions;
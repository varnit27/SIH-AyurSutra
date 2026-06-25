import React, { useState } from "react";

const Notification = () => {
  const [filter, setFilter] = useState("all");

  const notifications = [
    {
      id: 1,
      type: "appointment",
      title: "New Appointment Request",
      message:
        "Sarah Johnson has requested a Vamana session for Sep 25, 2025 at 10:00 AM",
      time: "5 minutes ago",
      read: false,
      priority: "high",
    },
    {
      id: 2,
      type: "reminder",
      title: "Session Reminder",
      message: "Mike Chen's Basti session starts in 30 minutes (11:30 AM)",
      time: "25 minutes ago",
      read: false,
      priority: "medium",
    },
    {
      id: 3,
      type: "system",
      title: "Patient Record Updated",
      message: "Emma Wilson's treatment plan has been marked as completed",
      time: "1 hour ago",
      read: true,
      priority: "low",
    },
    {
      id: 4,
      type: "feedback",
      title: "New Patient Feedback",
      message: "David Brown rated his consultation session 5/5 stars",
      time: "2 hours ago",
      read: true,
      priority: "low",
    },
    {
      id: 5,
      type: "appointment",
      title: "Appointment Cancelled",
      message:
        "Lisa Anderson has cancelled her appointment scheduled for today at 3:00 PM",
      time: "3 hours ago",
      read: false,
      priority: "medium",
    },
    {
      id: 6,
      type: "reminder",
      title: "Treatment Plan Review",
      message: "Anna Taylor's 4-week treatment plan is due for review",
      time: "1 day ago",
      read: true,
      priority: "medium",
    },
  ];

  const getTypeColor = (type) => {
    switch (type) {
      case "appointment":
        return "#434329";
      case "reminder":
        return "#D2691E";
      case "system":
        return "#8B4513";
      case "feedback":
        return "#228B22";
      default:
        return "#6B7280";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "#DC2626";
      case "medium":
        return "#D2691E";
      case "low":
        return "#434329";
      default:
        return "#6B7280";
    }
  };

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "all") return true;
    if (filter === "unread") return !notification.read;
    return notification.type === filter;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Notifications</h2>
          <p className="text-gray-600">{unreadCount} unread notifications</p>
        </div>
        <button
          className="px-4 py-2 rounded-lg font-medium text-white"
          style={{ backgroundColor: "#434329" }}
        >
          Mark All as Read
        </button>
      </div>

      {/* Notification Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            Total Today
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#434329" }}>
            12
          </p>
          <p className="text-sm text-gray-500">All notifications</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            Appointments
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#8B4513" }}>
            5
          </p>
          <p className="text-sm text-gray-500">Booking related</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Reminders</h3>
          <p className="text-3xl font-bold" style={{ color: "#D2691E" }}>
            4
          </p>
          <p className="text-sm text-gray-500">Session reminders</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            High Priority
          </h3>
          <p className="text-3xl font-bold" style={{ color: "#DC2626" }}>
            2
          </p>
          <p className="text-sm text-gray-500">Urgent actions</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap space-x-1 mb-6">
        {["all", "unread", "appointment", "reminder", "system", "feedback"].map(
          (filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                filter === filterType
                  ? "text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
              style={
                filter === filterType ? { backgroundColor: "#8B4513" } : {}
              }
            >
              {filterType === "all" ? "All" : filterType}
              {filterType === "unread" && ` (${unreadCount})`}
            </button>
          )
        )}
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-200">
          {filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-6 hover:bg-gray-50 transition-colors ${
                !notification.read ? "bg-blue-50" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: getTypeColor(notification.type),
                      }}
                    ></div>
                    <h4
                      className={`font-semibold ${
                        !notification.read ? "text-gray-900" : "text-gray-700"
                      }`}
                    >
                      {notification.title}
                    </h4>
                    <span
                      className="px-2 py-1 rounded-full text-xs font-semibold text-white"
                      style={{
                        backgroundColor: getPriorityColor(
                          notification.priority
                        ),
                      }}
                    >
                      {notification.priority}
                    </span>
                    {!notification.read && (
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    )}
                  </div>
                  <p className="text-gray-600 mb-2">{notification.message}</p>
                  <p className="text-sm text-gray-500">{notification.time}</p>
                </div>
                <div className="flex space-x-2 ml-4">
                  {!notification.read && (
                    <button
                      className="px-3 py-1 text-sm font-medium rounded-lg text-white"
                      style={{ backgroundColor: "#434329" }}
                    >
                      Mark Read
                    </button>
                  )}
                  <button className="px-3 py-1 text-sm font-medium rounded-lg border border-gray-300 text-gray-700">
                    Action
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {filteredNotifications.length === 0 && (
        <div className="bg-white rounded-xl p-12 shadow-sm text-center">
          <div
            className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: "#F5F1E8" }}
          >
            <div
              className="w-8 h-8 rounded-full"
              style={{ backgroundColor: "#8B4513" }}
            ></div>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            No notifications found
          </h3>
          <p className="text-gray-600">
            There are no notifications matching your current filter.
          </p>
        </div>
      )}

      {/* Notification Settings */}
      <div className="mt-8 bg-white rounded-xl p-8 shadow-sm">
        <h3 className="text-xl font-bold text-gray-800 mb-6">
          Notification Preferences
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">
                  Appointment Requests
                </p>
                <p className="text-sm text-gray-600">
                  Get notified of new appointment requests
                </p>
              </div>
              <div
                className="w-12 h-6 rounded-full cursor-pointer"
                style={{ backgroundColor: "#434329" }}
              >
                <div className="w-5 h-5 rounded-full bg-white mt-0.5 ml-6 transition-all"></div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">Session Reminders</p>
                <p className="text-sm text-gray-600">
                  Reminders before scheduled sessions
                </p>
              </div>
              <div
                className="w-12 h-6 rounded-full cursor-pointer"
                style={{ backgroundColor: "#434329" }}
              >
                <div className="w-5 h-5 rounded-full bg-white mt-0.5 ml-6 transition-all"></div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">Patient Feedback</p>
                <p className="text-sm text-gray-600">
                  Notifications for patient reviews
                </p>
              </div>
              <div className="w-12 h-6 bg-gray-300 rounded-full cursor-pointer">
                <div className="w-5 h-5 rounded-full bg-white mt-0.5 ml-0.5 transition-all"></div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">System Updates</p>
                <p className="text-sm text-gray-600">
                  Important system notifications
                </p>
              </div>
              <div
                className="w-12 h-6 rounded-full cursor-pointer"
                style={{ backgroundColor: "#434329" }}
              >
                <div className="w-5 h-5 rounded-full bg-white mt-0.5 ml-6 transition-all"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notification;
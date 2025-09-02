"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Bell, Mail, MessageSquare, Phone } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import toast from "react-hot-toast";

const NotificationsPage = () => {
  const { data: session } = useSession();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "email",
    option: "to",
    contact: "",
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/notifications`,
        {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            "Content-Type": "application/json", // You can add more headers if needed
          },
        }
      );
      const data = await response.json();
      setNotifications(data?.data || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSaveNotification = async () => {
    if (formData.name.trim().length < 3) {
      toast.error("Please enter a valid name with at least 3 characters.");
      return;
    }

    if (formData.type === "email") {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(formData.contact)) {
        toast.error("Please enter a valid email address.");
        return;
      }
    } else {
      const phonePattern = /^[0-9]{10}$/;
      if (!phonePattern.test(formData.contact)) {
        toast.error("Please enter a valid 10-digit phone number.");
        return;
      }
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/notifications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          credentials: "include",
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Notification created successfully.");
        setIsModalOpen(false);
        setFormData({ name: "", type: "email", option: "to", contact: "" });
        fetchNotifications(); // Refresh the list
      } else {
        toast.error(result.err || "Error creating notification.");
      }
    } catch (error) {
      console.error("Error creating notification:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  const getTypeIcon = (type) => {
    switch (type.toLowerCase()) {
      case "email":
        return <Mail className="w-4 h-4" />;
      case "whatsapp":
        return <MessageSquare className="w-4 h-4" />;
      case "sms":
        return <Phone className="w-4 h-4" />;
      default:
        return null;
    }
  };

  if (loading) return <p className="text-center mt-5">Loading...</p>;

  return (
    <Card className="w-full mx-auto">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-2xl font-bold flex items-center gap-2">
          <Bell className="w-6 h-6" />
          Notifications
        </CardTitle>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2"
        >
          Add Notification
        </button>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="py-3 px-4 text-left font-medium text-gray-600">
                  Name
                </th>
                <th className="py-3 px-4 text-left font-medium text-gray-600">
                  Type
                </th>
                <th className="py-3 px-4 text-left font-medium text-gray-600">
                  Option
                </th>
                <th className="py-3 px-4 text-left font-medium text-gray-600">
                  Contact
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <tr key={notification.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">{notification.name}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(notification.type)}
                        <span className="capitalize">{notification.type}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="uppercase text-sm font-medium">
                        {notification.option}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {notification.contact}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-500">
                    No notifications found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Notification</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="name">
                Name
              </label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter name"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="type">
                  Type
                </label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="sms">SMS</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="option">
                  Option
                </label>
                <select
                  id="option"
                  value={formData.option}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="to">To</option>
                  <option value="cc">Cc</option>
                  <option value="bcc">Bcc</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="contact">
                Contact
              </label>
              <input
                type="email"
                id="contact"
                value={formData.contact}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter contact information"
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveNotification}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default NotificationsPage;

"use client";

import { useState, useEffect } from "react";
import ConfirmModal from "@/components/ConfirmModal";
import { IoPersonAdd } from "react-icons/io5";
import { AiFillEdit } from "react-icons/ai";
import { RiDeleteBinFill } from "react-icons/ri";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { useSession } from "next-auth/react";

export default function DashboardPage() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [lastPage, setLastPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [searchQuery, setSearchQuery] = useState(""); // Track search input
  const [isSearching, setIsSearching] = useState(false);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");

  const { data: session, status } = useSession();

  console.log("Client  Session Data:", session);

  // Debounce effect - updates `debouncedSearchQuery` 500ms after user stops typing
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(handler); // Cleanup timeout on unmount or new input
  }, [searchQuery]);

  // Fetch users when role, page, or debouncedSearchQuery changes
  useEffect(() => {
    async function fetchUsers() {
      if (!session) return; // Wait for session to load

      try {
        let url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard?page=${page}&limit=${limit}&role=${role}`;

        if (debouncedSearchQuery.trim() !== "") {
          url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/search?query=${debouncedSearchQuery}`;
        }

        const res = await fetch(url, {
          method: "GET", // Explicitly specify method (optional, GET is default)
          headers: {
            "Content-Type": "application/json", // Optional, if backend expects JSON
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          credentials: "include", // Still include cookies if needed
        });

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        console.log("Fetched Data:", data); // Debug response

        setUsers(data.data || []);
        setLastPage(data.lastPage || 1);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    }

    fetchUsers();
  }, [page, role, debouncedSearchQuery, session]);
  console.log(users, "users");

  // Open the modal and set selected user ID
  const handleDeleteClick = (userId) => {
    setSelectedUserId(userId);
    setIsModalOpen(true);
  };

  // Delete user function
  const deleteUser = async () => {
    if (!selectedUserId || !session) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/user/delete/${selectedUserId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json", // Optional, if backend expects JSON
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          credentials: "include", // Optional: include cookies if still needed
        }
      );

      if (!res.ok) {
        const errorData = await res.json();
        toast.error("Failed to delete user");
        throw new Error(errorData.err || "Failed to delete user");
      }

      toast.success("User deleted");

      // Remove deleted user from the UI only if the request was successful
      setUsers((prevUsers) =>
        prevUsers.filter((user) => user.id !== selectedUserId)
      );
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Error deleting user");
    } finally {
      setIsModalOpen(false);
      setSelectedUserId(null);
    }
  };

  return (
    <div className=" mx-auto">
      <h1 className="text-3xl font-[600] text-gray-900 mb-6">Users List</h1>

      <div className="filter-box relative z-[2] rounded-xl  p-6 mb-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex">
            <Input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 border-gray-300 focus:ring-blue-500 focus:border-blue-500 mr-6"
            />
            <select
              className="w-48 bg-white border border-gray-300 text-gray-700 py-2 px-4 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="user">User</option>
              <option value="member">Member</option>
              <option value="author">Author</option>
            </select>
          </div>
          <a
            href="/admin/dashboard/user/create"
            className="bg-[#000] hover:bg-[#fff] border-[#ededed] border-1 text-white hover:text-[#000] py-2 px-6 rounded-lg flex items-center transition-all duration-200 shadow-sm"
          >
            <IoPersonAdd className="mr-2 h-5 w-5" /> Add User
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className=" border-b border-gray-200">
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600">
                  Profile
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600">
                  Name
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600">
                  Email
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600">
                  Phone
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600">
                  Bio
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600">
                  Role
                </th>
                <th className="py-4 px-6 text-left text-sm font-semibold text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <td className="py-4 px-6">
                    <div className="h-10 w-10 rounded-full bg-[#fff] flex items-center justify-center text-[#000] font-medium shadow-sm">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-800 font-medium">
                    {user.name}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    {user.email}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    {user.phone || "N/A"}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    {user.bio || "N/A"}
                  </td>
                  <td className="py-4 px-6">
                    <span className="px-3 py-1 text-sm rounded-full bg-[#ededed] text-[#272727] border-[#b6b4b4] border font-medium">
                      {user.role}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex space-x-3">
                      <a
                        href={`/admin/dashboard/user/update/${user.id}`}
                        className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors duration-200"
                      >
                        <AiFillEdit className="mr-1.5 h-4 w-4" /> Edit
                      </a>
                      <button
                        onClick={() => handleDeleteClick(user.id)}
                        className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-[#e6e6e6e1] bg-[#000] border border-gray-300 rounded-md hover:bg-[#545454] transition-colors duration-200"
                      >
                        <RiDeleteBinFill className="mr-1.5 h-4 w-4" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Previous
          </button>
          <button
            onClick={() =>
              setPage((prev) => (prev < lastPage ? prev + 1 : prev))
            }
            disabled={page === lastPage}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Next
          </button>
        </div> */}

        <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Previous
          </button>

          <div className="text-sm text-gray-700">
            Showing page <span className="font-medium">{page}</span> of{" "}
            <span className="font-medium">{lastPage}</span>
          </div>

          <button
            onClick={() =>
              setPage((prev) => (prev < lastPage ? prev + 1 : prev))
            }
            disabled={page === lastPage}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Next
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={deleteUser}
        message="Are you sure you want to delete this user?"
      />
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import axios from "axios";
import toast from "react-hot-toast";
import { Plus, Edit, Trash2 } from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";

export default function MenusPage() {
  const { data: session } = useSession();
  const [menus, setMenus] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [menuToDelete, setMenuToDelete] = useState(null);
  const router = useRouter();

  const fetchMenus = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/new/menu`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json",
          },
          cache: "no-store", // Prevent caching
        }
      );
      const fetchedMenus = response.data.data;
      console.log("Fetched menus after fetch:", fetchedMenus); // Debug log
      setMenus(fetchedMenus);
    } catch (error) {
      console.error("Error fetching menus:", error);
      toast.error("Failed to fetch menus");
    }
  };

  const handleDeleteClick = (menuId) => {
    setMenuToDelete(menuId);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!menuToDelete) return;

    try {
      const response = await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/new/menu/${menuToDelete}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("Delete response:", response.data); // Debug log
      // Optimistic update
      setMenus(menus.filter((menu) => menu.id !== menuToDelete));
      toast.success("Menu deleted successfully");
      // Force refetch to confirm backend state
      await fetchMenus();
    } catch (error) {
      console.error("Error deleting menu:", error);
      toast.error("Failed to delete menu");
      await fetchMenus(); // Refetch on error to sync with backend
    } finally {
      setIsModalOpen(false);
      setMenuToDelete(null);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setMenuToDelete(null);
  };

  const handleEdit = (menuId) => {
    router.push(`/admin/menu/${menuId}`);
  };

  useEffect(() => {
    if (session) {
      fetchMenus();
    }
  }, [session]);

  return (
    <div className="px-4">
      <div className="mb-6 flex">
        <Button
          onClick={() => router.push("/admin/menu/create")}
          className="ml-auto bg-[#000] hover:bg-[#000]"
        >
          <Plus className="mr-2 h-4 w-4" /> Create Menu
        </Button>
      </div>
      <div className="mx-auto">
        <Card className="shadow-lg filter-box">
          <CardHeader className="space-y-1 bg-gray-100/40">
            <CardTitle className="text-2xl font-semibold text-gray-800">
              Created Menus
            </CardTitle>
            <CardDescription>List of all created menus</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {menus?.length === 0 ? (
              <p className="text-gray-500 text-center">No menus created yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="p-3 text-sm font-semibold text-gray-700">
                        Position
                      </th>
                      <th className="p-3 text-sm font-semibold text-gray-700">
                        Name
                      </th>
                      <th className="p-3 text-sm font-semibold text-gray-700 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {menus?.map((menu) => (
                      <tr key={menu.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 text-sm text-gray-600">
                          {menu.position}
                        </td>
                        <td className="p-3 text-sm text-gray-600">
                          {menu.menuName}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(menu.id)}
                              className="text-blue-500 hover:text-blue-700"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteClick(menu.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this menu? This action cannot be undone."
      />
    </div>
  );
}

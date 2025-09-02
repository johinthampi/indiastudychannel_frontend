"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Pencil, Trash2 } from "lucide-react";
import AddCourseGroup from "./components/AddCourseGroup";
import EditCourseGroup from "./components/EditCourseGroup";

export default function CourseGroupPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);

  const fetchGroups = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/coursegroups"
      );
      if (
        response.data &&
        response.data.success &&
        Array.isArray(response.data.groups)
      ) {
        setGroups(response.data.groups);
      } else {
        setGroups([]);
        toast.error("Invalid data format received");
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch groups");
      setGroups([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this group?")) {
      try {
        await axios.delete(`http://localhost:5001/api/coursegroups/${id}`);
        toast.success("Group deleted successfully");
        fetchGroups();
      } catch (error) {
        console.error(error);
        toast.error("Failed to delete group");
      }
    }
  };

  const handleEdit = (group) => {
    setSelectedGroup(group);
    setIsEditDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Course Groups</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Add New Group</Button>
          </DialogTrigger>
          <DialogContent className="max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Group</DialogTitle>
            </DialogHeader>
            <AddCourseGroup
              onSuccess={() => {
                fetchGroups();
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Group Name</TableHead>
              <TableHead>Summary</TableHead>
              <TableHead>Page Title</TableHead>
              <TableHead>Filename</TableHead>
              <TableHead>Meta Title</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.map((group) => (
              <TableRow key={group.id}>
                <TableCell>{group.id}</TableCell>
                <TableCell>{group.Group_Name}</TableCell>
                <TableCell>
                  <div
                    className="max-w-[200px] truncate"
                    dangerouslySetInnerHTML={{ __html: group.Summary }}
                  />
                </TableCell>
                <TableCell>{group.PageTitle}</TableCell>
                <TableCell>{group.Filename}</TableCell>
                <TableCell>{group.Meta_Title}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEdit(group)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(group.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Group</DialogTitle>
          </DialogHeader>
          <EditCourseGroup
            group={selectedGroup}
            onSuccess={() => {
              setIsEditDialogOpen(false);
              setSelectedGroup(null);
              fetchGroups();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

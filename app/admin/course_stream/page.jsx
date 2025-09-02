"use client";

import { useEffect, useState } from "react";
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
import AddCourseStreamForm from "./components/AddCourseStreamForm";
import EditCourseStreamForm from "./components/EditCourseStreamForm";

export default function CourseStreamPage() {
  const [streams, setStreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingStream, setEditingStream] = useState(null);

  useEffect(() => {
    fetchStreams();
  }, []);

  const fetchStreams = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/coursestreams"
      );
      setStreams(response.data.streams);
      setLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch streams");
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this stream?")) {
      try {
        await axios.delete(`http://localhost:5001/api/coursestreams/${id}`);
        toast.success("Stream deleted successfully");
        fetchStreams();
      } catch (error) {
        console.error(error);
        toast.error("Failed to delete stream");
      }
    }
  };

  const handleEditClick = (stream) => {
    setEditingStream(stream);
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
        <h1 className="text-3xl font-bold">Course Streams</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Add New Stream</Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Stream</DialogTitle>
            </DialogHeader>
            <AddCourseStreamForm onSuccess={fetchStreams} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Stream Name</TableHead>
              <TableHead>Page Title</TableHead>
              <TableHead>Browser Title</TableHead>
              <TableHead>Filename</TableHead>
              <TableHead>Meta Title</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {streams.map((stream) => (
              <TableRow key={stream.id}>
                <TableCell>{stream.id}</TableCell>
                <TableCell>{stream.StreamName}</TableCell>
                <TableCell>{stream.PageTitle}</TableCell>
                <TableCell>{stream.BrowserTitle}</TableCell>
                <TableCell>{stream.Filename}</TableCell>
                <TableCell>{stream.Meta_Title}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEditClick(stream)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(stream.id)}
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
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Stream</DialogTitle>
          </DialogHeader>
          <EditCourseStreamForm
            stream={editingStream}
            onSuccess={() => {
              setIsEditDialogOpen(false);
              setEditingStream(null);
              fetchStreams();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

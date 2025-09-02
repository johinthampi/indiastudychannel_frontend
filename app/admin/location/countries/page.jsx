"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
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

export default function Countries() {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
  });
  const [editingCountry, setEditingCountry] = useState(null);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/countries");
      setCountries(response.data.countries); // Access the countries array from the response
      setLoading(false);
    } catch (error) {
      console.error("Error fetching countries:", error);
      toast.error("Failed to fetch countries");
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddCountry = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:5001/api/countries/add",
        formData
      );
      if (response.status === 201) {
        toast.success("Country added successfully");
        setFormData({ name: "" });
        setIsAddDialogOpen(false);
        fetchCountries();
      }
    } catch (error) {
      console.error("Error adding country:", error);
      toast.error("Failed to add country");
    }
  };

  const handleEditClick = (country) => {
    setEditingCountry(country);
    setFormData({
      name: country.name,
    });
    setIsEditDialogOpen(true);
  };

  const handleEditCountry = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `http://localhost:5001/api/countries/${editingCountry.id}`,
        formData
      );
      if (response.status === 200) {
        toast.success("Country updated successfully");
        setIsEditDialogOpen(false);
        setEditingCountry(null);
        fetchCountries();
      }
    } catch (error) {
      console.error("Error updating country:", error);
      toast.error("Failed to update country");
    }
  };

  const handleDeleteCountry = async (id) => {
    if (window.confirm("Are you sure you want to delete this country?")) {
      try {
        const response = await axios.delete(
          `http://localhost:5001/api/countries/${id}`
        );
        if (response.status === 200) {
          toast.success("Country deleted successfully");
          fetchCountries();
        }
      } catch (error) {
        console.error("Error deleting country:", error);
        toast.error("Failed to delete country");
      }
    }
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
        <h1 className="text-3xl font-bold">Countries</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>Add New Country</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Country</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddCountry} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Country Name
                </label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter country name"
                  required
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit">Add Country</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Country Name</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {countries.map((country) => (
              <TableRow key={country.id}>
                <TableCell>{country.id}</TableCell>
                <TableCell>{country.name}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEditClick(country)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDeleteCountry(country.id)}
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Country</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditCountry} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Country Name
              </label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter country name"
                required
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit">Update Country</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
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

export default function States() {
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    country_id: "", // Initialize as empty to avoid invalid default
  });
  const [editingState, setEditingState] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statesResponse, countriesResponse] = await Promise.all([
          axios.get("http://localhost:5001/api/states"),
          axios.get("http://localhost:5001/api/countries"),
        ]);
        setStates(statesResponse.data);
        setCountries(countriesResponse.data.countries);
        // Set default country_id to the first country in the list (if available)
        if (countriesResponse.data.countries.length > 0) {
          setFormData((prev) => ({
            ...prev,
            country_id: countriesResponse.data.countries[0].id.toString(),
          }));
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to fetch data");
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddState = async (e) => {
    e.preventDefault();
    if (!formData.country_id) {
      toast.error("Please select a country");
      return;
    }
    if (!formData.name.trim()) {
      toast.error("State name cannot be empty");
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost:5001/api/states/add",
        {
          ...formData,
          country_id: parseInt(formData.country_id), // Ensure country_id is an integer
        }
      );
      if (response.status === 201) {
        toast.success("State added successfully");
        setFormData({
          name: "",
          country_id: countries[0]?.id.toString() || "", // Reset to first country
        });
        setIsAddDialogOpen(false);
        await fetchStates();
      }
    } catch (error) {
      console.error("Error adding state:", error);
      toast.error(error.response?.data?.message || "Failed to add state");
    }
  };

  const handleEditClick = (state) => {
    setEditingState(state);
    setFormData({
      name: state.name,
      country_id: state.country_id.toString(), // Ensure string for select
    });
    setIsEditDialogOpen(true);
  };

  const handleEditState = async (e) => {
    e.preventDefault();
    if (!formData.country_id) {
      toast.error("Please select a country");
      return;
    }
    if (!formData.name.trim()) {
      toast.error("State name cannot be empty");
      return;
    }
    try {
      const response = await axios.put(
        `http://localhost:5001/api/states/${editingState.id}`,
        {
          ...formData,
          country_id: parseInt(formData.country_id), // Ensure country_id is an integer
        }
      );
      if (response.status === 200) {
        toast.success("State updated successfully");
        setIsEditDialogOpen(false);
        setEditingState(null);
        await fetchStates();
      }
    } catch (error) {
      console.error("Error updating state:", error);
      toast.error(error.response?.data?.message || "Failed to update state");
    }
  };

  const handleDeleteState = async (id) => {
    if (window.confirm("Are you sure you want to delete this state?")) {
      try {
        const response = await axios.delete(
          `http://localhost:5001/api/states/${id}`
        );
        if (response.status === 200) {
          toast.success("State deleted successfully");
          await fetchStates();
        }
      } catch (error) {
        console.error("Error deleting state:", error);
        toast.error(error.response?.data?.message || "Failed to delete state");
      }
    }
  };

  const fetchStates = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/states");
      setStates(response.data);
    } catch (error) {
      console.error("Error fetching states:", error);
      toast.error("Failed to fetch states");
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
        <h1 className="text-3xl font-bold">States</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={countries.length === 0}>
              {countries.length === 0 ? "No Countries Available" : "Add New State"}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New State</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddState} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">State Name</label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Country</label>
                <select
                  name="country_id"
                  value={formData.country_id}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md p-2"
                  required
                >
                  {countries.length === 0 ? (
                    <option value="">No countries available</option>
                  ) : (
                    countries.map((country) => (
                      <option key={country.id} value={country.id.toString()}>
                        {country.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={countries.length === 0}>
                  Add State
                </Button>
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
              <TableHead>State Name</TableHead>
              <TableHead>Country</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {states.map((state) => (
              <TableRow key={state.id}>
                <TableCell>{state.id}</TableCell>
                <TableCell>{state.name}</TableCell>
                <TableCell>
                  {countries.find((country) => country.id === state.country_id)?.name || "Unknown"}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEditClick(state)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDeleteState(state.id)}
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
            <DialogTitle>Edit State</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditState} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">State Name</label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Country</label>
              <select
                name="country_id"
                value={formData.country_id}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md p-2"
                required
              >
                {countries.length === 0 ? (
                  <option value="">No countries available</option>
                ) : (
                  countries.map((country) => (
                    <option key={country.id} value={country.id.toString()}>
                      {country.name}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={countries.length === 0}>
                Update State
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
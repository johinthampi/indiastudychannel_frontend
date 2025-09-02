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
import { Pencil, Trash2, Search, MapPin } from "lucide-react";

export default function CityManagement() {
  const [cities, setCities] = useState([]);
  const [states, setStates] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: "",
    state_id: "",
    country_id: "", // Default country ID
  });
  const [editingCity, setEditingCity] = useState(null);

  const API_BASE_URL = 'http://localhost:5001/api/cities';

  useEffect(() => {
    fetchCities();
    fetchStates();
    fetchCountries();
  }, []);

  const fetchCities = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_BASE_URL);
      const citiesData = response.data.cities || response.data || [];
      if (Array.isArray(citiesData)) {
        setCities(citiesData);
      } else {
        console.error("Expected an array of cities, received:", citiesData);
        toast.error("Invalid data format received");
        setCities([]);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching cities:", error);
      toast.error(error.response?.data?.error || "Failed to fetch cities");
      setLoading(false);
    }
  };

  const fetchStates = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/states/");
      const statesData = response.data.states || response.data || [];
      if (Array.isArray(statesData)) {
        setStates(statesData);
      } else {
        console.error("Expected an array of states, received:", statesData);
        toast.error("Invalid data format received");
        setStates([]);
      }
    } catch(error) {
      console.error("Error fetching states:", error);
      toast.error(error.response?.data?.error || "Failed to fetch states");
    }
  }

  const fetchCountries = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/countries");
      const countriesData = response.data.countries || response.data || [];
      if (Array.isArray(countriesData)) {
        setCountries(countriesData);
      } else {
        console.error("Expected an array of countries, received:", countriesData);
        toast.error("Invalid data format received");
        setCountries([]);
      }
    } catch(error) {
      console.error("Error fetching countries:", error);
      toast.error(error.response?.data?.error || "Failed to fetch countries");
    }
  }

  const getStateName = (stateId) => {
    const state = states.find(s => s.id === stateId);
    return state ? state.name : `State ${stateId}`;
  };

  const getCountryName = (countryId) => {
    const country = countries.find(c => c.id === countryId);
    return country ? country.name : `Country ${countryId}`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: ['state_id', 'country_id'].includes(name) ? parseInt(value) : value,
    }));
  };

  const handleStateChange = (e) => {
    const stateId = parseInt(e.target.value);
    const selectedState = states.find(state => state.id === stateId);
    
    setFormData(prev => ({
      ...prev,
      state_id: stateId,
      country_id: selectedState ? selectedState.country_id : prev.country_id
    }));
  };

  const handleAddCity = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Please enter a city name");
      return;
    }
    if (!formData.state_id) {
      toast.error("Please select a state");
      return;
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/add`, formData);
      toast.success("City added successfully");
      setFormData({ name: "", state_id: "", country_id: 1 });
      setIsAddDialogOpen(false);
      fetchCities();
    } catch (error) {
      console.error("Error adding city:", error);
      toast.error(error.response?.data?.error || "Failed to add city");
    }
  };

  const handleEditClick = (city) => {
    setEditingCity(city);
    setFormData({
      name: city.name,
      state_id: city.state_id,
      country_id: city.country_id,
    });
    setIsEditDialogOpen(true);
  };

  const handleEditCity = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Please enter a city name");
      return;
    }
    if (!formData.state_id) {
      toast.error("Please select a state");
      return;
    }

    try {
      const response = await axios.put(
        `${API_BASE_URL}/${editingCity.id}`,
        formData
      );
      toast.success("City updated successfully");
      setIsEditDialogOpen(false);
      setEditingCity(null);
      fetchCities();
    } catch (error) {
      console.error("Error updating city:", error);
      toast.error(error.response?.data?.error || "Failed to update city");
    }
  };

  const handleDeleteCity = async (id) => {
    if (window.confirm("Are you sure you want to delete this city?")) {
      try {
        const response = await axios.delete(`${API_BASE_URL}/${id}`);
        toast.success("City deleted successfully");
        fetchCities();
      } catch (error) {
        console.error("Error deleting city:", error);
        toast.error(error.response?.data?.error || "Failed to delete city");
      }
    }
  };

  const filteredCities = Array.isArray(cities) ? cities.filter(city =>
    city.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getStateName(city.state_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
    getCountryName(city.country_id).toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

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
        <h1 className="text-3xl font-bold">Cities</h1>
        <div className="flex gap-4 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              className="pl-10"
              placeholder="Search cities, states or countries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>Add New City</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New City</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddCity} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    City Name *
                  </label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter city name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    State *
                  </label>
                  <select
                    name="state_id"
                    value={formData.state_id}
                    onChange={handleStateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a state</option>
                    {states.map((state) => (
                      <option key={state.id} value={state.id}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Country
                  </label>
                  <select
                    name="country_id"
                    value={formData.country_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    // disabled
                  >
                    {countries.map((country) => (
                      <option key={country.id} value={country.id}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsAddDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Add City</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>City Name</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Country</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-gray-500">
                  No cities found
                </TableCell>
              </TableRow>
            ) : (
              filteredCities.map((city) => (
                <TableRow key={city.id}>
                  <TableCell>{city.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      {city.name}
                    </div>
                  </TableCell>
                  <TableCell>{getStateName(city.state_id)}</TableCell>
                  <TableCell>{getCountryName(city.country_id)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleEditClick(city)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDeleteCity(city.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit City</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditCity} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                City Name *
              </label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter city name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                State *
              </label>
              <select
                name="state_id"
                value={formData.state_id}
                onChange={handleStateChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select a state</option>
                {states.map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Country
              </label>
              <select
                name="country_id"
                value={formData.country_id}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                // disabled
              >
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Update City</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
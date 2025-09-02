"use client";
import { useEffect, useState, useCallback } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import RichTextEditor from "@/components/RichTextEditor";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "next-auth/react";

const UniversityForm = ({
  formData,
  handleInputChange,
  handleRichTextChange,
  handleStateChange,
  handleCityChange,
  handleCountryChange,
  onSubmit,
  submitText,
  states,
  cities,
  countries,
}) => (
  <form onSubmit={onSubmit} className="space-y-4">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium mb-1">
          University Name *
        </label>
        <Input
          name="university_name"
          value={formData.university_name}
          onChange={handleInputChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Title *</label>
        <Input
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          required
        />
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">Summary</label>
        <RichTextEditor
          content={formData.summary}
          onChange={(value) => handleRichTextChange("summary", value)}
          className="min-h-[100px]"
        />
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">
          Full Description
        </label>
        <RichTextEditor
          content={formData.full_description}
          onChange={(value) => handleRichTextChange("full_description", value)}
          className="min-h-[150px]"
        />
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">
          Bottom Description
        </label>
        <RichTextEditor
          content={formData.bottom_description}
          onChange={(value) => handleRichTextChange("bottom_description", value)}
          className="min-h-[100px]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Country *</label>
        <Select
          value={formData.country_id}
          onValueChange={handleCountryChange}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country.id} value={country.id.toString()}>
                {country.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">State *</label>
        <Select
          value={formData.state_id}
          onValueChange={handleStateChange}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Select State" />
          </SelectTrigger>
          <SelectContent>
            {states.map((state) => (
              <SelectItem key={state.id} value={state.id.toString()}>
                {state.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">City *</label>
        <Select
          value={formData.city_id}
          onValueChange={handleCityChange}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Select City" />
          </SelectTrigger>
          <SelectContent>
            {cities.map((city) => (
              <SelectItem key={city.id} value={city.id.toString()}>
                {city.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">Address *</label>
        <Input
          name="address"
          value={formData.address}
          onChange={handleInputChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Pincode *</label>
        <Input
          name="pincode"
          value={formData.pincode}
          onChange={handleInputChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Phone Numbers *
        </label>
        <Input
          name="phone_numbers"
          value={formData.phone_numbers}
          onChange={handleInputChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Email *</label>
        <Input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Website *</label>
        <Input
          type="url"
          name="website"
          value={formData.website}
          onChange={handleInputChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Ranking *</label>
        <Input
          type="number"
          name="ranking"
          value={formData.ranking}
          onChange={handleInputChange}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Meta Title</label>
        <Input
          name="meta_title"
          value={formData.meta_title}
          onChange={handleInputChange}
        />
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">
          Meta Description
        </label>
        <Textarea
          name="meta_description"
          value={formData.meta_description}
          onChange={(e) => handleRichTextChange("meta_description", e.target.value)}
          className="min-h-[100px]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Photo</label>
        {formData.photo && typeof formData.photo === 'string' && (
          <div className="mb-2">
            <img
              src={`http://localhost:5001${formData.photo}`}
              alt="Preview"
              className="w-48 h-32 object-cover rounded"
            />
          </div>
        )}
        <Input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              handleInputChange({
                target: { name: "photo", value: file },
              });
            }
          }}
        />
      </div>
    </div>

    <div className="flex justify-end">
      <Button type="submit">{submitText}</Button>
    </div>
  </form>
);

export default function UniversitiesList() {
  const { data: session, status } = useSession();
  const [universities, setUniversities] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const getInitialFormData = () => ({
    university_name: "",
    title: "",
    summary: "",
    full_description: "",
    bottom_description: "",
    city_id: "",
    state_id: "",
    country_id: "",
    address: "",
    pincode: "",
    phone_numbers: "",
    email: "",
    website: "",
    ranking: "",
    meta_title: "",
    meta_description: "",
    user_id: session?.user?.id || "",
    photo: "",
  });

  const [formData, setFormData] = useState(getInitialFormData());
  const [editingUniversity, setEditingUniversity] = useState(null);

  // Check authentication status
  useEffect(() => {
    if (status === "unauthenticated") {
      toast.error("You need to be logged in to access this page");
    }
  }, [status]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        await Promise.all([
          fetchUniversities(),
          fetchStates(),
          fetchCities(),
          fetchCountries(),
        ]);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to fetch initial data");
      }
    };
    fetchData();
  }, []);

  // Update formData when session changes
  useEffect(() => {
    if (session?.user?.id) {
      setFormData(prev => ({
        ...prev,
        user_id: session.user.id,
      }));
    }
  }, [session]);

  const fetchUniversities = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/universities");
      setUniversities(response.data.universities);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching universities:", error);
      toast.error("Failed to fetch universities");
      setLoading(false);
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

  const fetchCities = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/cities");
      setCities(response.data.cities);
    } catch (error) {
      console.error("Error fetching cities:", error);
      toast.error("Failed to fetch cities");
    }
  };

  const fetchCountries = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/countries");
      setCountries(response.data.countries);
    } catch (error) {
      console.error("Error fetching countries:", error);
      toast.error("Failed to fetch countries");
    }
  };

  const handleInputChange = useCallback((e) => {
    const { name, value, type } = e.target;
    
    // Handle file inputs differently
    if (type === 'file') {
      const file = e.target.files[0];
      setFormData(prev => ({
        ...prev,
        [name]: file,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  }, []);

  const handleRichTextChange = useCallback((name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const handleStateChange = useCallback((value) => {
    setFormData(prev => ({
      ...prev,
      state_id: value,
    }));
  }, []);

  const handleCityChange = useCallback((value) => {
    setFormData(prev => ({
      ...prev,
      city_id: value,
    }));
  }, []);

  const handleCountryChange = useCallback((value) => {
    setFormData(prev => ({
      ...prev,
      country_id: value,
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData(getInitialFormData());
  }, [session?.user?.id]);

  const handleAddClick = useCallback(() => {
    resetForm();
    setIsAddDialogOpen(true);
  }, [resetForm]);

  const handleEditClick = useCallback((university) => {
    setEditingUniversity(university);
    setFormData({
      university_name: university.university_name || "",
      title: university.title || "",
      summary: university.summary || "",
      full_description: university.full_description || "",
      bottom_description: university.bottom_description || "",
      city_id: university.city_id?.toString() || "",
      state_id: university.state_id?.toString() || "",
      country_id: university.country_id?.toString() || "",
      address: university.address || "",
      pincode: university.pincode || "",
      phone_numbers: university.phone_numbers || "",
      email: university.email || "",
      website: university.website || "",
      ranking: university.ranking?.toString() || "",
      meta_title: university.meta_title || "",
      meta_description: university.meta_description || "",
      user_id: session?.user?.id || university.user_id || "",
      photo: university.photo || "",
    });
    setIsEditDialogOpen(true);
  }, [session?.user?.id]);

  const handleAddUniversity = async (e) => {
    e.preventDefault();

    if (!session?.user?.id) {
      toast.error("You must be logged in to add a university");
      return;
    }

    try {
      const data = new FormData();
      
      // Append all form data
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key === "ranking" || key === "state_id" || key === "city_id" || key === "country_id") {
            data.append(key, parseInt(value) || "");
          } else if (key === "photo" && value instanceof File) {
            data.append(key, value);
          } else {
            data.append(key, value);
          }
        }
      });
      
      data.append("posted_date", new Date().toISOString());

      const response = await axios.post(
        "http://localhost:5001/api/universities/add",
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 201) {
        toast.success("University added successfully");
        resetForm();
        setIsAddDialogOpen(false);
        await fetchUniversities();
      }
    } catch (error) {
      console.error("Error adding university:", error);
      toast.error(error.response?.data?.error || "Failed to add university");
    }
  };

  const handleEditUniversity = async (e) => {
    e.preventDefault();

    if (!session?.user?.id) {
      toast.error("You must be logged in to edit a university");
      return;
    }

    if (editingUniversity?.user_id !== session.user.id) {
      toast.error("You can only edit universities you created");
      return;
    }

    try {
      const data = new FormData();
      
      // Append all form data
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key === "ranking" || key === "state_id" || key === "city_id" || key === "country_id") {
            data.append(key, parseInt(value) || "");
          } else if (key === "photo" && value instanceof File) {
            data.append(key, value);
          } else {
            data.append(key, value);
          }
        }
      });

      const response = await axios.put(
        `http://localhost:5001/api/universities/${editingUniversity.id}`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 200) {
        toast.success("University updated successfully");
        setIsEditDialogOpen(false);
        setEditingUniversity(null);
        await fetchUniversities();
      }
    } catch (error) {
      console.error("Error updating university:", error);
      toast.error(error.response?.data?.error || "Failed to update university");
    }
  };

  const handleDeleteUniversity = async (id) => {
    const universityToDelete = universities.find((u) => u.id === id);

    if (!universityToDelete) {
      toast.error("University not found");
      return;
    }

    if (!session?.user?.id) {
      toast.error("You must be logged in to delete a university");
      return;
    }

    if (universityToDelete.user_id !== session.user.id) {
      toast.error("You can only delete universities you created");
      return;
    }

    if (window.confirm("Are you sure you want to delete this university?")) {
      try {
        const response = await axios.delete(
          `http://localhost:5001/api/universities/${id}`
        );
        if (response.status === 200) {
          toast.success("University deleted successfully");
          await fetchUniversities();
        }
      } catch (error) {
        console.error("Error deleting university:", error);
        toast.error(error.response?.data?.error || "Failed to delete university");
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
        <h1 className="text-3xl font-bold">Universities</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddClick}>Add New University</Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New University</DialogTitle>
            </DialogHeader>
            <UniversityForm
              formData={formData}
              handleInputChange={handleInputChange}
              handleRichTextChange={handleRichTextChange}
              handleStateChange={handleStateChange}
              handleCityChange={handleCityChange}
              handleCountryChange={handleCountryChange}
              onSubmit={handleAddUniversity}
              submitText="Add University"
              states={states}
              cities={cities}
              countries={countries}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>University Name</TableHead>
              <TableHead>City</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>Ranking</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {universities.map((university) => (
              <TableRow key={university.id}>
                <TableCell>{university.id}</TableCell>
                <TableCell>{university.university_name}</TableCell>
                <TableCell>
                  {cities.find((c) => c.id === university.city_id)?.name || "N/A"}
                </TableCell>
                <TableCell>
                  {states.find((s) => s.id === university.state_id)?.name || "N/A"}
                </TableCell>
                <TableCell>
                  {countries.find((c) => c.id === university.country_id)?.name || "N/A"}
                </TableCell>
                <TableCell>{university.ranking}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEditClick(university)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDeleteUniversity(university.id)}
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

      <Dialog 
        open={isEditDialogOpen} 
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            resetForm();
            setEditingUniversity(null);
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit University</DialogTitle>
          </DialogHeader>
          <UniversityForm
            formData={formData}
            handleInputChange={handleInputChange}
            handleRichTextChange={handleRichTextChange}
            handleStateChange={handleStateChange}
            handleCityChange={handleCityChange}
            handleCountryChange={handleCountryChange}
            onSubmit={handleEditUniversity}
            submitText="Update University"
            states={states}
            cities={cities}
            countries={countries}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
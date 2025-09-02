"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/RichTextEditor";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function EditUniversity({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const id = params.id;
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [countries, setCountries] = useState([]);
  const [isAddStateOpen, setIsAddStateOpen] = useState(false);
  const [newState, setNewState] = useState("");
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);
  const [formData, setFormData] = useState({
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

  // Check authentication status
  useEffect(() => {
    if (status === "unauthenticated") {
      toast.error("You need to be logged in to access this page");
      router.push("/login");
    }
  }, [status, router]);

  // Fetch initial data
  useEffect(() => {
    fetchUniversityData();
    fetchStates();
    fetchCities();
    fetchCountries();
  }, []);

  // Update formData when session changes
  useEffect(() => {
    if (session?.user?.id) {
      setFormData((prev) => ({
        ...prev,
        user_id: session.user.id,
      }));
    }
  }, [session]);

  const fetchUniversityData = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5001/api/universities/${id}`
      );
      const universityData = response.data.university;
      
      setFormData({
        university_name: universityData.university_name || "",
        title: universityData.title || "",
        summary: universityData.summary || "",
        full_description: universityData.full_description || "",
        bottom_description: universityData.bottom_description || "",
        city_id: universityData.city_id?.toString() || "",
        state_id: universityData.state_id?.toString() || "",
        country_id: universityData.country_id?.toString() || "",
        address: universityData.address || "",
        pincode: universityData.pincode || "",
        phone_numbers: universityData.phone_numbers || "",
        email: universityData.email || "",
        website: universityData.website || "",
        ranking: universityData.ranking?.toString() || "",
        meta_title: universityData.meta_title || "",
        meta_description: universityData.meta_description || "",
        user_id: universityData.user_id || session?.user?.id || "",
        photo: universityData.photo || "",
      });

      if (universityData.photo) {
        setPreviewPhoto(`http://localhost:5001${universityData.photo}`);
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching university data:", error);
      toast.error("Failed to fetch university data");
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
      const res = await axios.get("http://localhost:5001/api/countries");
      setCountries(res.data.countries);
    } catch (err) {
      console.error("Error fetching countries:", err);
      toast.error("Error fetching countries");
    }
  };

  const handleInputChange = (e) => {
    let { name, value } = e.target;
  
    // Auto prepend https:// for website input if it's missing
    if (name === "website" && value && !/^https?:\/\//i.test(value)) {
      value = "https://" + value;
    }
  
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleStateChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      state_id: value,
    }));
  };

  const handleCountryChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      country_id: value,
    }));
  };

  const handleCityChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      city_id: value,
    }));
  };

  const handleRichTextChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate user is logged in
    if (!session?.user?.id) {
      toast.error("You must be logged in to update a university");
      return;
    }

    try {
      const data = new FormData();
      data.append("university_name", formData.university_name);
      data.append("title", formData.title);
      data.append("summary", formData.summary);
      data.append("full_description", formData.full_description);
      data.append("bottom_description", formData.bottom_description);
      data.append("city_id", formData.city_id);
      data.append("state_id", formData.state_id);
      data.append("country_id", formData.country_id);
      data.append("address", formData.address);
      data.append("pincode", formData.pincode);
      data.append("phone_numbers", formData.phone_numbers);
      data.append("email", formData.email);
      data.append("website", formData.website);
      data.append("ranking", formData.ranking);
      data.append("meta_title", formData.meta_title);
      data.append("meta_description", formData.meta_description);
      data.append("user_id", session.user.id);
      
      if (selectedPhotoFile) {
        data.append("photo", selectedPhotoFile);
      }

      const response = await axios.put(
        `http://localhost:5001/api/universities/${id}`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 200) {
        toast.success("University updated successfully");
        router.push("/admin/universities");
      }
    } catch (error) {
      console.error("Error updating university:", error);
      toast.error("Failed to update university");
    }
  };

  const handleAddState = async () => {
    try {
      const response = await axios.post("http://localhost:5001/api/states/add", {
        name: newState,
        country_id: formData.country_id,
      });

      if (response.status === 201) {
        toast.success("State added successfully");
        setNewState("");
        setIsAddStateOpen(false);
        fetchStates();
      }
    } catch (error) {
      console.error("Error adding state:", error);
      toast.error("Failed to add state");
    }
  };

  if (loading || status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Edit University</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                University Name
              </label>
              <Input
                name="university_name"
                value={formData.university_name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Summary</label>
              <Textarea
                name="summary"
                value={formData.summary}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Full Description
              </label>
              <RichTextEditor
                content={formData.full_description}
                onChange={(value) =>
                  handleRichTextChange("full_description", value)
                }
                className="min-h-[200px]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Bottom Description
              </label>
              <RichTextEditor
                content={formData.bottom_description}
                onChange={(value) =>
                  handleRichTextChange("bottom_description", value)
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Photo</label>
              {previewPhoto && (
                <div className="mb-2">
                  <img
                    src={previewPhoto}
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
                    setSelectedPhotoFile(file);
                    setPreviewPhoto(URL.createObjectURL(file));
                  }
                }}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Country</label>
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
              <label className="block text-sm font-medium mb-2">State</label>
              <div className="flex gap-2">
                <Select
                  value={formData.state_id}
                  onValueChange={handleStateChange}
                  required
                >
                  <SelectTrigger className="flex-1">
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

                <Dialog open={isAddStateOpen} onOpenChange={setIsAddStateOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New State</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          State Name
                        </label>
                        <Input
                          placeholder="Enter state name"
                          value={newState}
                          onChange={(e) => setNewState(e.target.value)}
                        />
                      </div>
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          onClick={handleAddState}
                          disabled={!newState.trim()}
                        >
                          Add State
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">City</label>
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

            <div>
              <label className="block text-sm font-medium mb-2">Address</label>
              <Textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Pincode</label>
              <Input
                name="pincode"
                value={formData.pincode}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Phone Numbers
              </label>
              <Input
                name="phone_numbers"
                value={formData.phone_numbers}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
  <label className="block text-sm font-medium mb-2">Website</label>
  <Input
    type="url"
    name="website"
    value={formData.website}
    onChange={handleInputChange}
    required
  />
  <small className="text-xs text-gray-500 mt-1">
    Please include full URL (e.g., https://example.com)
  </small>
</div>

            <div>
              <label className="block text-sm font-medium mb-2">Ranking</label>
              <Input
                type="number"
                name="ranking"
                value={formData.ranking}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Meta Title
              </label>
              <Input
                name="meta_title"
                value={formData.meta_title}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Meta Description
              </label>
              <Textarea
                name="meta_description"
                value={formData.meta_description}
                onChange={handleInputChange}
                className="min-h-[150px]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/universities")}
          >
            Cancel
          </Button>
          <Button type="submit">Update University</Button>
        </div>
      </form>
    </div>
  );
}
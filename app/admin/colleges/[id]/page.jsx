"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
  DialogTrigger,
} from "@/components/ui/dialog";

export default function EditCollege({ params }) {
  const router = useRouter();
  const { id } = use(params);
  const [loading, setLoading] = useState(true);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]); // Add cities state
  const [universities, setUniversities] = useState([]);
  const [countries, setCountries] = useState([])
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null)
  const [isAddStateOpen, setIsAddStateOpen] = useState(false);
  const [newState, setNewState] = useState("");
  const [formData, setFormData] = useState({
    college_name: "",
    title: "",
    summary: "",
    full_description: "",
    bottom_description: "",
    city_id: "", // Change from city to city_id
    state_id: "",
    university_id: "",
    address: "",
    pincode: "",
    phone_numbers: "",
    email: "",
    website: "",
    ranking: "",
    meta_title: "",
    meta_description: "",
    country_id: "",
    photo:""
  });

  useEffect(() => {
    fetchCollegeData();
    fetchStates();
    fetchUniversities();
    fetchCities();
    fetchCountries()
  }, []);

  const fetchCollegeData = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5001/api/college/${id}`
      );
      const collegeData = response.data.college;
      console.log(collegeData.photo);
      
      setFormData({
        college_name: collegeData.college_name || "",
        title: collegeData.title || "",
        summary: collegeData.summary || "",
        full_description: collegeData.full_description || "",
        bottom_description: collegeData.bottom_description || "",
        city_id: collegeData.city_id?.toString() || "", // Change to city_id
        state_id: collegeData.state_id?.toString() || "",
        university_id: collegeData.university_id?.toString() || "",
        address: collegeData.address || "",
        pincode: collegeData.pincode || "",
        phone_numbers: collegeData.phone_numbers || "",
        email: collegeData.email || "",
        website: collegeData.website || "",
        ranking: collegeData.ranking?.toString() || "",
        meta_title: collegeData.meta_title || "",
        meta_description: collegeData.meta_description || "",
        country_id: collegeData.country_id?.toString() || "",
        photo:collegeData.photo || "",
      });

      setPreviewPhoto(`http://localhost:5001${collegeData.photo}`); 
      
      

    } catch (error) {
      console.error("Error fetching college data:", error);
      toast.error("Failed to fetch college data");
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

  // Add this function to fetch cities
  const fetchCities = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5001/api/cities`
      );
      setCities(response.data.cities);
    } catch (error) {
      console.error("Error fetching cities:", error);
      toast.error("Failed to fetch cities");
    }
  };

  const fetchCountries = async () => {
    try {
      const res = await axios.get(`http://localhost:5001/api/countries`)
      setCountries(res.data.countries)
    }
    catch (err) {
      console.log("Error fetch countries", err);
      toast.error("Error in fetch countries")
    }
  }
  //console.log(countries);
  

  const fetchUniversities = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/universities"
      );
      setUniversities(response.data.universities);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching universities:", error);
      toast.error("Failed to fetch universities");
      setLoading(false);
    }
  };

  const handleCountryChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      country_id: value,
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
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

  const handleUniversityChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      university_id: value,
    }));
  };

   // Add this function to handle city selection
   const handleCityChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      city_id: value,
    }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
  
    try {
      const data = new FormData();
  
      // Append all form data
      data.append("college_name", formData.college_name);
      data.append("title", formData.title);
      data.append("summary", formData.summary);
      data.append("full_description", formData.full_description);
      data.append("bottom_description", formData.bottom_description);
      data.append("city_id", formData.city_id);
      data.append("state_id", formData.state_id);
      data.append("university_id", formData.university_id);
      data.append("address", formData.address);
      data.append("pincode", formData.pincode);
      data.append("phone_numbers", formData.phone_numbers);
      data.append("email", formData.email);
      data.append("website", formData.website);
      data.append("ranking", formData.ranking);
      data.append("meta_title", formData.meta_title);
      data.append("meta_description", formData.meta_description);
      data.append("country_id", formData.country_id);
  
      if (selectedPhotoFile) {
        data.append("photo", selectedPhotoFile);
      }
  
      const response = await axios.put(
        `http://localhost:5001/api/college/${id}`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
  
      if (response.status === 200) {
        toast.success("College updated successfully");
        router.push("/admin/colleges");
      }
    } catch (error) {
      console.error("Error updating college:", error);
      toast.error("Failed to update college");
    }
  };
  

  const handleAddState = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5001/api/states/add",
        {
          name: newState,
          country_id: 1,
        }
      );

      if (response.status === 201) {
        toast.success("State added successfully");
        setNewState("");
        setIsAddStateOpen(false);
        fetchStates(); // Refresh the states list
      }
    } catch (error) {
      console.error("Error adding state:", error);
      toast.error("Failed to add state");
    }
  };

  
  console.log(previewPhoto);
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Edit College</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                College Name
              </label>
              <Input
                name="college_name"
                value={formData.college_name}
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
                  setFormData((prev) => ({ ...prev, full_description: value }))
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
                  setFormData((prev) => ({
                    ...prev,
                    bottom_description: value,
                  }))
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
              <label className="block text-sm font-medium mb-2">
                University
              </label>
              <Select
                value={formData.university_id}
                onValueChange={handleUniversityChange}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select University" />
                </SelectTrigger>
                <SelectContent>
                  {universities.map((university) => (
                    <SelectItem
                      key={university.id}
                      value={university.id.toString()}
                    >
                      {university.university_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          <div>
              <label className="block text-sm font-medium mb-2">City</label>
              <Select
                value={formData.city_id}
                onValueChange={handleCityChange}
                disabled={!formData.state_id}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder={formData.state_id ? "Select City" : "Select State first"} />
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
                  {/* <DialogTrigger asChild>
                    <Button variant="outline" type="button">
                      Add State
                    </Button>
                  </DialogTrigger> */}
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
    onChange={(e) => {
      let { value } = e.target;
      // Auto prepend https:// if it's missing
      if (value && !/^https?:\/\//i.test(value)) {
        value = "https://" + value;
      }
      setFormData(prev => ({
        ...prev,
        website: value
      }));
    }}
    required
  />
  <small className="text-xs text-gray-500 mt-1">
    Please include full URL (e.g., https://example.com)
  </small>
  {formData.website && !/^https?:\/\//i.test(formData.website) && (
    <p className="text-xs text-red-500 mt-1">
      URL should start with https://
    </p>
  )}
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
              {/* <RichTextEditor
                content={formData.meta_description}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, meta_description: value }))
                }
                className="min-h-[150px]"
              /> */}
              <Textarea
                name="meta_description"
                value={formData.meta_description}
                onChange={handleInputChange }
              className="min-h-[150px]"/>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/colleges")}
          >
            Cancel
          </Button>
          <Button type="submit">Update College</Button>
        </div>
      </form>
    </div>
  );
}

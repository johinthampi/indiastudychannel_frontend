import { Switch } from "@/components/ui/switch"
import ImageUpload from "./ImageUpload"
import ImageUploadInput from "./forms/image-file-upload";
import ToggleSwitch from "./forms/toggle-switch";

const FeaturedSection = ({ isFeatured, setIsFeatured, isPublished, setIsPublished, featuredImage, setFeaturedImage, bannerImage, setBannerImage, control }) => {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Featured Settings</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <ToggleSwitch
                control={control}
                name="is_featured"
                label="Mark as Featured"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <ToggleSwitch
                control={control}
                name="is_published"
                label="Published"
                color={'green'}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="w-48">

          <ImageUploadInput
            control={control}
            name="featured_image"
            label="Fetaured Image"
            recommendedSize="200x200"
          // isRequired
          />

        </div>
      </div>

      <div className="space-y-4">
        <ImageUploadInput
          control={control}
          name="banner_image"
          label="Banner Image"
          recommendedSize="1200x675"
        // isRequired
        />
      </div>
    </div>
  );
};

export default FeaturedSection;

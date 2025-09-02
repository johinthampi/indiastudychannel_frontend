"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Settings,
  Mail,
  Share2,
  Globe,
  Server,
  Plus,
  Image,
} from "lucide-react";
import toast from "react-hot-toast";
import SocialMediaLinks from "@/components/SIteSettings/SocialMediaLinks";

export default function SiteSettingsPage() {
  const { data: session } = useSession();
  const [formData, setFormData] = useState({
    logo: null,
    smallLogo: null,
    favicon: null,
    logoPath: "",
    smallLogoPath: "",
    faviconPath: "",
    siteName: "",
    googleTagHead: "",
    googleTagBody: "",
    otherScripts: "",
    contactAddress1: "",
    contactAddress2: "",
    contactEmail: "",
    contactNumber: "",
    whatsappNumber: "",
    googleMapEmbed: "",
    facebookLink: "",
    twitterLink: "",
    linkedinLink: "",
    instagramLink: "",
    youtubeLink: "",
    otherSettings: [{ key: "", value: "" }],
    clientId: "",
    clientSecret: "",
    redirectUri: "",
    googleLoginEnabled: false,
    smtpHost: "",
    smtpPort: "",
    smtpUser: "",
    smtpPassword: "",
    smtpEncryption: "",
    smtpFromMail: "",
    smtpFromName: "",
    companyName: "",
    legalName: "",
    url: "",
    foundingDate: "",
    founderName: "",
    addressLocality: "",
    postalCode: "",
    streetAddress: "",
    addressRegion: "",
    addressCountry: "",
    countryCode: "",
  });

  // Fetch settings from the backend on component mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/new/setting`,
          {
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
              "Content-Type": "application/json", // You can add more headers if needed
            },
          }
        );

        if (!response.ok) throw new Error("Failed to fetch settings");
        const result = await response.json();
        const settings = result.data[0] || {};

        // Format foundingDate to YYYY-MM-DD
        let formattedFoundingDate = settings.foundingDate;
        if (formattedFoundingDate) {
          const date = new Date(formattedFoundingDate);
          formattedFoundingDate = date.toISOString().split("T")[0];
        }

        // Map backend data to formData, including file paths
        setFormData({
          ...formData,
          logoPath: settings.logo || "",
          smallLogoPath: settings.smallLogo || "",
          faviconPath: settings.favicon || "",
          siteName: settings.siteName || "",
          googleTagHead: settings.googleTagHead || "",
          googleTagBody: settings.googleTagBody || "",
          otherScripts: settings.otherScripts || "",
          contactAddress1: settings.contactAddress1 || "",
          contactAddress2: settings.contactAddress2 || "",
          contactEmail: settings.contactEmail || "",
          contactNumber: settings.contactNumber || "",
          whatsappNumber: settings.whatsappNumber || "",
          googleMapEmbed: settings.googleMapEmbed || "",
          facebookLink: settings.facebookLink || "",
          twitterLink: settings.twitterLink || "",
          linkedinLink: settings.linkedinLink || "",
          instagramLink: settings.instagramLink || "",
          youtubeLink: settings.youtubeLink || "",
          otherSettings:
            Array.isArray(settings.otherSettings) &&
            settings.otherSettings.length > 0
              ? settings.otherSettings
              : [{ key: "", value: "" }],
          clientId: settings.clientId || "",
          clientSecret: settings.clientSecret || "",
          redirectUri: settings.redirectUri || "",
          googleLoginEnabled: settings.googleLoginEnabled || false,
          smtpHost: settings.smtpHost || "",
          smtpPort: settings.smtpPort || "",
          smtpUser: settings.smtpUser || "",
          smtpPassword: settings.smtpPassword || "",
          smtpEncryption: settings.smtpEncryption || "",
          smtpFromMail: settings.smtpFromMail || "",
          smtpFromName: settings.smtpFromName || "",
          companyName: settings.companyName || "",
          legalName: settings.legalName || "",
          url: settings.url || "",
          foundingDate: formattedFoundingDate || "",
          founderName: settings.founderName || "",
          addressLocality: settings.addressLocality || "",
          postalCode: settings.postalCode || "",
          streetAddress: settings.streetAddress || "",
          addressRegion: settings.addressRegion || "",
          addressCountry: settings.addressCountry || "",
          countryCode: settings.countryCode || "",
        });
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };
    fetchSettings();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  // Handle file input changes
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData({ ...formData, [name]: files[0] });
  };

  // Handle changes in otherSettings
  const handleOtherSettingChange = (index, field, value) => {
    const updatedSettings = [...formData.otherSettings];
    updatedSettings[index][field] = value;
    setFormData({ ...formData, otherSettings: updatedSettings });
  };

  const addOtherSetting = () => {
    setFormData({
      ...formData,
      otherSettings: [...formData.otherSettings, { key: "", value: "" }],
    });
  };

  // Generate preview URL for new file
  const getPreviewUrl = (file) => (file ? URL.createObjectURL(file) : null);

  // Handle form submission
  const handleSubmit = async (section) => {
    try {
      let payload;

      // Handle file uploads (logo, smallLogo, favicon)
      if (
        section === "logo" ||
        section === "smallLogo" ||
        section === "favicon"
      ) {
        const formDataFile = new FormData();
        formDataFile.append("file", formData[section]);
        formDataFile.append("section", section);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/new/setting/section`,
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
            },
            body: formDataFile,
          }
        );

        if (!response.ok) throw new Error("Failed to update settings");

        const result = await response.json();
        const updatedPath = result.data[section];

        if (updatedPath) {
          setFormData((prev) => ({
            ...prev,
            [`${section}Path`]: updatedPath,
            [section]: null,
          }));
        } else {
          console.warn("Backend did not return an updated path for", section);
        }

        toast.success(`Successfully updated ${section}`);
        return;
      }

      // Handle non-file updates
      switch (section) {
        case "commonSettings":
          payload = {
            section,
            data: {
              siteName: formData.siteName,
              googleTagHead: formData.googleTagHead,
              googleTagBody: formData.googleTagBody,
              otherScripts: formData.otherScripts,
            },
          };
          break;

        case "contactSettings":
          payload = {
            section,
            data: {
              contactAddress1: formData.contactAddress1,
              contactAddress2: formData.contactAddress2,
              contactEmail: formData.contactEmail,
              contactNumber: formData.contactNumber,
              whatsappNumber: formData.whatsappNumber,
              googleMapEmbed: formData.googleMapEmbed,
            },
          };
          break;

        case "socialMediaLinks":
          payload = {
            section,
            data: {
              facebookLink: formData.facebookLink,
              twitterLink: formData.twitterLink,
              linkedinLink: formData.linkedinLink,
              instagramLink: formData.instagramLink,
              youtubeLink: formData.youtubeLink,
            },
          };
          break;

        case "otherSettings":
          payload = {
            section,
            data: formData.otherSettings,
          };
          break;

        case "googleLogin":
          payload = {
            section,
            data: {
              clientId: formData.clientId,
              clientSecret: formData.clientSecret,
              redirectUri: formData.redirectUri,
              googleLoginEnabled: formData.googleLoginEnabled,
            },
          };
          break;

        case "smtpSettings":
          payload = {
            section,
            data: {
              smtpHost: formData.smtpHost,
              smtpPort: formData.smtpPort,
              smtpUser: formData.smtpUser,
              smtpPassword: formData.smtpPassword,
              smtpEncryption: formData.smtpEncryption,
              smtpFromMail: formData.smtpFromMail,
              smtpFromName: formData.smtpFromName,
            },
          };
          break;

        case "companySchema":
          payload = {
            section,
            data: {
              companyName: formData.companyName,
              legalName: formData.legalName,
              url: formData.url,
              foundingDate: formData.foundingDate,
              founderName: formData.founderName,
              addressLocality: formData.addressLocality,
              postalCode: formData.postalCode,
              streetAddress: formData.streetAddress,
              addressRegion: formData.addressRegion,
              addressCountry: formData.addressCountry,
              countryCode: formData.countryCode,
            },
          };
          break;

        default:
          throw new Error(`Unknown section: ${section}`);
      }
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/new/setting/section`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`, // Send token from NextAuth
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error("Failed to update settings");

      const result = await response.json();
      toast.success(`Successfully updated ${section}`);
    } catch (error) {
      console.error("Error in handleSubmit:", error);
      toast.error(`Error updating ${section}: ${error.message}`);
    }
  };

  return (
    <div className=" min-h-screen">
      <div className="mx-auto space-y-8 px-6">
        {/* Common Settings */}
        <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
          <CardHeader className=" rounded-t-xl border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Globe className="w-6 h-6 text-blue-600" />
              <CardTitle className="text-xl font-semibold text-gray-800">
                Common Settings
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Site Name
                </Label>
                <Input
                  name="siteName"
                  value={formData.siteName}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Google Tag Manager (Head)
                </Label>
                <Textarea
                  name="googleTagHead"
                  value={formData.googleTagHead}
                  onChange={handleChange}
                  className="h-24 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Google Tag Manager (Body)
                </Label>
                <Textarea
                  name="googleTagBody"
                  value={formData.googleTagBody}
                  onChange={handleChange}
                  className="h-24 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Other Common Scripts
                </Label>
                <Textarea
                  name="otherScripts"
                  value={formData.otherScripts}
                  onChange={handleChange}
                  className="h-24 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
            </div>
            <Button
              onClick={() => handleSubmit("commonSettings")}
              variant="secondary"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
            >
              Update
            </Button>
          </CardContent>
        </Card>

        {/* Contact Settings */}
        <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
          <CardHeader className=" rounded-t-xl border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Mail className="w-6 h-6 text-blue-600" />
              <CardTitle className="text-xl font-semibold text-gray-800">
                Contact Settings
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Contact Address 1
                </Label>
                <Textarea
                  name="contactAddress1"
                  value={formData.contactAddress1}
                  onChange={handleChange}
                  className="h-24 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Contact Address 2
                </Label>
                <Textarea
                  name="contactAddress2"
                  value={formData.contactAddress2}
                  onChange={handleChange}
                  className="h-24 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Contact Email
                </Label>
                <Input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Contact Number
                </Label>
                <Input
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  WhatsApp Number
                </Label>
                <Input
                  name="whatsappNumber"
                  value={formData.whatsappNumber}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Google Map Embed Code
                </Label>
                <Textarea
                  name="googleMapEmbed"
                  value={formData.googleMapEmbed}
                  onChange={handleChange}
                  className="h-24 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
            </div>
            <Button
              onClick={() => handleSubmit("contactSettings")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
            >
              Update
            </Button>
          </CardContent>
        </Card>

        <SocialMediaLinks />

        {/* Social Media Links */}
        {/* <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
          <CardHeader className=" rounded-t-xl border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Share2 className="w-6 h-6 text-blue-600" />
              <CardTitle className="text-xl font-semibold text-gray-800">
                Social Media Links
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Facebook Link
                </Label>
                <Input
                  type="url"
                  name="facebookLink"
                  value={formData.facebookLink}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Twitter Link
                </Label>
                <Input
                  type="url"
                  name="twitterLink"
                  value={formData.twitterLink}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  LinkedIn Link
                </Label>
                <Input
                  type="url"
                  name="linkedinLink"
                  value={formData.linkedinLink}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Instagram Link
                </Label>
                <Input
                  type="url"
                  name="instagramLink"
                  value={formData.instagramLink}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  YouTube Link
                </Label>
                <Input
                  type="url"
                  name="youtubeLink"
                  value={formData.youtubeLink}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
            </div>
            <Button
              onClick={() => handleSubmit("socialMediaLinks")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
            >
              Update
            </Button>
          </CardContent>
        </Card> */}

        {/* Other Settings */}
        <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
          <CardHeader className="rounded-t-xl border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Settings className="w-6 h-6 text-blue-600" />
              <CardTitle className="text-xl font-semibold text-gray-800">
                Other Settings
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {formData.otherSettings.length > 0 ? (
              formData.otherSettings.map((setting, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Key
                    </Label>
                    <Input
                      value={setting.key}
                      onChange={(e) =>
                        handleOtherSettingChange(index, "key", e.target.value)
                      }
                      className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Value
                    </Label>
                    <Input
                      value={setting.value}
                      onChange={(e) =>
                        handleOtherSettingChange(index, "value", e.target.value)
                      }
                      className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No settings available</p>
            )}
            <div className="flex space-x-4">
              <Button
                type="button"
                onClick={addOtherSetting}
                variant="outline"
                className="border-blue-500 text-blue-500 hover:bg-blue-50 font-medium rounded-md px-4 py-2 transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" /> Add New
              </Button>
              <Button
                onClick={() => handleSubmit("otherSettings")}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
              >
                Save
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Google Login */}
        <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
          <CardHeader className=" rounded-t-xl border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Globe className="w-6 h-6 text-blue-600" />
              <CardTitle className="text-xl font-semibold text-gray-800">
                Google Login
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Client ID
                </Label>
                <Input
                  name="clientId"
                  value={formData.clientId}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Client Secret
                </Label>
                <Input
                  name="clientSecret"
                  value={formData.clientSecret}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Redirect URI
                </Label>
                <Input
                  name="redirectUri"
                  value={formData.redirectUri}
                  disabled
                  className="border-gray-300 bg-gray-100 rounded-md"
                />
              </div>
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="googleLoginEnabled"
                  checked={formData.googleLoginEnabled}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, googleLoginEnabled: checked })
                  }
                  className="border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <Label
                  htmlFor="googleLoginEnabled"
                  className="text-sm font-medium text-gray-700"
                >
                  Enable
                </Label>
              </div>
            </div>
            <Button
              onClick={() => handleSubmit("googleLogin")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
            >
              Update
            </Button>
          </CardContent>
        </Card>

        {/* Logos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
            <CardHeader className=" rounded-t-xl border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <Image className="w-6 h-6 text-blue-600" />
                <CardTitle className="text-xl font-semibold text-gray-800">
                  Logo
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {formData.logoPath && !formData.logo && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Current Logo
                  </Label>
                  <img
                    src={`${
                      process.env.NEXT_PUBLIC_BACKEND_URL
                    }/${formData.logoPath.replace("\\", "/")}`}
                    alt="Current Logo"
                    className="max-w-xs h-auto rounded-md border border-gray-200"
                    onError={(e) => (e.target.style.display = "none")}
                  />
                </div>
              )}
              {formData.logo && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Preview New Logo
                  </Label>
                  <img
                    src={getPreviewUrl(formData.logo)}
                    alt="New Logo Preview"
                    className="max-w-xs h-auto rounded-md border border-gray-200"
                  />
                </div>
              )}
              <Input
                type="file"
                name="logo"
                onChange={handleFileChange}
                className="border-gray-300 rounded-md"
              />
              <Button
                onClick={() => handleSubmit("logo")}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
              >
                Update
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
            <CardHeader className="rounded-t-xl border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <Image className="w-6 h-6 text-blue-600" />
                <CardTitle className="text-xl font-semibold text-gray-800">
                  Small Logo
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {formData.smallLogoPath && !formData.smallLogo && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Current Small Logo
                  </Label>
                  <img
                    src={`${
                      process.env.NEXT_PUBLIC_BACKEND_URL
                    }/${formData.smallLogoPath.replace("\\", "/")}`}
                    alt="Current Small Logo"
                    className="max-w-xs h-auto rounded-md border border-gray-200"
                    onError={(e) => (e.target.style.display = "none")}
                  />
                </div>
              )}
              {formData.smallLogo && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Preview New Small Logo
                  </Label>
                  <img
                    src={getPreviewUrl(formData.smallLogo)}
                    alt="New Small Logo Preview"
                    className="max-w-xs h-auto rounded-md border border-gray-200"
                  />
                </div>
              )}
              <Input
                type="file"
                name="smallLogo"
                onChange={handleFileChange}
                className="border-gray-300 rounded-md"
              />
              <Button
                onClick={() => handleSubmit("smallLogo")}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
              >
                Update
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
            <CardHeader className=" rounded-t-xl border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <Image className="w-6 h-6 text-blue-600" />
                <CardTitle className="text-xl font-semibold text-gray-800">
                  Favicon
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {formData.faviconPath && !formData.favicon && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Current Favicon
                  </Label>
                  <img
                    src={`${
                      process.env.NEXT_PUBLIC_BACKEND_URL
                    }/${formData.faviconPath.replace("\\", "/")}`}
                    alt="Current Favicon"
                    className="w-12 h-12 rounded-md border border-gray-200"
                    onError={(e) => (e.target.style.display = "none")}
                  />
                </div>
              )}
              {formData.favicon && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Preview New Favicon
                  </Label>
                  <img
                    src={getPreviewUrl(formData.favicon)}
                    alt="New Favicon Preview"
                    className="w-12 h-12 rounded-md border border-gray-200"
                  />
                </div>
              )}
              <Input
                type="file"
                name="favicon"
                onChange={handleFileChange}
                className="border-gray-300 rounded-md"
              />
              <Button
                onClick={() => handleSubmit("favicon")}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
              >
                Update
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* SMTP Settings */}
        <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
          <CardHeader className=" rounded-t-xl border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Server className="w-6 h-6 text-blue-600" />
              <CardTitle className="text-xl font-semibold text-gray-800">
                SMTP Settings
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  SMTP Host
                </Label>
                <Input
                  name="smtpHost"
                  value={formData.smtpHost}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  SMTP Port
                </Label>
                <Input
                  name="smtpPort"
                  value={formData.smtpPort}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  SMTP User
                </Label>
                <Input
                  name="smtpUser"
                  value={formData.smtpUser}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  SMTP Password
                </Label>
                <Input
                  type="password"
                  name="smtpPassword"
                  value={formData.smtpPassword}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  SMTP Encryption
                </Label>
                <Input
                  name="smtpEncryption"
                  value={formData.smtpEncryption}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  SMTP From Mail Address
                </Label>
                <Input
                  type="email"
                  name="smtpFromMail"
                  value={formData.smtpFromMail}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  SMTP From Name
                </Label>
                <Input
                  name="smtpFromName"
                  value={formData.smtpFromName}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
            </div>
            <Button
              onClick={() => handleSubmit("smtpSettings")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
            >
              Update
            </Button>
          </CardContent>
        </Card>

        {/* Company Schema */}
        <Card className="border-none shadow-md rounded-xl bg-white hover:shadow-lg transition-shadow">
          <CardHeader className="rounded-t-xl border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Globe className="w-6 h-6 text-blue-600" />
              <CardTitle className="text-xl font-semibold text-gray-800">
                Company Schema
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Company Name
                </Label>
                <Input
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Legal Name
                </Label>
                <Input
                  name="legalName"
                  value={formData.legalName}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">URL</Label>
                <Input
                  type="url"
                  name="url"
                  value={formData.url}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Founding Date
                </Label>
                <Input
                  type="date"
                  name="foundingDate"
                  value={formData.foundingDate || ""}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Founder Name
                </Label>
                <Input
                  name="founderName"
                  value={formData.founderName}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Address Locality
                </Label>
                <Input
                  name="addressLocality"
                  value={formData.addressLocality}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Postal Code
                </Label>
                <Input
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Street Address
                </Label>
                <Input
                  name="streetAddress"
                  value={formData.streetAddress}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Address Region
                </Label>
                <Input
                  name="addressRegion"
                  value={formData.addressRegion}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Address Country
                </Label>
                <Input
                  name="addressCountry"
                  value={formData.addressCountry}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Country Code
                </Label>
                <Input
                  name="countryCode"
                  value={formData.countryCode}
                  onChange={handleChange}
                  className="border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-md"
                />
              </div>
            </div>
            <Button
              onClick={() => handleSubmit("companySchema")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md px-6 py-2 transition-colors"
            >
              Update
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

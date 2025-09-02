"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { FileText, BookOpen, Layers, ExternalLink } from "lucide-react";

const SiteMaps = () => {
  const [selectedSitemap, setSelectedSitemap] = useState(null);
  const [blogUrls, setBlogUrls] = useState([]);
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();

  const sitemaps = [
    {
      id: "services",
      name: "Services Sitemap",
      url: "/sitemap-services.xml",
      description: "View all service pages on our website",
      icon: <Layers className="mr-2" size={18} />,
      content: [
        { url: "/services/web-development", name: "Web Development" },
        { url: "/services/app-development", name: "App Development" },
        { url: "/services/ui-ux-design", name: "UI/UX Design" },
        { url: "/services/digital-marketing", name: "Digital Marketing" },
        { url: "/services/seo-optimization", name: "SEO Optimization" },
      ],
    },
    {
      id: "blogs",
      name: "Blog Sitemap",
      url: "/sitemap-blogs.xml",
      description: "Complete index of all blog posts and categories",
      icon: <BookOpen className="mr-2" size={18} />,
      content:
        blogUrls.length > 0
          ? blogUrls
          : [{ url: "", name: "Loading blog posts..." }],
    },
    {
      id: "pages",
      name: "Pages Sitemap",
      url: "/sitemap-pages.xml",
      description: "Map of all static pages and core website content",
      icon: <FileText className="mr-2" size={18} />,
      content: [
        { url: "/about", name: "About Us" },
        { url: "/contact", name: "Contact" },
        { url: "/faq", name: "FAQ" },
        { url: "/privacy-policy", name: "Privacy Policy" },
        { url: "/terms-of-service", name: "Terms of Service" },
      ],
    },
  ];

  const handleSitemapClick = (sitemapId) => {
    setSelectedSitemap(sitemapId);
  };

  const currentSitemap = selectedSitemap
    ? sitemaps.find((sitemap) => sitemap.id === selectedSitemap)
    : null;

  useEffect(() => {
    if (session) {
      fetchBlogs();
    }
  }, [session]);

  const parseXml = (xmlText) => {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "text/xml");
    const urls = xmlDoc.getElementsByTagName("url");
    const extractedUrls = [];

    for (let i = 0; i < urls.length; i++) {
      const loc = urls[i].getElementsByTagName("loc")[0];
      if (loc && loc.childNodes[0]) {
        const url = loc.childNodes[0].nodeValue;
        // Extract the path after yourwebsite.com
        const path = url.replace(/^https?:\/\/[^/]+/, "");
        // Create a readable name from the URL
        const name = path
          .split("/")
          .pop()
          .replace(/-/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase());
        extractedUrls.push({ url: path, name });
      }
    }

    return extractedUrls;
  };

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/sitemap-blogs.xml`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch sitemap: ${response.status}`);
      }

      const xmlText = await response.text();
      const parsedUrls = parseXml(xmlText);
      setBlogUrls(parsedUrls);
    } catch (error) {
      console.error("Error fetching sitemap:", error);
      setBlogUrls([{ url: "", name: "Failed to load blog posts" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-[750px] bg-gray-50">
      {/* Sidebar - becomes top bar on mobile */}
      <div className="w-full md:w-64 bg-white shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Navigation</h2>
        <nav>
          <ul>
            {sitemaps.map((sitemap) => (
              <li key={sitemap.id} className="mb-3">
                <button
                  onClick={() => handleSitemapClick(sitemap.id)}
                  className={`flex items-center w-full text-left p-2 rounded transition-colors ${
                    selectedSitemap === sitemap.id
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                  }`}
                  disabled={loading && sitemap.id === "blogs"}
                >
                  {sitemap.icon}
                  {sitemap.name}
                  {loading && sitemap.id === "blogs" && (
                    <span className="ml-2 inline-block h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          {!currentSitemap ? (
            <>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Site Maps
              </h1>
              <p className="text-gray-600 mb-8">
                Select a sitemap from the sidebar to view its contents.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sitemaps.map((sitemap) => (
                  <div
                    key={sitemap.id}
                    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <button
                      onClick={() => handleSitemapClick(sitemap.id)}
                      className="w-full text-left"
                      disabled={loading && sitemap.id === "blogs"}
                    >
                      <div className="p-6">
                        <div className="flex items-center mb-3">
                          <div className="bg-blue-100 p-2 rounded-full text-blue-600 mr-3">
                            {sitemap.icon}
                          </div>
                          <h3 className="font-semibold text-lg">
                            {sitemap.name}
                            {loading && sitemap.id === "blogs" && (
                              <span className="ml-2 inline-block h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                            )}
                          </h3>
                        </div>
                        <p className="text-gray-600 text-sm">
                          {sitemap.description}
                        </p>
                        <div className="mt-4 flex justify-end">
                          <span className="text-blue-600 text-sm font-medium">
                            View sitemap →
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="mb-6">
                <button
                  onClick={() => setSelectedSitemap(null)}
                  className="text-blue-600 hover:text-blue-800 flex items-center"
                >
                  ← Back to all sitemaps
                </button>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center mb-6">
                  <div className="bg-blue-100 p-3 rounded-full text-blue-600 mr-4">
                    {currentSitemap.icon}
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      {currentSitemap.name}
                    </h1>
                    <p className="text-gray-600">
                      {currentSitemap.description}
                    </p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h2 className="text-lg font-semibold mb-4">
                    URLs in this sitemap:
                  </h2>
                  {loading && currentSitemap.id === "blogs" ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  ) : (
                    <ul className="divide-y">
                      {currentSitemap.content.map((item, index) => (
                        <li key={index} className="py-3">
                          {item.url ? (
                            <Link
                              href={item.url}
                              className="flex items-center justify-between text-gray-700 hover:text-blue-600 group"
                            >
                              <span>{item.name}</span>
                              <div className="flex items-center text-gray-400 group-hover:text-blue-600">
                                <span className="text-sm mr-2">{item.url}</span>
                                <ExternalLink size={16} />
                              </div>
                            </Link>
                          ) : (
                            <div className="text-gray-500">{item.name}</div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default SiteMaps;

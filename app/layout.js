"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut, useSession, SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import {
  Users,
  BookOpen,
  FolderTree,
  FileText,
  Files,
  MessageSquare,
  Briefcase,
  ShoppingBag,
  Wrench,
  MoveRight,
  Menu,
  Upload,
  Bell,
  Settings,
  Bot,
  ImageIcon,
  LogOut,
  Loader2,
  CalendarCheck,
  ChevronDown,
  MessageSquareQuote,
  FileWarning,
  Network,
  University,
  MapPinned,
  FileUser,
} from "lucide-react";

import "@/app/globals.css";
import { subtract } from "@dnd-kit/utilities";

const navItems = [
  {
    href: "/admin/dashboard",
    icon: <Users className="w-5 h-5 text-[#434343]" />,
    text: "Users",
  },
  {
    href: "/admin/dashboard/blogs",
    icon: <BookOpen className="w-5 h-5 text-[#434343]" />,
    text: "Blogs",
  },
  {
    href: "/admin/category",
    icon: <FolderTree className="w-5 h-5 text-[#434343]" />,
    text: "Categories",
  },
  {
    text: "Pages",
    icon: <FileText className="w-5 h-5 text-[#434343]" />,
    subItems: [
      {
        href: "/admin/pages",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        text: "Dynamic Pages",
      },
      {
        href: "/admin/staticpages",
        icon: <Files className="w-5 h-5 text-[#434343]" />,
        text: "Static Pages",
      },
      // {
      //   href: "/admin/dashboard/forums",
      //   icon: <MessageSquare className="w-5 h-5 text-[#434343]" />,
      //   text: "Forum",
      // },
    ],
  },
  // {
  //   href: "/admin/products",
  //   icon: <ShoppingBag className="w-5 h-5 text-[#434343]" />,
  //   text: "Products",
  // },
  // {
  //   href: "/admin/career",
  //   icon: <Briefcase className="w-5 h-5 text-[#434343]" />,
  //   text: "Career",
  // },
  {
    href: "/admin/services",
    icon: <Wrench className="w-5 h-5 text-[#434343]" />,
    text: "Services",
  },
  {
    href: "/admin/redirect",
    icon: <MoveRight className="w-5 h-5 text-[#434343]" />,
    text: "301 Redirects",
  },
  {
    href: "/admin/menu",
    icon: <Menu className="w-5 h-5 text-[#434343]" />,
    text: "Menu",
  },
  // {
  //   href: "/admin/dashboard/gallery",
  //   icon: <ImageIcon className="w-5 h-5 text-[#434343]" />,
  //   text: "Gallery",
  // },
  {
    href: "/admin/events",
    icon: <CalendarCheck className="w-5 h-5 text-[#434343]" />,
    text: "Events",
  },
  {
    icon: <FileUser className="w-5 h-5 text-[#434343]" />,
    text: "Jobs",
    subItems: [
      {
        text: "Jobs",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/jobs",
      },
      {
        text: "Job Category Master",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/job_category_master",
      },
      {
        text: "Job Categories",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/job_categories",
      },
      
    ]
  },

  {
    icon: <FileUser className="w-5 h-5 text-[#434343]" />,
    text: "Forums",
    subItems: [
      {
        text: "Forums Categories",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/forumscategories",
      },
      {
        text: "Forums Post",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/forumspost",
      },
      // {
      //   text: "Job Categories",
      //   icon: <FileText className="w-5 h-5 text-[#434343]" />,
      //   href: "/admin/job_categories",
      // },
      
    ]
  },
  // {
  //   href: "/admin/dashboard/testimonials",
  //   icon: <MessageSquareQuote className="w-5 h-5 text-[#434343]" />,
  //   text: "Testimonials",
  // },
  // {
  //   href: "/admin/import",
  //   icon: <Upload className="w-5 h-5 text-[#434343]" />,
  //   text: "Import",
  // },
  // {
  //   href: "/admin/notifications",
  //   icon: <Bell className="w-5 h-5 text-[#434343]" />,
  //   text: "Notifications",
  // },

  {
    icon: <MapPinned className="w-5 h-5 text-[#434343]" />,
    text: "Location",
    subItems: [
    
      {
        text: "Countries List",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/location/countries"
      },
      {
        text: "States List",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/location/states"
      },
      {
        text: "Cities List",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/location/cities"
      },
    ]
  },
  {
    text: "Universities",
    icon: <University className="w-5 h-5 text-[#434343]" />,
    subItems: [
      {
        text: "Universities List",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/universities"
      },
      
    ]
  },
  {
    text: "Colleges",
    icon: <University className="w-5 h-5 text-[#434343]" />,
    subItems: [
      {
        text: "Colleges List",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/colleges"
      },
      {
        text: "Universities List",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/universitiesList"
      }
    ]
  },
  {
    text: "Courses",
    icon: <University className="w-5 h-5 text-[#434343]" />,
    subItems: [
      {
        text:"Courses List",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/courses"
      },
      {
        text:"Course Type",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/course_type"
      },
      {
        text:"Course Level",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/course_level"
      },
      {
        text:"Course Stream",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/course_stream"
      },
      {
        text:"Course Group",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        href: "/admin/course_group"
      },
    ]
  },
  {
    text: "Products",
    icon: <FileText className="w-5 h-5 text-[#434343]" />,
    subItems: [
      {
        href: "/admin/products",
        icon: <FileText className="w-5 h-5 text-[#434343]" />,
        text: "Product List",
      },
      {
        href: "/admin/products/brand",
        icon: <Files className="w-5 h-5 text-[#434343]" />,
        text: "Brand",
      },
      {
        href: "/admin/products/category",
        icon: <Files className="w-5 h-5 text-[#434343]" />,
        text: "Category",
      },
      {
        href: "/admin/products/type",
        icon: <Files className="w-5 h-5 text-[#434343]" />,
        text: "Material Type",
      },
      // {
      //   href: "/admin/dashboard/forums",
      //   icon: <MessageSquare className="w-5 h-5 text-[#434343]" />,
      //   text: "Forum",
      // },
    ],
  },
  {
    href: "/admin/settings",
    icon: <Settings className="w-5 h-5 text-[#434343]" />,
    text: "Settings",
  },
  {
    href: "/admin/robot",
    icon: <Bot className="w-5 h-5 text-[#434343]" />,
    text: "Robot.txt",
  },
  // {
  //   href: "/admin/dashboard/logs",
  //   icon: <FileWarning className="w-5 h-5 text-[#434343]" />,
  //   text: "Err logs",
  // },
  {
    href: "/admin/dashboard/sitemaps",
    icon: <Network className="w-5 h-5 text-[#434343]" />,
    text: "Sitemap",
  },
];

function NavItem({ href, icon, text, subItems, sidebarCollapsed }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const isActive = href && pathname === href;
  const hasSubItems = subItems && subItems.length > 0;

  const isSubItemActive =
    hasSubItems && subItems.some((item) => item.href === pathname);

  useEffect(() => {
    if (isSubItemActive) setIsOpen(true);
  }, [isSubItemActive, pathname]);

  return (
    <li className="relative group w-full">
      {hasSubItems ? (
        <>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`flex items-center w-full space-x-2 py-1.5 rounded-lg transition-all duration-200 ${
              isSubItemActive ? "hover:bg-[#efeff0]" : "hover:"
            }  ${sidebarCollapsed ? "justify-center" : "justify-between"}`}
          >
            <div className="flex items-center space-x-2">
              <span className="text-gray-500 w-[40px] h-[40px] flex items-center justify-center bg-[#efeff0] rounded-[50%]">
                {icon}
              </span>
              {!sidebarCollapsed && (
                <span className="text-sm font-medium text-gray-700">
                  {text}
                </span>
              )}
            </div>
            {!sidebarCollapsed && (
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            )}
          </button>

          {/* Dropdown (inline if expanded, hover if collapsed) */}
          <div
            className={`${
              sidebarCollapsed
                ? "absolute left-full top-0 ml-0 w-48 bg-[#efeff0] shadow-lg rounded-md p-2 hidden group-hover:block z-20"
                : `transition-all duration-300 ease-in-out ${
                    isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                  }`
            }`}
          >
            <ul
              className={`${
                sidebarCollapsed
                  ? "space-y-1"
                  : "mt-0.5 ml-6 pl-2 border-l-2 border-gray-200"
              }`}
            >
              {subItems.map((subItem) => {
                const isSubActive = pathname === subItem.href;

                return (
                  <li key={subItem.text} className="justify-between">
                    <Link
                      href={subItem.href}
                      className={`flex items-center space-x-2 py-1 px-2 rounded-lg transition-all duration-200 group ${
                        isSubActive ? "" : "hover:bg-gray-100"
                      }`}
                    >
                      <span className="text-gray-400 group-hover:text-gray-500">
                        {subItem.icon}
                      </span>
                      <span className="text-sm text-gray-600 group-hover:text-gray-700">
                        {subItem.text}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      ) : (
        <Link
          href={href}
          className={`flex items-center space-x-2 rounded-lg transition-all duration-200 relative ${
            isActive
              ? " scale-[0.98] "
              : "hover:bg-[#efeff0] hover:scale-[0.98]"
          }  ${sidebarCollapsed ? "justify-center" : "justify-start"}`}
        >
          <span
            className={`text-gray-500 w-[40px] h-[40px] flex items-center justify-center bg-[#efeff0] rounded-[50%] ${
              isActive
                ? "bg-[#efeff0] "
                : "hover:bg-[#efeff0] hover:scale-[0.98]"
            }`}
          >
            {icon}
          </span>
          {!sidebarCollapsed && (
            <span className="text-sm font-medium text-gray-700">{text}</span>
          )}
          {sidebarCollapsed && (
            <span className="absolute left-full ml-2 w-max px-2 py-1 bg-[#efeff0] border rounded shadow text-sm hidden group-hover:block z-10">
              {text}
            </span>
          )}
        </Link>
      )}
    </li>
  );
}

export default function RootLayout({ children, session }) {
  return (
    <html lang="en">
      <head />
      <body className="text-gray-700 h-screen overflow-hidden">
        <SessionProvider session={session}>
          <AdminLayout>{children}</AdminLayout>
        </SessionProvider>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}

function AdminLayout({ children }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login" || pathname === "/";
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (!isLoginPage && status === "unauthenticated") {
      router.push("/admin/login");
    }
  }, [isLoginPage, status, router]);

  if (!isLoginPage && status === "loading") {
    return (
      <div className="h-screen flex items-center justify-center bg-[#efeff0]">
        <div className="flex items-center gap-3">
          <Loader2 className="w-6 h-6 text-[#434343] animate-spin" />
          <span className="text-gray-700 font-medium">
            Checking authentication...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen">
      {isLoginPage ? (
        <main className="flex items-center justify-center h-full">
          {children}
        </main>
      ) : (
        <div className="flex h-screen justify-between">
          <aside
            className={`h-screen transition-all duration-300 overflow-y-auto overflow-x-hidden   ${
              sidebarCollapsed ? "w-24" : "w-64"
            }`}
          >
            <div
              className={`p-2 flex items-center ${
                sidebarCollapsed ? "justify-center" : "justify-between"
              }`}
            >
              {!sidebarCollapsed && (
                <Image
                 src="/logo1.png"
                  alt="logo"
                  width={180}
                  height={170}
                  // className="ml-10 "
                />
              )}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-1 rounded-md hover:bg-gray-100"
              >
                <Menu className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <nav className="">
              <ul className="flex flex-col space-y-1.5 justify-center items-center pl-[10px]">
                {navItems.map((item) => (
                  <NavItem
                    key={item.text}
                    {...item}
                    sidebarCollapsed={sidebarCollapsed}
                  />
                ))}
              </ul>
            </nav>
          </aside>

          <div className="flex-1 flex flex-col h-screen">
            <header className="p-2 flex justify-between items-center border-b-[#43434320] border-b">
              <h1 className="text-xl font-semibold text-gray-700">
                Admin Dashboard
              </h1>
              <UserProfile />
            </header>
            <main className="p-6 flex-1 overflow-y-auto">{children}</main>
          </div>
        </div>
      )}
    </div>
  );
}

function UserProfile() {
  const { data: session } = useSession();
  if (!session) return null;

  const user = session.user;
  const firstLetter = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <div className="flex items-center gap-4 p-3 rounded-lg transition-colors">
      <div className="w-[40px] h-[40px] bg-[#efeff0] text-[#000] rounded-full flex items-center justify-center text-sm font-medium shadow-sm">
        {firstLetter}
      </div>
      <span className="text-gray-800 font-medium flex-grow truncate">
        {user.name}
      </span>
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 rounded-md hover:bg-gray-100 transition-all"
      >
        <LogOut className="w-4 h-4" />
        <span>Logout</span>
      </button>
    </div>
  );
}

const handleLogout = async () => {
  try {
    await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/logout`, {
      method: "POST",
      credentials: "include",
    });

    await signOut({ callbackUrl: "/admin/login" });
  } catch (error) {
    console.error("Logout failed", error);
  }
};

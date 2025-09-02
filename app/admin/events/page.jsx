"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Info, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import ConfirmModal from "@/components/ConfirmModal"; // Import the modal
import { toast } from "react-hot-toast";
import { EventsApi } from "@/Data/Endpoints/events";
import EventTypeModal from "@/components/events/event type/event-type-modal";

export default function EventsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false); // Modal state
  const [eventToDelete, setEventToDelete] = useState(null); // Track event to delete


  const fetch = async () => {
    try {

      const response = await EventsApi.list()
    } catch (error) {
      console.log(error)
    }
  }

  const fetchEvents = async () => {
    try {
      // const test=await EventsApi.list()

      // console.log(test)
      const response = await EventsApi.list()

      if (response?.statusText != 'OK') {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = response?.data
      setEvents(data.events || []);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {

    if (session?.accessToken) {
      fetchEvents();
    }
  }, [session]);


  const [eventTypeModal, setEventTypes] = useState(false)
  const handleEventTypeOpen = () => {
    setEventTypes(true)
  }

  const handleEventModalClose = () => {
    setEventTypes(false)
  }

  // Function to format date in a readable way
  const formatDate = (dateString) => {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Check if event is upcoming, ongoing, or past
  const getEventStatus = (startDate, endDate) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start)
      return { status: "upcoming", badge: "bg-blue-100 text-blue-800" };
    if (now > end)
      return { status: "past", badge: "bg-gray-100 text-gray-800" };
    return { status: "ongoing", badge: "bg-green-100 text-green-800" };
  };

  // Render HTML content safely
  const renderHTML = (html) => {
    return { __html: html };
  };

  // Handle edit button click
  const handleEdit = (eventId) => {
    router.push(`/admin/events/${eventId}`);
  };

  // Handle delete button click (open modal)
  const handleDeleteClick = (eventId) => {
    setEventToDelete(eventId);
    setIsModalOpen(true);
  };

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (!eventToDelete) return;

    try {
      toast.loading("Deleting...", { id: "deleting" });
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/delete/event/${eventToDelete}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
          credentials: "include",
        }
      );

      const result = await response.json();

      if (response.ok) {
        // Remove the deleted event from the state
        setEvents(events.filter((event) => event.id !== eventToDelete));
        toast.success("Event deleted successfully!", { id: "deleting" });
      } else {
        toast.error(result.err || "Failed to delete event", { id: "deleting" });
      }
    } catch (error) {
      console.error("Error deleting event:", error);
      toast.error("Error deleting event: " + error.message, { id: "deleting" });
    } finally {
      setIsModalOpen(false);
      setEventToDelete(null);
    }
  };

  // Handle modal close
  const handleModalClose = () => {
    setIsModalOpen(false);
    setEventToDelete(null);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Events</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="w-full">
              <CardHeader>
                <Skeleton className="h-8 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-6 w-1/3" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }


  return (
    <>
      <EventTypeModal isOpen={eventTypeModal} onClose={handleEventModalClose} />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Events</h1>
            <p className="text-gray-500 mb-8">
              Manage and view all your scheduled events
            </p>
          </div>
          <div>
            <Button
              onClick={handleEventTypeOpen}
              className="ml-auto bg-[#000] hover:bg-primary/90"
            >
              <Plus className="mr-2 h-4 w-4" /> Create Events
            </Button>
          </div>
        </div>

        {events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const { status, badge } = getEventStatus(
                event.event_start_date,
                event.event_end_date
              );

              return (
                <Card
                  key={event.id}
                  className="w-full hover:shadow-lg filter-box transition-shadow"
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-xl">{event.title}</CardTitle>
                      <Badge className={badge}>{status}</Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {event.summary}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="text-sm font-medium">Start Date</p>
                          <p className="text-sm text-gray-500">
                            {formatDate(event.event_start_date)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <div>
                          <p className="text-sm font-medium">End Date</p>
                          <p className="text-sm text-gray-500">
                            {formatDate(event.event_end_date)}
                          </p>
                        </div>
                      </div>

                      <Tabs defaultValue="top" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="top">Top Info</TabsTrigger>
                          <TabsTrigger value="bottom">Bottom Info</TabsTrigger>
                        </TabsList>
                        <TabsContent
                          value="top"
                          className="max-h-48 overflow-auto"
                        >
                          {event.top_description ? (
                            <div
                              className="text-sm"
                              dangerouslySetInnerHTML={renderHTML(
                                event.top_description
                              )}
                            />
                          ) : (
                            <p className="text-sm text-gray-500">
                              No top description available
                            </p>
                          )}
                        </TabsContent>
                        <TabsContent
                          value="bottom"
                          className="max-h-48 overflow-auto"
                        >
                          {event.bottom_description ? (
                            <div
                              className="text-sm"
                              dangerouslySetInnerHTML={renderHTML(
                                event.bottom_description
                              )}
                            />
                          ) : (
                            <p className="text-sm text-gray-500">
                              No bottom description available
                            </p>
                          )}
                        </TabsContent>
                      </Tabs>
                    </div>
                  </CardContent>

                  <CardFooter className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => handleEdit(event.id)}
                      className="px-3 py-1 text-sm bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(event.id)}
                      className="px-3 py-1 text-sm bg-red-50 text-red-700 rounded-md hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-lg">
            <Info className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-xl font-medium text-gray-700">
              No events available
            </h3>
            <p className="text-gray-500 mt-2">
              Create your first event to get started
            </p>
            <button
              onClick={handleEventTypeOpen}
              className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Create Event
            </button>
          </div>
        )}

        {/* Confirm Modal */}
        <ConfirmModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          onConfirm={handleDeleteConfirm}
          message="Are you sure you want to delete this event? This action cannot be undone."
        />
      </div>
    </>

  );
}

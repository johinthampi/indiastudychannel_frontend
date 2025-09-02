"use client";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { EventCreateTypes } from "@/utils/Data Functions/event-create-types";
import { CommonUrl } from "@/utils/common-url";
import { useRouter } from "next/navigation";

export default function EventTypeModal({ isOpen, onClose, createPage = false, currentEvent,handleEventTypeChange }) {
    const [selectedType, setSelectedType] = useState(null);
    const router = useRouter()
    const handleSubmit = () => {
        if (selectedType) {
            // Do something with selectedType (e.g., navigate or store)
            // onClose();
            if (!createPage) {
                router.push(`${CommonUrl}/events/create/${selectedType}`)
            } else {
                handleEventTypeChange(selectedType)
                onClose()
            }
        }
    };

    const getEventType = () => {
        const result = EventCreateTypes.find((obj => obj?.type == currentEvent))
        return result
    }


    useEffect(() => {
        const defaultV = getEventType()
        setSelectedType(defaultV?.url);
    }, [currentEvent])


    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <span>Select Event Type</span>
                    </DialogTitle>
                </DialogHeader>

                <div key={currentEvent} className="space-y-2">
                    {EventCreateTypes?.map((event, index) => (
                        <label
                            key={index}
                            className="flex items-center gap-2 cursor-pointer"
                        >
                            <input
                                type="radio"
                                name="eventType"
                                value={event.url}
                                checked={selectedType === event.url}
                                onChange={() => setSelectedType(event.url)}
                            />
                            {event.type}
                        </label>
                    ))}
                </div>

                <DialogFooter className="mt-4">
                    <Button
                        onClick={handleSubmit}
                        disabled={!selectedType}
                    >
                        Select
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

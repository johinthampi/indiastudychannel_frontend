'use client';

import CreateEvent from '@/components/events/create/event-create';
import { EventCreateTypes } from '@/utils/Data Functions/event-create-types';
import { notFound, useRouter } from 'next/navigation'; // or 'next/router' in older versions
import { usePathname } from 'next/navigation';
import React, { useEffect } from 'react';

function StandardEvent() {
    const router = useRouter();
    const pathname = usePathname(); // gets the current route path

    useEffect(() => {
        const currentFormat = pathname.split('/')
        const findPath = EventCreateTypes.find(obj => obj?.url == currentFormat[currentFormat?.length - 1])
        if (!findPath) {
            notFound()
        }
    }, [])
    return (
        <div>
            <CreateEvent />
        </div>
    );
}

export default StandardEvent;

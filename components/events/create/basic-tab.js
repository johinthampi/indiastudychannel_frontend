import CreateGrid from '@/components/common/create-items/create-grid';
import RadioInput from '@/components/common/forms/radio-input';
import RichTextEditorInput from '@/components/common/forms/rich-text-input';
import TextAreaInput from '@/components/common/forms/text-area-input';
import TextInput from '@/components/common/forms/text-input';
import React from 'react';
import { useForm, useWatch } from 'react-hook-form';

function EventBasicTab({ control, setValue }) {


    const ctf_format = useWatch({ control, name: 'ctf_format' });
    const free_or_paid = useWatch({ control, name: 'free_or_paid' });

    const paymentOptions = [
        { label: 'Free', value: 'Free' },
        { label: 'Paid', value: 'Paid' },
    ];

    const ctfFormatOptions = [
        { label: 'Team', value: 'Team' },
        { label: 'Solo', value: 'Solo' },
    ];

    const eventMode = [
        { label: 'Online', value: 'Online' },
        { label: 'Physical', value: 'Physical' },
    ];

    const handleCTFFormatChange = () => {
        setValue('ctf_team_size', null)
    }

    const handleFreePaidChange = () => {
        setValue('ticket_cost', null)
    }


    return (
        <div className="space-y-6">
            {/* Event Info */}
            <CreateGrid isDouble>
                <TextInput
                    control={control}
                    name="event_name"
                    label="Event Name"
                    placeholder="Enter event name"
                    isRequired
                />
                <TextInput
                    control={control}
                    name="slug"
                    label="Slug"
                    placeholder="Enter slug"
                    isRequired
                    isSlug
                    watchKey="event_name"
                />

            </CreateGrid>

            <CreateGrid>
                <TextInput
                    control={control}
                    name="title"
                    label="Title"
                    placeholder="Enter event title"
                    isRequired
                />
            </CreateGrid>

            <TextAreaInput
                control={control}
                name="summary"
                label="Summary"
                placeholder="Short summary of the event"
            />

            <CreateGrid >

                <RadioInput
                    control={control}
                    name="event_mode"
                    label="Event Mode"
                    options={eventMode}
                    isRequired
                />

            </CreateGrid>


            {/* Ticket Info */}
            <CreateGrid isDouble>

                <RadioInput
                    control={control}
                    name="free_or_paid"
                    label="Free or Paid"
                    options={paymentOptions}
                    onChange={handleFreePaidChange}
                    isRequired
                />

                <TextInput
                    type="number"
                    control={control}
                    name="ticket_cost"
                    label="Ticket Cost"
                    placeholder="Enter ticket cost"
                    disabled={!free_or_paid || free_or_paid == 'Free'}
                />
            </CreateGrid>

            <CreateGrid isDouble>
                <TextInput
                    type="number"
                    control={control}
                    name="max_ticket_count"
                    label="Max Ticket Count"
                    placeholder="Enter ticket count"
                />
                <TextInput
                    type="number"
                    control={control}
                    name="sold_ticket_count"
                    label="Sold Ticket Count"
                    disabled
                />

            </CreateGrid>

            {/* CTF Settings */}
            <CreateGrid isDouble>
                <TextInput
                    control={control}
                    name="ctf_sub_domain"
                    label="CTF Sub Domain"
                    placeholder="e.g., ctf.yourdomain.com"
                />
                <TextInput
                    control={control}
                    name="ctf_api_key"
                    label="CTF API Key"
                    placeholder="Enter API Key"
                />
            </CreateGrid>

            <CreateGrid isDouble>
                <RadioInput
                    onChange={handleCTFFormatChange}
                    control={control}
                    name="ctf_format"
                    label="CTF Format"
                    options={ctfFormatOptions}
                    isRequired
                />
                <TextInput
                    disabled={!ctf_format || ctf_format == 'Solo'}
                    type="number"
                    control={control}
                    name="ctf_team_size"
                    label="CTF Team Size"
                    placeholder="Enter team size"
                />
            </CreateGrid>

            {/* Scheduling */}
            <CreateGrid isDouble>
                <TextInput
                    type="date"
                    control={control}
                    name="event_start_date"
                    label="Event Start Date"
                />
                <TextInput
                    type="date"
                    control={control}
                    name="event_end_date"
                    label="Event End Date"
                />
            </CreateGrid>

            {/* Extra Info */}

            <RichTextEditorInput
                control={control}
                name="venue"
                label="Venue"
                placeholder="Enter venue"
            />

            <RichTextEditorInput
                control={control}
                name="why_participate"
                label="Why Participate"
                placeholder="Explain why users should participate"
            />

            <RichTextEditorInput
                control={control}
                name="speakers"
                label="Speakers"

            />

            <RichTextEditorInput
                control={control}
                name="key_benefits"
                label="Key Benefits"

            />

            <RichTextEditorInput
                control={control}
                name="content"
                label="Content"
                placeholder="Write the detailed event content..."
            />

            <RichTextEditorInput
                control={control}
                name="faq"
                label="Faq"

            />
        </div>
    );
}

export default EventBasicTab;

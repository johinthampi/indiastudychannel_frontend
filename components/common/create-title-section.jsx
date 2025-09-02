import React from 'react'
import { Button } from "@/components/ui/button";

function CreateTitleSection({ title, subTitle, buttonText }) {
    return (

        <div className="bg-white filter-box rounded-lg p-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">{title || 'Create'}</h1>
                    <p className="text-gray-600 mt-1">{subTitle}</p>
                </div>
                <Button
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                    {buttonText || 'Save'}
                </Button>
            </div>
        </div>
    )
}

export default CreateTitleSection
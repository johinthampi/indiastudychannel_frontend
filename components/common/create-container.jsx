import React from 'react'
import CreateTabs from './create-tabs'
import FeaturedSection from './FeaturedSection'

function CreateContainer({ title, children,control,isShowFeaturedSection=true }) {
    return (
        <div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <div className="bg-white filter-box rounded-lg overflow-hidden">
                        <div className="border-b border-gray-200 px-6 py-4">
                            <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
                        </div>
                        {children}
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <div className="bg-white shadow-md rounded-lg overflow-hidden p-6 space-y-6">
                        {
                            isShowFeaturedSection &&
                            <FeaturedSection control={control} />
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CreateContainer
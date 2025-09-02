import React from 'react'
import SEO from './SEO';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function CreateTabs({ tabs, isSEO = true,control }) {



    return (
        <div className="p-6">
            <Tabs defaultValue={tabs[0]?.label} className="w-full">
                <TabsList className="mb-6 bg-gray-50 p-1 rounded-lg border border-gray-200">

                    {
                        tabs?.map((obj, index) => (
                            <TabsTrigger
                                key={index}
                                value={obj?.label}
                                className="data-[state=active]:bg-[#130240] data-[state=active]:text-white"
                            >
                                {obj?.label}
                            </TabsTrigger>

                        ))
                    }

                    {
                        isSEO &&
                        <TabsTrigger
                            value="seo"
                            className="data-[state=active]:bg-[#130240] data-[state=active]:text-white"
                        >
                            SEO
                        </TabsTrigger>

                    }
                </TabsList>

                {
                    tabs?.map((obj, index) => (
                        <TabsContent key={index} value={obj?.label}>
                                {obj?.componenet}
                        </TabsContent>
                    ))
                }

                {
                    isSEO &&

                    <TabsContent value="seo">
                        <div className="space-y-6">
                            <SEO control={control} />
                        </div>
                    </TabsContent>
                }
            </Tabs>
        </div>
    )
}

export default CreateTabs
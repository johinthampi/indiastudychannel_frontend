import React from 'react'

function CreateGrid({ isDouble = false, children }) {
    return (
        <div className={`grid grid-cols-${isDouble ? '2' : '1'} md:grid-cols-${isDouble ? '2' : '1'} gap-4`}>
                {children}
        </div>
    )
}

export default CreateGrid
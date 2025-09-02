import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export const staticPageService = {
    // Create a new static page
    createStaticPage: async (pageData) => {
        try {
            // Create both the static page structure and content in a single request
            const response = await axios.post(`/api/static-page/${pageData.name}`, {
                title: pageData.title,
                name: pageData.name,
                slug: pageData.slug,
                status: pageData.status,
                fields: pageData.fields,
                content: JSON.stringify(pageData.content)
            });

            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get all static pages
    getAllStaticPages: async (query = '') => {
        try {
            const response = await axios.get(`${API_URL}/admin/staticpage${query ? `?query=${query}` : ''}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Get static page details by slug
    getStaticPageDetails: async (slug) => {
        try {
            const response = await axios.get(`${API_URL}/admin/staticpage/${slug}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Update static page
    updateStaticPage: async (id, pageData) => {
        try {
            const response = await axios.put(`${API_URL}/admin/staticpage/${id}`, pageData);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Delete static page
    deleteStaticPage: async (id) => {
        try {
            const response = await axios.delete(`${API_URL}/admin/staticpage/${id}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    }
};
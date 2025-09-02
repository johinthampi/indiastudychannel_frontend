
import axios from 'axios';
import { getSession, signOut } from "next-auth/react";

const http = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
});


http.interceptors.request.use(
    async (config) => {
        const session = await getSession();    
        // console.log(session)    
        if (session?.accessToken) {
            config.headers.Authorization = `Bearer ${session?.accessToken}`; // Attach token
        } 
        return config;
    },
    (error) => { 
        return Promise.reject(error);
    }
);


// Response interceptor for handling unauthorized errors
http.interceptors.response.use(
    'hello',
    function (response) {
        if (response?.response?.status === 401 || response?.response?.statusText === 'Unauthorized') {
            // console.log("Sign out now");
            signOut({ callbackUrl: '/login' });
        }
        return response;
    },
    function (error) {
        // Handle errors here if needed
        return Promise.reject(error);
    }
);

const { get, post, put, delete: del } = http

export { get, post, put, del };

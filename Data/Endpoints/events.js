import { get, post } from "../config/http";

export const EventsApi = {
    list: (data) => get('/admin/get/event/all', { params: data }),
    save: (data) => post('/admin/add/event/new', data),
}

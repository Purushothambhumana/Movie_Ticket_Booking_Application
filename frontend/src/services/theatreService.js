import axiosInstance from '../utils/axiosConfig';

const theatreService = {
    getAllTheatres: async () => {
        const response = await axiosInstance.get('/theatres');
        return response.data;
    },

    getTheatresByCity: async (city) => {
        const response = await axiosInstance.get(`/theatres/city/${city}`);
        return response.data;
    },

    createTheatre: async (theatreData) => {
        const response = await axiosInstance.post('/theatres', theatreData);
        return response.data;
    },

    createScreen: async (screenData) => {
        const response = await axiosInstance.post('/theatres/screens', screenData);
        return response.data;
    },

    createSeats: async (screenId, seatData) => {
        await axiosInstance.post(`/theatres/screens/${screenId}/seats`, seatData);
    },

    getScreensByTheatreId: async (theatreId) => {
        const response = await axiosInstance.get(`/theatres/${theatreId}/screens`);
        return response.data;
    },

    deleteScreen: async (id) => {
        await axiosInstance.delete(`/theatres/screens/${id}`);
    },

    deleteTheatre: async (id) => {
        await axiosInstance.delete(`/theatres/${id}`);
    },
};

export default theatreService;

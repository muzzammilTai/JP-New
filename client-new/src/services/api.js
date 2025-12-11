import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:3000'
});

// Get featured accommodations (top rated or most viewed)
export const getFeaturedAccommodations = async () => {
    try {
        const res = await api.get('/api/accommodation/get-all-accommodation');
        // Backend returns: { success: true, data: { accommodations: [], pagination: {} } }
        const accommodations = res.data?.data?.accommodations || [];
        return accommodations.slice(0, 4); // return top 4
    } catch (error) {
        console.error("Error fetching accommodations:", error);
        return [];
    }
};

export const getAccommodations = async () => {
    try {
        const res = await api.get('/api/accommodation/get-all-accommodation');
        return res.data?.data?.accommodations || [];
    } catch (error) {
        console.error("Error fetching accommodations:", error);
        return [];
    }
}

// Review APIs
export const getReviews = async (accommodationId = null) => {
    try {
        const query = accommodationId ? `?accommodation=${accommodationId}` : '';
        const res = await api.get(`/api/reviews${query}`);
        return res.data?.items || [];
    } catch (error) {
        console.error("Error fetching reviews:", error);
        return [];
    }
};

export const submitReview = async (reviewData) => {
    const res = await api.post('/api/reviews', reviewData);
    return res.data;
};

export default api;

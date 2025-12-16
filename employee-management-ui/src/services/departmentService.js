import apiClient from './apiClient';

export const departmentService = {
    getAll: async () => {
        const response = await apiClient.get('/departments');
        return response.data;
    },

    getById: async (code) => {
        const response = await apiClient.get(`/departments/${code}`);
        return response.data;
    },

    create: async (department) => {
        const response = await apiClient.post('/departments', department);
        return response.data;
    },

    update: async (code, department) => {
        const response = await apiClient.put(`/departments/${code}`, department);
        return response.data;
    },

    delete: async (code) => {
        await apiClient.delete(`/departments/${code}`);
    },
};

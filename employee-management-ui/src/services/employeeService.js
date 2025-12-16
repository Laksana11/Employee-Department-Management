import apiClient from './apiClient';

export const employeeService = {
    getAll: async () => {
        const response = await apiClient.get('/employees');
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/employees/${id}`);
        return response.data;
    },

    getByDepartment: async (departmentId) => {
        const response = await apiClient.get(`/employees/department/${departmentId}`);
        return response.data;
    },

    create: async (employee) => {
        const response = await apiClient.post('/employees', employee);
        return response.data;
    },

    update: async (id, employee) => {
        const response = await apiClient.put(`/employees/${id}`, employee);
        return response.data;
    },

    delete: async (id) => {
        await apiClient.delete(`/employees/${id}`);
    },
};

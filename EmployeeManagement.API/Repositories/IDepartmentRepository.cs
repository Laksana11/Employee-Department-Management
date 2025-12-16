using EmployeeManagement.API.Entities;

namespace EmployeeManagement.API.Repositories
{
    public interface IDepartmentRepository
    {
        Task<IEnumerable<Department>> GetAllAsync();
        Task<Department?> GetByCodeAsync(string code);
        Task<Department> CreateAsync(Department department);
        Task<bool> UpdateAsync(Department department);
        Task<bool> DeleteAsync(string code);
        Task<bool> DepartmentCodeExistsAsync(string code);
    }
}

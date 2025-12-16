using EmployeeManagement.API.DTOs;

namespace EmployeeManagement.API.Services;

public interface IDepartmentService
{
    Task<IEnumerable<DepartmentDto>> GetAllDepartmentsAsync();
    Task<DepartmentDto> GetDepartmentByCodeAsync(string code);
    Task<DepartmentDto> CreateDepartmentAsync(CreateDepartmentDto departmentDto);
    Task<DepartmentDto> UpdateDepartmentAsync(string code, UpdateDepartmentDto departmentDto);
    Task DeleteDepartmentAsync(string code);
}

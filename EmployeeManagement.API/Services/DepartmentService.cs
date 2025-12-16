using AutoMapper;
using EmployeeManagement.API.DTOs;
using EmployeeManagement.API.Entities;
using EmployeeManagement.API.Repositories;
using Microsoft.Data.SqlClient;

namespace EmployeeManagement.API.Services;

public class DepartmentService : IDepartmentService
{
    private readonly IDepartmentRepository _repository;
    private readonly IMapper _mapper;

    public DepartmentService(IDepartmentRepository repository, IMapper mapper)
    {
        _repository = repository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<DepartmentDto>> GetAllDepartmentsAsync()
    {
        var departments = await _repository.GetAllAsync();
        return _mapper.Map<IEnumerable<DepartmentDto>>(departments);
    }

    public async Task<DepartmentDto?> GetDepartmentByCodeAsync(string code)
    {
        var department = await _repository.GetByCodeAsync(code);

        if (department == null)
        {
            throw new KeyNotFoundException($"Department with Code {code} not found");
        }

        return _mapper.Map<DepartmentDto>(department);
    }

    public async Task<DepartmentDto> CreateDepartmentAsync(CreateDepartmentDto request)
    {
        if (await _repository.DepartmentCodeExistsAsync(request.DepartmentCode))
        {
            throw new ArgumentException("Department code already exists");
        }

        var department = _mapper.Map<Department>(request);
        department.IsActive = true;
        department.CreatedDate = DateTime.UtcNow;

        var createdDepartment = await _repository.CreateAsync(department);
        return _mapper.Map<DepartmentDto>(createdDepartment);
    }

    public async Task<DepartmentDto> UpdateDepartmentAsync(string code, UpdateDepartmentDto request)
    {
        if (code != request.DepartmentCode)
        {
             throw new ArgumentException("Department Code in URL and body must match");
        }

        var department = await _repository.GetByCodeAsync(code);
        if (department == null)
        {
            throw new KeyNotFoundException($"Department with Code {code} not found");
        }

        _mapper.Map(request, department);
        department.ModifiedDate = DateTime.UtcNow;

        await _repository.UpdateAsync(department);
        return _mapper.Map<DepartmentDto>(department);
    }

    public async Task DeleteDepartmentAsync(string code)
    {
        var department = await _repository.GetByCodeAsync(code);
        if (department == null)
        {
             throw new KeyNotFoundException($"Department with Code {code} not found");
        }
        await _repository.DeleteAsync(code);
    }
}

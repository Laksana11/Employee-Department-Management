using AutoMapper;
using EmployeeManagement.API.DTOs;
using EmployeeManagement.API.Entities;
using EmployeeManagement.API.Repositories;
using Microsoft.Data.SqlClient;

namespace EmployeeManagement.API.Services;

public class EmployeeService : IEmployeeService
{
    private readonly IEmployeeRepository _repository;
    private readonly IMapper _mapper;

    public EmployeeService(IEmployeeRepository repository, IMapper mapper)
    {
        _repository = repository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<EmployeeDto>> GetAllEmployeesAsync()
    {
        var employees = await _repository.GetAllAsync();
        return _mapper.Map<IEnumerable<EmployeeDto>>(employees);
    }

    public async Task<EmployeeDto?> GetEmployeeByIdAsync(int id)
    {
        var employee = await _repository.GetByIdAsync(id);

        if (employee == null)
        {
            throw new KeyNotFoundException($"Employee with ID {id} not found");
        }

        return _mapper.Map<EmployeeDto>(employee);
    }

    public async Task<IEnumerable<EmployeeDto>> GetEmployeesByDepartmentAsync(string departmentCode)
    {
        var employees = await _repository.GetByDepartmentAsync(departmentCode);
        return _mapper.Map<IEnumerable<EmployeeDto>>(employees);
    }

    public async Task<EmployeeDto> CreateEmployeeAsync(CreateEmployeeDto request)
    {
        if (await _repository.EmailExistsAsync(request.EmailAddress))
        {
            throw new ArgumentException("Email address already exists");
        }

        var today = DateTime.Today;
        var age = today.Year - request.DateOfBirth.Year;
        if (request.DateOfBirth.Date > today.AddYears(-age)) age--;

        if (age < 18)
        {
            throw new ArgumentException("Employee must be at least 18 years old");
        }

        var employee = _mapper.Map<Employee>(request);
        employee.Age = age; 
        employee.IsActive = true;
        employee.CreatedDate = DateTime.UtcNow;

        var createdEmployee = await _repository.CreateAsync(employee);
        return _mapper.Map<EmployeeDto>(createdEmployee);
    }

    public async Task<EmployeeDto> UpdateEmployeeAsync(int id, UpdateEmployeeDto request)
    {
        var employee = await _repository.GetByIdAsync(id);
        if (employee == null)
        {
            throw new KeyNotFoundException($"Employee with ID {id} not found");
        }

        if (await _repository.EmailExistsExcludingIdAsync(request.EmailAddress, id))
        {
            throw new ArgumentException("Email address already exists");
        }

        var today = DateTime.Today;
        var age = today.Year - request.DateOfBirth.Year;
        if (request.DateOfBirth.Date > today.AddYears(-age)) age--;

        if (age < 18)
        {
            throw new ArgumentException("Employee must be at least 18 years old");
        }

        _mapper.Map(request, employee);
        employee.EmployeeId = id;
        employee.Age = age; 
        employee.ModifiedDate = DateTime.UtcNow;

        await _repository.UpdateAsync(employee);
        return _mapper.Map<EmployeeDto>(employee);
    }

    public async Task DeleteEmployeeAsync(int id)
    {
        var employee = await _repository.GetByIdAsync(id);
        if (employee == null)
        {
             throw new KeyNotFoundException($"Employee with ID {id} not found");
        }
        await _repository.DeleteAsync(id);
    }
}

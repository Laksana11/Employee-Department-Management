using EmployeeManagement.API.DTOs;
using EmployeeManagement.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DepartmentsController : ControllerBase
{
    private readonly IDepartmentService _departmentService;

    public DepartmentsController(IDepartmentService departmentService)
    {
        _departmentService = departmentService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<DepartmentDto>>> GetDepartments()
    {
        var departments = await _departmentService.GetAllDepartmentsAsync();
        return Ok(departments);
    }

    [HttpGet("{code}")]
    public async Task<ActionResult<DepartmentDto>> GetDepartment(string code)
    {
        var department = await _departmentService.GetDepartmentByCodeAsync(code);
        return Ok(department);
    }

    [HttpPost]
    public async Task<ActionResult<DepartmentDto>> CreateDepartment([FromBody] CreateDepartmentDto request)
    {
        var department = await _departmentService.CreateDepartmentAsync(request);
        return Ok(department);
    }

    [HttpPut("{code}")]
    public async Task<ActionResult<DepartmentDto>> UpdateDepartment(string code, [FromBody] UpdateDepartmentDto request)
    {
        var department = await _departmentService.UpdateDepartmentAsync(code, request);
        return Ok(department);
    }

    [HttpDelete("{code}")]
    public async Task<ActionResult> DeleteDepartment(string code)
    {
        await _departmentService.DeleteDepartmentAsync(code);
        return Ok(new { success = true, message = "Department deleted successfully" });
    }
}

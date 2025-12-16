namespace EmployeeManagement.API.DTOs;

public class CreateDepartmentDto
{
    public string DepartmentCode { get; set; }
    public string DepartmentName { get; set; }
    public string? Description { get; set; }
}

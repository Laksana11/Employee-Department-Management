namespace EmployeeManagement.API.DTOs;

public class UpdateDepartmentDto
{
    public string DepartmentCode { get; set; }
    public string DepartmentName { get; set; }
    public string? Description { get; set; }
}

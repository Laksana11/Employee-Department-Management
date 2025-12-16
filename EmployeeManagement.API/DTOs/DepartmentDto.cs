namespace EmployeeManagement.API.DTOs;

public class DepartmentDto
{
    public string DepartmentCode { get; set; }
    public string DepartmentName { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedDate { get; set; }
    public DateTime? ModifiedDate { get; set; }
}

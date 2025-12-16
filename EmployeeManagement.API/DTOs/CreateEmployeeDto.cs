namespace EmployeeManagement.API.DTOs;

public class CreateEmployeeDto
{
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public string EmailAddress { get; set; }
    public DateTime DateOfBirth { get; set; }
    public decimal Salary { get; set; }
    public string DepartmentCode { get; set; }
    public string? PhoneNumber { get; set; }
    public string? Address { get; set; }
}

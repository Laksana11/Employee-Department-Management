using Dapper;
using EmployeeManagement.API.Entities;
using Microsoft.Data.SqlClient;
using System.Data;

namespace EmployeeManagement.API.Repositories
{
    public class EmployeeRepository : IEmployeeRepository
    {
        private readonly string _connectionString;

        public EmployeeRepository(IConfiguration configuration)
        {
            var connString = configuration.GetConnectionString("DefaultConnection");
            if (string.IsNullOrEmpty(connString))
            {
                throw new InvalidOperationException("Connection string 'DefaultConnection' not found");
            }
            _connectionString = connString;
        }

        private IDbConnection GetConnection()
        {
            return new SqlConnection(_connectionString);
        }

        public async Task<IEnumerable<Employee>> GetAllAsync()
        {
            using var connection = GetConnection();
            return await connection.QueryAsync<Employee>(
                "sp_GetAllEmployees",
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<Employee?> GetByIdAsync(int id)
        {
            using var connection = GetConnection();
            return await connection.QueryFirstOrDefaultAsync<Employee>(
                "sp_GetEmployeeById",
                new { EmployeeId = id },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<IEnumerable<Employee>> GetByDepartmentAsync(string departmentCode)
        {
            using var connection = GetConnection();
            return await connection.QueryAsync<Employee>(
                "sp_GetEmployeesByDepartment",
                new { DepartmentCode = departmentCode },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<Employee> CreateAsync(Employee employee)
        {
            using var connection = GetConnection();
            return await connection.QuerySingleAsync<Employee>(
                "sp_CreateEmployee",
                new 
                { 
                    FirstName = employee.FirstName,
                    LastName = employee.LastName,
                    EmailAddress = employee.EmailAddress,
                    DateOfBirth = employee.DateOfBirth,
                    Salary = employee.Salary,
                    DepartmentCode = employee.DepartmentCode,
                    PhoneNumber = employee.PhoneNumber,
                    Address = employee.Address
                },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<bool> UpdateAsync(Employee employee)
        {
            using var connection = GetConnection();
            var result = await connection.ExecuteAsync(
                "sp_UpdateEmployee",
                new 
                { 
                    EmployeeId = employee.EmployeeId,
                    FirstName = employee.FirstName,
                    LastName = employee.LastName,
                    EmailAddress = employee.EmailAddress,
                    DateOfBirth = employee.DateOfBirth,
                    Salary = employee.Salary,
                    DepartmentCode = employee.DepartmentCode,
                    PhoneNumber = employee.PhoneNumber,
                    Address = employee.Address
                },
                commandType: CommandType.StoredProcedure
            );
            return result > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            using var connection = GetConnection();
            await connection.ExecuteAsync(
                "sp_DeleteEmployee",
                new { EmployeeId = id },
                commandType: CommandType.StoredProcedure
            );
            return true;
        }

        public async Task<bool> EmailExistsAsync(string email)
        {
            using var connection = GetConnection();
            var count = await connection.ExecuteScalarAsync<int>(
                "sp_EmailExists",
                new { EmailAddress = email },
                commandType: CommandType.StoredProcedure
            );
            return count > 0;
        }

        public async Task<bool> EmailExistsExcludingIdAsync(string email, int id)
        {
            using var connection = GetConnection();
            var count = await connection.ExecuteScalarAsync<int>(
                "sp_EmailExistsExcludingId",
                new { EmailAddress = email, EmployeeId = id },
                commandType: CommandType.StoredProcedure
            );
            return count > 0;
        }
    }
}

using Dapper;
using EmployeeManagement.API.Entities;
using Microsoft.Data.SqlClient;
using System.Data;

namespace EmployeeManagement.API.Repositories
{
    public class DepartmentRepository : IDepartmentRepository
    {
        private readonly string _connectionString;

        public DepartmentRepository(IConfiguration configuration)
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

        public async Task<IEnumerable<Department>> GetAllAsync()
        {
            using var connection = GetConnection();
            return await connection.QueryAsync<Department>(
                "sp_GetAllDepartments",
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<Department?> GetByCodeAsync(string code)
        {
            using var connection = GetConnection();
            return await connection.QueryFirstOrDefaultAsync<Department>(
                "sp_GetDepartmentByCode",
                new { DepartmentCode = code },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<Department> CreateAsync(Department department)
        {
            using var connection = GetConnection();
            return await connection.QuerySingleAsync<Department>(
                "sp_CreateDepartment",
                new 
                { 
                    DepartmentCode = department.DepartmentCode,
                    DepartmentName = department.DepartmentName,
                    Description = department.Description
                },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<bool> UpdateAsync(Department department)
        {
            using var connection = GetConnection();
            var result = await connection.ExecuteAsync(
                "sp_UpdateDepartment",
                new 
                { 
                    DepartmentCode = department.DepartmentCode, 
                    DepartmentName = department.DepartmentName,
                    Description = department.Description
                },
                commandType: CommandType.StoredProcedure
            );
            return result > 0;
        }

        public async Task<bool> DeleteAsync(string code)
        {
            using var connection = GetConnection();
            await connection.ExecuteAsync(
                "sp_DeleteDepartment",
                new { DepartmentCode = code },
                commandType: CommandType.StoredProcedure
            );
            return true;
        }

        public async Task<bool> DepartmentCodeExistsAsync(string code)
        {
            using var connection = GetConnection();
            var count = await connection.ExecuteScalarAsync<int>(
                "sp_DepartmentCodeExists",
                new { DepartmentCode = code },
                commandType: CommandType.StoredProcedure
            );
            return count > 0;
        }
    }
}

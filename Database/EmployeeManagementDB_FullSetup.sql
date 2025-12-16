USE master;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'EmployeeDepartmentManagementDB')
BEGIN
    CREATE DATABASE EmployeeDepartmentManagementDB;
    PRINT 'Database EmployeeDepartmentManagementDB created successfully!';
END
ELSE
BEGIN
    PRINT 'Database EmployeeDepartmentManagementDB already exists.';
END
GO

USE EmployeeDepartmentManagementDB;
GO


IF OBJECT_ID('FK_Employees_Departments', 'F') IS NOT NULL
    ALTER TABLE Employees DROP CONSTRAINT FK_Employees_Departments;
GO

IF OBJECT_ID('dbo.Employees', 'U') IS NOT NULL
    DROP TABLE dbo.Employees;
GO

IF OBJECT_ID('dbo.Departments', 'U') IS NOT NULL
    DROP TABLE dbo.Departments;
GO

-- Step 3: Create Departments Table
CREATE TABLE Departments (
    DepartmentCode NVARCHAR(50) PRIMARY KEY,
    DepartmentName NVARCHAR(200) NOT NULL,
    Description NVARCHAR(500) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
    ModifiedDate DATETIME NULL
);
GO
PRINT 'Departments table created successfully!';

-- Step 4: Create Employees Table
CREATE TABLE Employees (
    EmployeeId INT IDENTITY(1,1) PRIMARY KEY,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    EmailAddress NVARCHAR(200) NOT NULL UNIQUE,
    DateOfBirth DATE NOT NULL,
    Age AS DATEDIFF(YEAR, DateOfBirth, GETDATE()) - 
            CASE 
                WHEN MONTH(DateOfBirth) > MONTH(GETDATE()) 
                OR (MONTH(DateOfBirth) = MONTH(GETDATE()) AND DAY(DateOfBirth) > DAY(GETDATE()))
                THEN 1 
                ELSE 0 
            END,
    Salary DECIMAL(18,2) NOT NULL,
    DepartmentCode NVARCHAR(50) NOT NULL,
    PhoneNumber NVARCHAR(20) NULL,
    Address NVARCHAR(500) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
    ModifiedDate DATETIME NULL,
    CONSTRAINT FK_Employees_Departments FOREIGN KEY (DepartmentCode) 
        REFERENCES Departments(DepartmentCode)
);
GO
PRINT 'Employees table created successfully!';

-- Step 5: Create Indexes
CREATE NONCLUSTERED INDEX IX_Employees_DepartmentCode 
ON Employees(DepartmentCode);
GO

CREATE NONCLUSTERED INDEX IX_Employees_EmailAddress 
ON Employees(EmailAddress);
GO
PRINT 'Indexes created successfully!';

-- Step 6: Create Stored Procedures

-- =============================================
-- Department Stored Procedures
-- =============================================

-- sp_GetAllDepartments
CREATE OR ALTER PROCEDURE sp_GetAllDepartments
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        DepartmentCode,
        DepartmentName,
        Description,
        IsActive,
        CreatedDate,
        ModifiedDate
    FROM Departments
    WHERE IsActive = 1
    ORDER BY DepartmentName;
END
GO

CREATE OR ALTER PROCEDURE sp_GetDepartmentByCode
    @DepartmentCode NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        DepartmentCode,
        DepartmentName,
        Description,
        IsActive,
        CreatedDate,
        ModifiedDate
    FROM Departments
    WHERE DepartmentCode = @DepartmentCode;
END
GO

CREATE OR ALTER PROCEDURE sp_CreateDepartment
    @DepartmentCode NVARCHAR(50),
    @DepartmentName NVARCHAR(200),
    @Description NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF EXISTS (SELECT 1 FROM Departments WHERE DepartmentCode = @DepartmentCode)
    BEGIN
        RAISERROR('Department code already exists', 16, 1);
        RETURN;
    END
    
    INSERT INTO Departments (DepartmentCode, DepartmentName, Description, IsActive, CreatedDate)
    VALUES (@DepartmentCode, @DepartmentName, @Description, 1, GETDATE());
    
    SELECT 
        DepartmentCode,
        DepartmentName,
        Description,
        IsActive,
        CreatedDate,
        ModifiedDate
    FROM Departments
    WHERE DepartmentCode = @DepartmentCode;
END
GO

CREATE OR ALTER PROCEDURE sp_UpdateDepartment
    @DepartmentCode NVARCHAR(50),
    @DepartmentName NVARCHAR(200),
    @Description NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF NOT EXISTS (SELECT 1 FROM Departments WHERE DepartmentCode = @DepartmentCode)
    BEGIN
        RAISERROR('Department not found', 16, 1);
        RETURN;
    END
    
    UPDATE Departments
    SET 
        DepartmentName = @DepartmentName,
        Description = @Description,
        ModifiedDate = GETDATE()
    WHERE DepartmentCode = @DepartmentCode;
    
    SELECT 
        DepartmentCode,
        DepartmentName,
        Description,
        IsActive,
        CreatedDate,
        ModifiedDate
    FROM Departments
    WHERE DepartmentCode = @DepartmentCode;
END
GO


CREATE OR ALTER PROCEDURE sp_DeleteDepartment
    @DepartmentCode NVARCHAR(50)
AS
BEGIN
    
    IF NOT EXISTS (SELECT 1 FROM Departments WHERE DepartmentCode = @DepartmentCode)
    BEGIN
        RAISERROR('Department not found', 16, 1);
        RETURN;
    END
    
    IF EXISTS (SELECT 1 FROM Employees WHERE DepartmentCode = @DepartmentCode AND IsActive = 1)
    BEGIN
        RAISERROR('Cannot delete department with active employees', 16, 1);
        RETURN;
    END
    
    UPDATE Departments
    SET 
        IsActive = 0,
        ModifiedDate = GETDATE()
    WHERE DepartmentCode = @DepartmentCode;
END
GO

-- sp_DepartmentCodeExists
CREATE OR ALTER PROCEDURE sp_DepartmentCodeExists
    @DepartmentCode NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT COUNT(1) FROM Departments WHERE DepartmentCode = @DepartmentCode;
END
GO

-- =============================================
-- Employee Stored Procedures
-- =============================================

-- sp_GetAllEmployees
CREATE OR ALTER PROCEDURE sp_GetAllEmployees
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        e.EmployeeId,
        e.FirstName,
        e.LastName,
        e.EmailAddress,
        e.DateOfBirth,
        e.Age,
        e.Salary,
        e.DepartmentCode,
        e.PhoneNumber,
        e.Address,
        e.IsActive,
        e.CreatedDate,
        e.ModifiedDate,
        d.DepartmentName
    FROM Employees e
    INNER JOIN Departments d ON e.DepartmentCode = d.DepartmentCode
    WHERE e.IsActive = 1
    ORDER BY e.FirstName, e.LastName;
END
GO

CREATE OR ALTER PROCEDURE sp_GetEmployeeById
    @EmployeeId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        e.EmployeeId,
        e.FirstName,
        e.LastName,
        e.EmailAddress,
        e.DateOfBirth,
        e.Age,
        e.Salary,
        e.DepartmentCode,
        e.PhoneNumber,
        e.Address,
        e.IsActive,
        e.CreatedDate,
        e.ModifiedDate,
        d.DepartmentName
    FROM Employees e
    INNER JOIN Departments d ON e.DepartmentCode = d.DepartmentCode
    WHERE e.EmployeeId = @EmployeeId;
END
GO

CREATE OR ALTER PROCEDURE sp_CreateEmployee
    @FirstName NVARCHAR(100),
    @LastName NVARCHAR(100),
    @EmailAddress NVARCHAR(200),
    @DateOfBirth DATE,
    @Salary DECIMAL(18,2),
    @DepartmentCode NVARCHAR(50),
    @PhoneNumber NVARCHAR(20) = NULL,
    @Address NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF EXISTS (SELECT 1 FROM Employees WHERE EmailAddress = @EmailAddress)
    BEGIN
        RAISERROR('Email address already exists', 16, 1);
        RETURN;
    END
    
    IF NOT EXISTS (SELECT 1 FROM Departments WHERE DepartmentCode = @DepartmentCode AND IsActive = 1)
    BEGIN
        RAISERROR('Department code not found or inactive', 16, 1);
        RETURN;
    END
    
    DECLARE @Age INT = DATEDIFF(YEAR, @DateOfBirth, GETDATE()) - 
                       CASE 
                           WHEN MONTH(@DateOfBirth) > MONTH(GETDATE()) 
                           OR (MONTH(@DateOfBirth) = MONTH(GETDATE()) AND DAY(@DateOfBirth) > DAY(GETDATE()))
                           THEN 1 
                           ELSE 0 
                       END;
    
    IF @Age < 18
    BEGIN
        RAISERROR('Employee must be at least 18 years old', 16, 1);
        RETURN;
    END
    
    INSERT INTO Employees (
        FirstName, 
        LastName, 
        EmailAddress, 
        DateOfBirth, 
        Salary, 
        DepartmentCode, 
        PhoneNumber, 
        Address, 
        IsActive, 
        CreatedDate
    )
    VALUES (
        @FirstName, 
        @LastName, 
        @EmailAddress, 
        @DateOfBirth, 
        @Salary, 
        @DepartmentCode, 
        @PhoneNumber, 
        @Address, 
        1, 
        GETDATE()
    );
    
    DECLARE @NewEmployeeId INT = SCOPE_IDENTITY();
    
    EXEC sp_GetEmployeeById @NewEmployeeId;
END
GO

CREATE OR ALTER PROCEDURE sp_UpdateEmployee
    @EmployeeId INT,
    @FirstName NVARCHAR(100),
    @LastName NVARCHAR(100),
    @EmailAddress NVARCHAR(200),
    @DateOfBirth DATE,
    @Salary DECIMAL(18,2),
    @DepartmentCode NVARCHAR(50),
    @PhoneNumber NVARCHAR(20) = NULL,
    @Address NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF NOT EXISTS (SELECT 1 FROM Employees WHERE EmployeeId = @EmployeeId)
    BEGIN
        RAISERROR('Employee not found', 16, 1);
        RETURN;
    END
    
    IF EXISTS (SELECT 1 FROM Employees WHERE EmailAddress = @EmailAddress AND EmployeeId != @EmployeeId)
    BEGIN
        RAISERROR('Email address already exists', 16, 1);
        RETURN;
    END
    
    IF NOT EXISTS (SELECT 1 FROM Departments WHERE DepartmentCode = @DepartmentCode AND IsActive = 1)
    BEGIN
        RAISERROR('Department code not found or inactive', 16, 1);
        RETURN;
    END
    
    DECLARE @Age INT = DATEDIFF(YEAR, @DateOfBirth, GETDATE()) - 
                       CASE 
                           WHEN MONTH(@DateOfBirth) > MONTH(GETDATE()) 
                           OR (MONTH(@DateOfBirth) = MONTH(GETDATE()) AND DAY(@DateOfBirth) > DAY(GETDATE()))
                           THEN 1 
                           ELSE 0 
                       END;
    
    IF @Age < 18
    BEGIN
        RAISERROR('Employee must be at least 18 years old', 16, 1);
        RETURN;
    END
    
    UPDATE Employees
    SET 
        FirstName = @FirstName,
        LastName = @LastName,
        EmailAddress = @EmailAddress,
        DateOfBirth = @DateOfBirth,
        Salary = @Salary,
        DepartmentCode = @DepartmentCode,
        PhoneNumber = @PhoneNumber,
        Address = @Address,
        ModifiedDate = GETDATE()
    WHERE EmployeeId = @EmployeeId;
    
    EXEC sp_GetEmployeeById @EmployeeId;
END
GO

CREATE OR ALTER PROCEDURE sp_DeleteEmployee
    @EmployeeId INT
AS
BEGIN
    
    IF NOT EXISTS (SELECT 1 FROM Employees WHERE EmployeeId = @EmployeeId)
    BEGIN
        RAISERROR('Employee not found', 16, 1);
        RETURN;
    END
    
    UPDATE Employees
    SET 
        IsActive = 0,
        ModifiedDate = GETDATE()
    WHERE EmployeeId = @EmployeeId;
END
GO

CREATE OR ALTER PROCEDURE sp_GetEmployeesByDepartment
    @DepartmentCode NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        e.EmployeeId,
        e.FirstName,
        e.LastName,
        e.EmailAddress,
        e.DateOfBirth,
        e.Age,
        e.Salary,
        e.DepartmentCode,
        e.PhoneNumber,
        e.Address,
        e.IsActive,
        e.CreatedDate,
        e.ModifiedDate,
        d.DepartmentName
    FROM Employees e
    INNER JOIN Departments d ON e.DepartmentCode = d.DepartmentCode
    WHERE e.DepartmentCode = @DepartmentCode AND e.IsActive = 1
    ORDER BY e.FirstName, e.LastName;
END
GO

CREATE OR ALTER PROCEDURE sp_EmailExists
    @EmailAddress NVARCHAR(200)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT COUNT(1) FROM Employees WHERE EmailAddress = @EmailAddress;
END
GO

CREATE OR ALTER PROCEDURE sp_EmailExistsExcludingId
    @EmailAddress NVARCHAR(200),
    @EmployeeId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT COUNT(1) FROM Employees WHERE EmailAddress = @EmailAddress AND EmployeeId != @EmployeeId;
END
GO

PRINT 'All stored procedures created successfully!';
GO


# Employee Management System

A full-stack Employee and Department Management System built with .NET Core (Backend) and React with Material-UI (Frontend).


### Backend (.NET Core Web API)
- **Framework**: .NET Core 8.0
- **Database**: SQL Server 2014+
- **Data Access**: ADO.NET with Stored Procedures
- **Architecture**: Layered Architecture (Controllers → Services → Repositories)

### Frontend (React)
- **Framework**: React 18 with Vite
- **UI Library**: Material-UI (MUI) v5
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: Custom MUI Theme with modern gradients


### Backend Setup

1. Navigate to the API project:
   ```bash
   cd EmployeeManagement.API
   ```

2. Restore dependencies:
   ```bash
   dotnet restore
   ```

3. Run the API:
   ```bash
   dotnet run
   ```

   The API will start on `https://localhost:5001` and `http://localhost:5000`


### Frontend Setup

1. Navigate to the UI project:
   ```bash
   cd employee-management-ui
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Update API URL in `src/services/apiClient.js` if needed:
   ```javascript
   const API_BASE_URL = 'http://localhost:5000/api';
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

   The app will start on `http://localhost:5173`





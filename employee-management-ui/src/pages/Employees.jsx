import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
    Snackbar,
    MenuItem,
    Grid,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { employeeService } from '../services/employeeService';
import { departmentService } from '../services/departmentService';
import { calculateAge, formatCurrency } from '../utils/helpers';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchEmployees();
        fetchDepartments();
    }, []);

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const data = await employeeService.getAll();
            setEmployees(data);
        } catch (error) {
            showSnackbar(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const data = await departmentService.getAll();
            setDepartments(data);
        } catch (error) {
            showSnackbar(error.message, 'error');
        }
    };

    const validationSchema = Yup.object({
        firstName: Yup.string().required('First name is required').max(100),
        lastName: Yup.string().required('Last name is required').max(100),
        emailAddress: Yup.string().email('Invalid email address').required('Email address is required'),
        dateOfBirth: Yup.date()
            .transform((curr, orig) => (orig === '' ? null : curr))
            .required('Date of birth is required')
            .typeError('Invalid date')
            .test('age', 'Employee must be at least 18 years old', (value) => {
                if (!value) return false;
                return calculateAge(value) >= 18;
            }),
        salary: Yup.number()
            .transform((curr, orig) => (orig === '' ? null : curr))
            .required('Salary is required')
            .typeError('Salary must be a number')
            .min(0, 'Salary must be positive'),
        departmentCode: Yup.string().required('Department is required'),
        phoneNumber: Yup.string().nullable().matches(/^[0-9+\-()\s]*$/, 'Invalid phone number'),
        address: Yup.string().nullable().max(500),
    });

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            firstName: '',
            lastName: '',
            emailAddress: '',
            dateOfBirth: '',
            salary: '',
            departmentCode: '',
            phoneNumber: '',
            address: '',
        }
    });

    const onSubmit = async (values) => {
        try {
            const employeeData = {
                ...values,
                salary: parseFloat(values.salary),
            };

            if (editMode) {
                await employeeService.update(currentId, employeeData);
                showSnackbar('Employee updated successfully', 'success');
            } else {
                await employeeService.create(employeeData);
                showSnackbar('Employee added successfully', 'success');
            }
            handleCloseDialog();
            await fetchEmployees();
        } catch (error) {
            showSnackbar(error.message, 'error');
        }
    };

    const handleOpenDialog = (employee = null) => {
        if (employee) {
            setEditMode(true);
            setCurrentId(employee.employeeId);
            setValue('firstName', employee.firstName);
            setValue('lastName', employee.lastName);
            setValue('emailAddress', employee.emailAddress);
            setValue('dateOfBirth', employee.dateOfBirth.split('T')[0]);
            setValue('salary', employee.salary);
            setValue('departmentCode', employee.departmentCode);
            setValue('phoneNumber', employee.phoneNumber || '');
            setValue('address', employee.address || '');
        } else {
            setEditMode(false);
            setCurrentId(null);
            reset({
                firstName: '',
                lastName: '',
                emailAddress: '',
                dateOfBirth: '',
                salary: '',
                departmentCode: '',
                phoneNumber: '',
                address: '',
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        reset({
            firstName: '',
            lastName: '',
            emailAddress: '',
            dateOfBirth: '',
            salary: '',
            departmentCode: '',
            phoneNumber: '',
            address: '',
        });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this employee?')) return;

        try {
            await employeeService.delete(id);
            showSnackbar('Employee deleted successfully', 'success');
            await fetchEmployees();
        } catch (error) {
            showSnackbar(error.message, 'error');
        }
    };

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const columns = [
        {
            field: 'fullName',
            headerName: 'Name',
            flex: 1,
            valueGetter: (value, row) => {
                if (!row) return '';
                return `${row.firstName || ''} ${row.lastName || ''}`;
            }
        },
        { field: 'emailAddress', headerName: 'Email', flex: 1.5 },
        { field: 'age', headerName: 'Age', width: 70 },
        { field: 'departmentName', headerName: 'Department', flex: 1 },
        {
            field: 'salary',
            headerName: 'Salary',
            flex: 1,
            valueFormatter: (value) => {
                if (value == null) return '';
                return formatCurrency(value);
            }
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            sortable: false,
            renderCell: (params) => (
                <Box>
                    <IconButton size="small" onClick={() => handleOpenDialog(params.row)}>
                        <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(params.row.employeeId)}>
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Box>
            )
        }
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4">Employees</Typography>
                <Button variant="contained" onClick={() => handleOpenDialog()}>
                    Add Employee
                </Button>
            </Box>

            <Box sx={{ width: '100%' }}>
                <DataGrid
                    rows={employees}
                    columns={columns}
                    getRowId={(row) => row.employeeId}
                    loading={loading}
                    autoHeight
                    initialState={{
                        pagination: {
                            paginationModel: { page: 0, pageSize: 5 },
                        },
                    }}
                    pageSizeOptions={[5, 10, 20]}
                    disableRowSelectionOnClick
                />
            </Box>

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>{editMode ? 'Edit Employee' : 'New Employee'}</DialogTitle>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogContent>
                        <Box sx={{ pt: 1 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="First Name"
                                        fullWidth
                                        {...register('firstName')}
                                        error={!!errors.firstName}
                                        helperText={errors.firstName?.message}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Last Name"
                                        fullWidth
                                        {...register('lastName')}
                                        error={!!errors.lastName}
                                        helperText={errors.lastName?.message}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Email Address"
                                        fullWidth
                                        type="email"
                                        {...register('emailAddress')}
                                        error={!!errors.emailAddress}
                                        helperText={errors.emailAddress?.message}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Phone Number"
                                        fullWidth
                                        {...register('phoneNumber')}
                                        error={!!errors.phoneNumber}
                                        helperText={errors.phoneNumber?.message}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Date of Birth"
                                        fullWidth
                                        type="date"
                                        InputLabelProps={{ shrink: true }}
                                        {...register('dateOfBirth')}
                                        error={!!errors.dateOfBirth}
                                        helperText={errors.dateOfBirth?.message}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Salary"
                                        fullWidth
                                        type="number"
                                        inputProps={{ step: "0.01" }}
                                        {...register('salary')}
                                        error={!!errors.salary}
                                        helperText={errors.salary?.message}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        select
                                        label="Department"
                                        fullWidth
                                        defaultValue=""
                                        {...register('departmentCode')}
                                        error={!!errors.departmentCode}
                                        helperText={errors.departmentCode?.message}
                                    >
                                        {departments.map((dept) => (
                                            <MenuItem key={dept.departmentCode} value={dept.departmentCode}>
                                                {dept.departmentName}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        label="Address"
                                        fullWidth
                                        multiline
                                        rows={2}
                                        {...register('address')}
                                        error={!!errors.address}
                                        helperText={errors.address?.message}
                                    />
                                </Grid>
                            </Grid>
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseDialog}>Cancel</Button>
                        <Button type="submit" variant="contained">{editMode ? 'Update' : 'Create'}</Button>
                    </DialogActions>
                </form>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default Employees;

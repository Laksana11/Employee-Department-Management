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
    CircularProgress,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { departmentService } from '../services/departmentService';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentCode, setCurrentCode] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            setLoading(true);
            const data = await departmentService.getAll();
            setDepartments(data);
        } catch (error) {
            showSnackbar(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const validationSchema = Yup.object({
        departmentCode: Yup.string()
            .required('Department code is required')
            .max(50, 'Must be 50 characters or less'),
        departmentName: Yup.string()
            .required('Department name is required')
            .max(200, 'Must be 200 characters or less'),
        description: Yup.string()
            .max(500, 'Must be 500 characters or less'),
    });

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            departmentCode: '',
            departmentName: '',
            description: '',
        }
    });

    const onSubmit = async (values) => {
        try {
            if (editMode) {
                await departmentService.update(currentCode, values);
                showSnackbar('Department updated successfully', 'success');
            } else {
                await departmentService.create(values);
                showSnackbar('Department created successfully', 'success');
            }
            handleCloseDialog();
            fetchDepartments();
        } catch (error) {
            showSnackbar(error.message, 'error');
        }
    };

    const handleOpenDialog = (department = null) => {
        if (department) {
            setEditMode(true);
            setCurrentCode(department.departmentCode);
            setValue('departmentCode', department.departmentCode);
            setValue('departmentName', department.departmentName);
            setValue('description', department.description || '');
        } else {
            setEditMode(false);
            setCurrentCode(null);
            reset({
                departmentCode: '',
                departmentName: '',
                description: '',
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        reset({
            departmentCode: '',
            departmentName: '',
            description: '',
        });
    };

    const handleDelete = async (code) => {
        if (!window.confirm('Are you sure you want to delete this department?')) return;

        try {
            await departmentService.delete(code);
            showSnackbar('Department deleted successfully', 'success');
            fetchDepartments();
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
        { field: 'departmentCode', headerName: 'Code', flex: 1 },
        { field: 'departmentName', headerName: 'Name', flex: 1 },
        { field: 'description', headerName: 'Description', flex: 2 },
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
                    <IconButton size="small" color="error" onClick={() => handleDelete(params.row.departmentCode)}>
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Box>
            )
        }
    ];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4">Departments</Typography>
                <Button variant="contained" onClick={() => handleOpenDialog()}>
                    Add Department
                </Button>
            </Box>

            <Box sx={{ width: '100%' }}>
                <DataGrid
                    rows={departments}
                    columns={columns}
                    getRowId={(row) => row.departmentCode}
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

            <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="sm">
                <DialogTitle>{editMode ? 'Edit Department' : 'New Department'}</DialogTitle>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogContent>
                        <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <TextField
                                label="Code"
                                fullWidth
                                {...register('departmentCode')}
                                error={!!errors.departmentCode}
                                helperText={errors.departmentCode?.message}
                            />
                            <TextField
                                label="Name"
                                fullWidth
                                {...register('departmentName')}
                                error={!!errors.departmentName}
                                helperText={errors.departmentName?.message}
                            />
                            <TextField
                                label="Description"
                                fullWidth
                                multiline
                                rows={3}
                                {...register('description')}
                                error={!!errors.description}
                                helperText={errors.description?.message}
                            />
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

export default Departments;

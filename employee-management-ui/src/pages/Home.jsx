import React from 'react';
import { Box, Typography, Grid, Card, CardContent, CardActionArea, Button } from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import { Link as RouterLink } from 'react-router-dom';

const Home = () => {
    return (
        <Box sx={{ flexGrow: 1, py: 4 }}>
            <Box sx={{ textAlign: 'center', mb: 6 }}>
                <Typography variant="h3" component="h1" gutterBottom fontWeight="bold" color="primary">
                    Employee Management System
                </Typography>
                <Typography variant="h6" color="text.secondary">
                    Manage your organization's departments and employees efficiently.
                </Typography>
            </Box>

            <Grid container spacing={4} justifyContent="center">
                <Grid item xs={12} sm={6} md={4}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', textAlign: 'center', p: 2 }}>
                        <CardActionArea component={RouterLink} to="/departments" sx={{ flexGrow: 1 }}>
                            <CardContent>
                                <BusinessIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                                <Typography variant="h5" component="div" gutterBottom>
                                    Departments
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    View and manage company departments. Create new units, update details, or remove existing ones.
                                </Typography>
                            </CardContent>
                        </CardActionArea>
                        <Box sx={{ p: 2 }}>
                            <Button component={RouterLink} to="/departments" variant="outlined" fullWidth>
                                Manage Departments
                            </Button>
                        </Box>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', textAlign: 'center', p: 2 }}>
                        <CardActionArea component={RouterLink} to="/employees" sx={{ flexGrow: 1 }}>
                            <CardContent>
                                <PeopleIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
                                <Typography variant="h5" component="div" gutterBottom>
                                    Employees
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Manage employee records. Add new hires, update profiles, track salaries, and assign departments.
                                </Typography>
                            </CardContent>
                        </CardActionArea>
                        <Box sx={{ p: 2 }}>
                            <Button component={RouterLink} to="/employees" variant="outlined" fullWidth>
                                Manage Employees
                            </Button>
                        </Box>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Home;

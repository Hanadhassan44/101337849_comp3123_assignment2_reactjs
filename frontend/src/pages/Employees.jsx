
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Stack, Paper, Button, Avatar,
  TextField, Table, TableBody, TableCell, TableHead,
  TableRow, TableContainer, IconButton, Tooltip,
  Chip, Alert, CircularProgress, Dialog,
  DialogTitle, DialogContent, DialogActions,
  Snackbar, InputAdornment
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import PeopleOutlineIcon from '@mui/icons-material/People';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import WorkOutlineIcon from '@mui/icons-material/Work';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/Delete';

import {
  getEmployees,
  searchEmployees,
  deleteEmployee,
  getPictureUrl
} from '../api/employees';

function StatCard({ title, value, icon, color, background }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        border: '1px solid #e2e8f0',
        borderRadius: 3,
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: '0 10px 25px rgba(15,23,42,0.06)'
        }
      }}
    >
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Typography color="text.secondary" fontSize={14}>
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={800} mt={1}>
            {value}
          </Typography>
        </Box>

        <Box
          sx={{
            bgcolor: background,
            color,
            width: 48,
            height: 48,
            borderRadius: 3,
            display: 'grid',
            placeItems: 'center'
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const requestId = useRef(0);

  function getErrorMessage(err) {
    if (err.response?.status === 429) {
      return 'Too many requests. Please try again later.';
    }

    return err.response?.data?.message ||
      'Unable to communicate with the server.';
  }

  async function loadEmployees(filters = {}) {
    const currentRequest = ++requestId.current;

    setLoading(true);
    setError('');

    try {
      const records = Object.keys(filters).length
        ? await searchEmployees(filters)
        : await getEmployees();

      if (currentRequest !== requestId.current) return;

      setEmployees(records);

      if (!Object.keys(filters).length) {
        setAllEmployees(records);
      }
    } catch (err) {
      if (currentRequest === requestId.current) {
        setError(getErrorMessage(err));
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    loadEmployees();

    return () => {
      requestId.current += 1;
    };
  }, []);

  function handleSearch(event) {
    event.preventDefault();

    const filters = {};

    if (department.trim()) {
      filters.department = department.trim();
    }

    if (position.trim()) {
      filters.position = position.trim();
    }

    setActiveFilters(filters);
    loadEmployees(filters);
  }

  function clearSearch() {
    setDepartment('');
    setPosition('');
    setActiveFilters({});
    loadEmployees();
  }

  async function handleDelete() {
    if (!selectedEmployee) return;

    setDeleting(true);

    try {
      await deleteEmployee(selectedEmployee._id);

      setAllEmployees((previous) =>
        previous.filter(
          (employee) => employee._id !== selectedEmployee._id
        )
      );

      setSelectedEmployee(null);
      setNotification('Employee deleted successfully.');
      await loadEmployees(activeFilters);
    } catch (err) {
      setError(getErrorMessage(err));
      setSelectedEmployee(null);
    } finally {
      setDeleting(false);
    }
  }

  const departmentCount = new Set(
    allEmployees.map((employee) =>
      employee.department?.trim().toLowerCase()
    ).filter(Boolean)
  ).size;

  const positionCount = new Set(
    allEmployees.map((employee) =>
      employee.position?.trim().toLowerCase()
    ).filter(Boolean)
  ).size;

  return (
    <Stack spacing={4}>
      {/* Page heading */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
      >
        <Box>
          <Typography
            variant="overline"
            color="primary.main"
            fontWeight={700}
            letterSpacing={2}
          >
            PEOPLE MANAGEMENT
          </Typography>

          <Typography variant="h4" fontWeight={800}>
            Employees
          </Typography>

          <Typography color="text.secondary" mt={0.8}>
            Manage your people, all in one place.
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/employees/add"
          variant="contained"
          startIcon={<AddIcon />}
          sx={{
            px: 3,
            py: 1.4,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600
          }}
        >
          Add employee
        </Button>
      </Stack>

      {/* Statistics */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(3, 1fr)'
          },
          gap: 2.5
        }}
      >
        <StatCard
          title="Total employees"
          value={allEmployees.length}
          icon={<PeopleOutlineIcon />}
          color="#2563eb"
          background="#eff6ff"
        />

        <StatCard
          title="Departments"
          value={departmentCount}
          icon={<BusinessOutlinedIcon />}
          color="#7c3aed"
          background="#f5f3ff"
        />

        <StatCard
          title="Positions"
          value={positionCount}
          icon={<WorkOutlineIcon />}
          color="#059669"
          background="#ecfdf5"
        />
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Directory */}
      <Paper
        elevation={0}
        sx={{
          border: '1px solid #e2e8f0',
          borderRadius: 3,
          overflow: 'hidden'
        }}
      >
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" fontWeight={700}>
            Employee directory
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            mt={0.5}
          >
            Browse, search and manage employee records.
          </Typography>

          <Stack
            component="form"
            onSubmit={handleSearch}
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            sx={{ mt: 3 }}
          >
            <TextField
              size="small"
              label="Department"
              placeholder="e.g. Engineering"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              fullWidth
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  )
                },
                htmlInput: { maxLength: 100 }
              }}
            />

            <TextField
              size="small"
              label="Position"
              placeholder="e.g. Developer"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              fullWidth
              slotProps={{
                htmlInput: { maxLength: 100 }
              }}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{
                px: 3,
                textTransform: 'none'
              }}
            >
              Search
            </Button>

            <Button
              onClick={clearSearch}
              disabled={loading}
              sx={{ textTransform: 'none' }}
            >
              Clear
            </Button>
          </Stack>
        </Box>

        {loading ? (
          <Box sx={{ py: 10, textAlign: 'center' }}>
            <CircularProgress size={32} />
            <Typography color="text.secondary" mt={2}>
              Loading employees...
            </Typography>
          </Box>
        ) : error && employees.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography color="text.secondary">
              Employee records could not be loaded.
            </Typography>
            <Button
              onClick={() => loadEmployees(activeFilters)}
              sx={{ mt: 1 }}
            >
              Try again
            </Button>
          </Box>
        ) : employees.length === 0 ? (
          <Box sx={{ py: 9, px: 3, textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 72,
                height: 72,
                mx: 'auto',
                bgcolor: '#eff6ff',
                color: '#2563eb',
                mb: 2
              }}
            >
              <PeopleOutlineIcon sx={{ fontSize: 36 }} />
            </Avatar>

            <Typography variant="h6" fontWeight={700}>
              {Object.keys(activeFilters).length
                ? 'No matching employees'
                : 'No employees yet'}
            </Typography>

            <Typography color="text.secondary" mt={1}>
              {Object.keys(activeFilters).length
                ? 'Try another department or position.'
                : 'Add your first employee to get started.'}
            </Typography>

            <Button
              component={Link}
              to="/employees/add"
              variant="outlined"
              startIcon={<AddIcon />}
              sx={{ mt: 3, textTransform: 'none' }}
            >
              Add employee
            </Button>
          </Box>
        ) : (
          <TableContainer>
            <Table sx={{ minWidth: 750 }}>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  {[
                    'Employee',
                    'Position',
                    'Department',
                    'Salary',
                    'Actions'
                  ].map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        color: '#64748b',
                        fontWeight: 700,
                        fontSize: 13
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {employees.map((employee) => (
                  <TableRow key={employee._id} hover>
                    <TableCell>
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1.5}
                      >
                        <Avatar
                          src={getPictureUrl(
                            employee.profile_picture
                          )}
                          alt={`${employee.first_name} ${employee.last_name}`}
                          sx={{
                            bgcolor: '#e0e7ff',
                            color: '#4338ca',
                            fontWeight: 700
                          }}
                        >
                          {employee.first_name?.charAt(0)}
                          {employee.last_name?.charAt(0)}
                        </Avatar>

                        <Box>
                          <Typography fontWeight={600}>
                            {employee.first_name}{' '}
                            {employee.last_name}
                          </Typography>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            {employee.email}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      {employee.position}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={employee.department}
                        size="small"
                        sx={{
                          bgcolor: '#eff6ff',
                          color: '#1d4ed8',
                          fontWeight: 500,
                          borderRadius: 1.5
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      {Number(employee.salary).toLocaleString(
                        'en-CA',
                        {
                          style: 'currency',
                          currency: 'CAD'
                        }
                      )}
                    </TableCell>

                    <TableCell>
                      <Stack direction="row" spacing={0.5}>
                        <Tooltip title="View details">
                          <IconButton
                            component={Link}
                            to={`/employees/${employee._id}`}
                            aria-label="View employee"
                            color="primary"
                            size="small"
                          >
                            <VisibilityOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Edit employee">
                          <IconButton
                            component={Link}
                            to={`/employees/${employee._id}/edit`}
                            aria-label="Edit employee"
                            size="small"
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete employee">
                          <IconButton
                            aria-label="Delete employee"
                            color="error"
                            size="small"
                            onClick={() =>
                              setSelectedEmployee(employee)
                            }
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Box sx={{ px: 3, py: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Showing {employees.length} employee(s)
          </Typography>
        </Box>
      </Paper>

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(selectedEmployee)}
        onClose={() => {
          if (!deleting) setSelectedEmployee(null);
        }}
      >
        <DialogTitle fontWeight={700}>
          Delete employee?
        </DialogTitle>

        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete{' '}
            <strong>
              {selectedEmployee?.first_name}{' '}
              {selectedEmployee?.last_name}
            </strong>
            ? This action cannot be undone.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            disabled={deleting}
            onClick={() => setSelectedEmployee(null)}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            disabled={deleting}
            onClick={handleDelete}
          >
            {deleting ? 'Deleting...' : 'Delete employee'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(notification)}
        autoHideDuration={4000}
        onClose={() => setNotification('')}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
      >
        <Alert
          severity="success"
          onClose={() => setNotification('')}
        >
          {notification}
        </Alert>
      </Snackbar>
    </Stack>
  );
}

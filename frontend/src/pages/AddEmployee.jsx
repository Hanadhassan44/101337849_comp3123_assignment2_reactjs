
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Stack,
  Typography,
  Button,
  Breadcrumbs
} from '@mui/material';

import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';

import EmployeeForm from '../components/EmployeeForm';
import { createEmployee } from '../api/employees';

export default function AddEmployee() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(employee, picture) {
    setLoading(true);
    setError('');

    try {
      await createEmployee(employee, picture);

      navigate('/employees', {
        replace: true,
        state: {
          message: 'Employee added successfully.'
        }
      });

    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 409) {
        setError('An employee with this email already exists.');
      } else if (status === 429) {
        setError('Too many requests. Please try again later.');
      } else if (!err.response) {
        setError('Unable to connect to the server.');
      } else {
        setError(
          Array.isArray(data?.errors)
            ? data.errors.map(
                (item) => item.message
              ).join(' | ')
            : data?.message || 'Unable to create employee.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack spacing={3}>
      <Breadcrumbs>
        <Typography
          component={Link}
          to="/employees"
          sx={{
            textDecoration: 'none',
            color: 'text.secondary',
            '&:hover': { color: 'primary.main' }
          }}
        >
          Employees
        </Typography>

        <Typography color="text.primary" fontWeight={600}>
          Add employee
        </Typography>
      </Breadcrumbs>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
      >
        <Box>
          <Typography
            variant="overline"
            color="primary.main"
            fontWeight={700}
            letterSpacing={2}
          >
            GROW YOUR TEAM
          </Typography>

          <Typography variant="h4" fontWeight={800}>
            Add new employee
          </Typography>

          <Typography color="text.secondary" mt={1}>
            Create an employee profile in your workspace.
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/employees"
          startIcon={<ArrowBackOutlinedIcon />}
          sx={{ textTransform: 'none' }}
        >
          Back to employees
        </Button>
      </Stack>

      <EmployeeForm
        onSubmit={handleSubmit}
        loading={loading}
        serverError={error}
        submitLabel="Create employee"
      />
    </Stack>
  );
}

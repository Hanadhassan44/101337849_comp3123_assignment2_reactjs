
import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Stack,
  Typography,
  Button,
  Breadcrumbs,
  Alert,
  CircularProgress
} from '@mui/material';

import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';

import EmployeeForm from '../components/EmployeeForm';
import {
  getEmployee,
  updateEmployee
} from '../api/employees';

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadEmployee() {
      setLoading(true);
      setLoadError('');
      setEmployee(null);

      try {
        const record = await getEmployee(id);

        if (active) {
          setEmployee(record);
        }
      } catch (err) {
        if (!active) return;

        const status = err.response?.status;

        if (status === 403 || status === 404) {
          setLoadError(
            'Employee not found or you do not have permission to access this record.'
          );
        } else if (status === 429) {
          setLoadError(
            'Too many requests. Please try again later.'
          );
        } else {
          setLoadError(
            err.response?.data?.message ||
            'Unable to load employee details.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEmployee();

    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(updatedEmployee, picture) {
    setSaving(true);
    setSaveError('');

    try {
      await updateEmployee(id, updatedEmployee, picture);

      navigate('/employees', {
        replace: true,
        state: {
          message: 'Employee updated successfully.'
        }
      });
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 403 || status === 404) {
        setSaveError(
          'Employee not found or access denied.'
        );
      } else if (status === 409) {
        setSaveError(
          'An employee with this email already exists.'
        );
      } else if (status === 429) {
        setSaveError(
          'Too many requests. Please try again later.'
        );
      } else {
        setSaveError(
          Array.isArray(data?.errors)
            ? data.errors.map(
                (item) => item.message
              ).join(' | ')
            : data?.message || 'Unable to update employee.'
        );
      }
    } finally {
      setSaving(false);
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
          Edit employee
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
            MANAGE YOUR TEAM
          </Typography>

          <Typography variant="h4" fontWeight={800}>
            Edit employee
          </Typography>

          <Typography color="text.secondary" mt={1}>
            {employee
              ? `Update the profile of ${employee.first_name} ${employee.last_name}.`
              : 'Manage employee information and profile details.'}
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

      {loading ? (
        <Box sx={{ py: 10, textAlign: 'center' }}>
          <CircularProgress size={36} />

          <Typography color="text.secondary" mt={2}>
            Loading employee details...
          </Typography>
        </Box>
      ) : loadError ? (
        <Alert severity="error">
          {loadError}
        </Alert>
      ) : employee ? (
        <EmployeeForm
          key={id}
          initialData={employee}
          onSubmit={handleSubmit}
          loading={saving}
          serverError={saveError}
          submitLabel="Save changes"
        />
      ) : (
        <Alert severity="warning">
          Employee record unavailable.
        </Alert>
      )}
    </Stack>
  );
}


import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Box, Paper, Stack, Typography, Avatar,
  Button, Breadcrumbs, Chip, Alert,
  CircularProgress, Divider
} from '@mui/material';

import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import WorkOutlineIcon from '@mui/icons-material/Work';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';

import {
  getEmployee,
  getPictureUrl
} from '../api/employees';

function InfoCard({ icon, label, value }) {
  return (
    <Box
      sx={{
        p: 2.5,
        border: '1px solid #e2e8f0',
        borderRadius: 2.5,
        minWidth: 0
      }}
    >
      <Stack direction="row" spacing={2} alignItems="center">
        <Box
          sx={{
            width: 44,
            height: 44,
            flexShrink: 0,
            borderRadius: 2,
            bgcolor: '#eff6ff',
            color: '#2563eb',
            display: 'grid',
            placeItems: 'center'
          }}
        >
          {icon}
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary">
            {label}
          </Typography>

          <Typography
            fontWeight={600}
            sx={{ overflowWrap: 'anywhere' }}
          >
            {value}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}

export default function EmployeeDetails() {
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadEmployee() {
      setLoading(true);
      setError('');
      setEmployee(null);

      try {
        const record = await getEmployee(id);

        if (active) setEmployee(record);
      } catch (err) {
        if (!active) return;

        const status = err.response?.status;

        if (status === 403 || status === 404) {
          setError(
            'Employee not found or you do not have permission to access this record.'
          );
        } else if (status === 429) {
          setError(
            'Too many requests. Please try again later.'
          );
        } else {
          setError(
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

  function formatDate(date) {
    if (!date) return 'Not available';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return 'Not available';
    }

    return parsed.toLocaleDateString('en-CA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    });
  }

  return (
    <Stack spacing={3}>
      <Breadcrumbs>
        <Typography
          component={Link}
          to="/employees"
          sx={{
            textDecoration: 'none',
            color: 'text.secondary'
          }}
        >
          Employees
        </Typography>

        <Typography fontWeight={600}>
          Employee profile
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
            PEOPLE DIRECTORY
          </Typography>

          <Typography variant="h4" fontWeight={800}>
            Employee profile
          </Typography>

          <Typography color="text.secondary" mt={0.5}>
            View personal and employment information.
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
        <Box sx={{ textAlign: 'center', py: 10 }}>
          <CircularProgress size={36} />

          <Typography color="text.secondary" mt={2}>
            Loading employee profile...
          </Typography>
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : employee ? (
        <>
          {/* Profile header */}
          <Paper
            elevation={0}
            sx={{
              border: '1px solid #e2e8f0',
              borderRadius: 4,
              overflow: 'hidden'
            }}
          >
            <Box
              sx={{
                height: 145,
                background:
                  'linear-gradient(120deg, #1e3a8a, #2563eb, #60a5fa)',
                position: 'relative',
                overflow: 'hidden',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  width: 250,
                  height: 250,
                  borderRadius: '50%',
                  border: '40px solid rgba(255,255,255,0.08)',
                  right: -40,
                  top: -90
                }
              }}
            />

            <Box sx={{ px: { xs: 3, md: 4 }, pb: 4 }}>
              <Avatar
                src={getPictureUrl(employee.profile_picture)}
                alt={`${employee.first_name} ${employee.last_name}`}
                sx={{
                  width: 120,
                  height: 120,
                  mt: -7,
                  border: '5px solid white',
                  bgcolor: '#e0e7ff',
                  color: '#3730a3',
                  fontSize: 36,
                  fontWeight: 700
                }}
              >
                {employee.first_name?.charAt(0)}
                {employee.last_name?.charAt(0)}
              </Avatar>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={2}
                sx={{ mt: 2 }}
              >
                <Box>
                  <Typography
                    variant="h4"
                    fontWeight={800}
                    sx={{ overflowWrap: 'anywhere' }}
                  >
                    {employee.first_name} {employee.last_name}
                  </Typography>

                  <Typography color="text.secondary" mt={0.5}>
                    {employee.position}
                  </Typography>

                  <Chip
                    label={employee.department}
                    size="small"
                    sx={{
                      mt: 1.5,
                      bgcolor: '#eff6ff',
                      color: '#1d4ed8',
                      fontWeight: 600
                    }}
                  />
                </Box>

                <Button
                  component={Link}
                  to={`/employees/${id}/edit`}
                  variant="contained"
                  startIcon={<EditOutlinedIcon />}
                  sx={{
                    textTransform: 'none',
                    borderRadius: 2,
                    px: 3,
                    py: 1.2
                  }}
                >
                  Edit profile
                </Button>
              </Stack>
            </Box>
          </Paper>

          {/* Employee information */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 4 },
              border: '1px solid #e2e8f0',
              borderRadius: 3
            }}
          >
            <Typography variant="h6" fontWeight={700}>
              Employee information
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              mt={0.5}
            >
              Personal and professional details.
            </Typography>

            <Divider sx={{ my: 3 }} />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))'
                },
                gap: 2
              }}
            >
              <InfoCard
                icon={<EmailOutlinedIcon />}
                label="Email address"
                value={employee.email}
              />

              <InfoCard
                icon={<WorkOutlineIcon />}
                label="Position"
                value={employee.position}
              />

              <InfoCard
                icon={<BusinessOutlinedIcon />}
                label="Department"
                value={employee.department}
              />

              <InfoCard
                icon={<PaymentsOutlinedIcon />}
                label="Salary"
                value={Number(employee.salary).toLocaleString(
                  'en-CA',
                  {
                    style: 'currency',
                    currency: 'CAD'
                  }
                )}
              />

              <InfoCard
                icon={<CalendarTodayOutlinedIcon />}
                label="Joining date"
                value={formatDate(employee.date_of_joining)}
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="caption" color="text.secondary">
              Employee reference ID
            </Typography>

            <Typography
              variant="body2"
              sx={{
                fontFamily: 'monospace',
                overflowWrap: 'anywhere',
                mt: 0.5
              }}
            >
              {employee._id}
            </Typography>
          </Paper>
        </>
      ) : (
        <Alert severity="warning">
          Employee record unavailable.
        </Alert>
      )}
    </Stack>
  );
}

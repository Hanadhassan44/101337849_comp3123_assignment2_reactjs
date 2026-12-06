
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Stack,
  LinearProgress,
  InputAdornment,
  IconButton
} from '@mui/material';

import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircle';

import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const rules = [
    {
      label: '8–72 characters',
      valid: form.password.length >= 8 &&
        form.password.length <= 72
    },
    {
      label: 'One uppercase letter',
      valid: /[A-Z]/.test(form.password)
    },
    {
      label: 'One lowercase letter',
      valid: /[a-z]/.test(form.password)
    },
    {
      label: 'One number',
      valid: /[0-9]/.test(form.password)
    }
  ];

  const strength =
    (rules.filter((rule) => rule.valid).length / rules.length) * 100;

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const username = form.username.trim();
    const email = form.email.trim();

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
      setError(
        'Username must contain 3–30 letters, numbers or underscores.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (strength !== 100) {
      setError('Please meet all password requirements.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      await signup({
        username,
        email,
        password: form.password
      });

      navigate('/login', {
        replace: true,
        state: {
          message: 'Account created successfully. Please sign in.'
        }
      });
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 409) {
        setError('This username or email is already registered.');
      } else if (status === 429) {
        setError('Too many signup attempts. Please try again later.');
      } else if (!err.response) {
        setError('Unable to connect to the server.');
      } else {
        setError(
          data?.errors?.map(
            (item) => `${item.field}: ${item.message}`
          ).join(' | ') ||
          data?.message ||
          'Registration failed.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  if (isAuthenticated) {
    return <Navigate to="/employees" replace />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f4f6fa',
        p: 2
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 480,
          p: { xs: 3, sm: 5 },
          borderRadius: 4,
          border: '1px solid #e2e8f0',
          boxShadow: '0 20px 60px rgba(15,23,42,0.05)'
        }}
      >
        <Stack spacing={2.5}>
          <Box sx={{ textAlign: 'center' }}>
            <BadgeOutlinedIcon
              sx={{ fontSize: 46, color: '#2563eb' }}
            />

            <Typography variant="h4" fontWeight={700}>
              StaffDesk
            </Typography>

            <Typography color="text.secondary">
              Your people. One workspace.
            </Typography>
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              Create your account
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Start managing your workforce with confidence.
            </Typography>
          </Box>

          {error && <Alert severity="error">{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField
                label="Username"
                name="username"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                required
                fullWidth
              />

              <TextField
                label="Email address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
                fullWidth
              />

              <TextField
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
                fullWidth
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={
                            showPassword
                              ? 'Hide password'
                              : 'Show password'
                          }
                          onClick={() =>
                            setShowPassword(!showPassword)
                          }
                          edge="end"
                        >
                          {showPassword
                            ? <VisibilityOff />
                            : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />

              <Box>
                <LinearProgress
                  variant="determinate"
                  value={strength}
                  color={
                    strength === 100
                      ? 'success'
                      : strength >= 50
                        ? 'warning'
                        : 'error'
                  }
                  sx={{
                    height: 5,
                    borderRadius: 5,
                    mb: 1.5
                  }}
                />

                {rules.map((rule) => (
                  <Stack
                    key={rule.label}
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ mb: 0.5 }}
                  >
                    <CheckCircleOutlineIcon
                      sx={{
                        fontSize: 16,
                        color: rule.valid
                          ? '#16a34a'
                          : '#cbd5e1'
                      }}
                    />

                    <Typography
                      variant="caption"
                      color={
                        rule.valid
                          ? 'success.main'
                          : 'text.secondary'
                      }
                    >
                      {rule.label}
                    </Typography>
                  </Stack>
                ))}
              </Box>

              <TextField
                label="Confirm password"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
                fullWidth
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                fullWidth
                sx={{
                  py: 1.4,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600
                }}
              >
                {loading
                  ? <CircularProgress size={24} />
                  : 'Create account'}
              </Button>
            </Stack>
          </Box>

          <Typography variant="body2" textAlign="center">
            Already have an account?{' '}
            <Link to="/login">Sign in</Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}

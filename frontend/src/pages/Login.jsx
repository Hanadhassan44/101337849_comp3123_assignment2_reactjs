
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
  Stack
} from '@mui/material';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/employees" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const value = identifier.trim();

    if (!value || !password) {
      setError('Please enter your username or email and password.');
      return;
    }

    if (
      value.includes('@') &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      const credentials = value.includes('@')
        ? { email: value, password }
        : { username: value, password };

      await login(credentials);
      navigate('/employees', { replace: true });

    } catch (err) {
      const status = err.response?.status;

      if (status === 429) {
        setError('Too many login attempts. Please try again later.');
      } else if (status === 401) {
        setError('Invalid username, email or password.');
      } else if (!err.response) {
        setError('Unable to connect to the server.');
      } else {
        setError(
          err.response.data?.message || 'Login failed.'
        );
      }
    } finally {
      setLoading(false);
    }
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
          maxWidth: 420,
          p: { xs: 3, sm: 5 },
          borderRadius: 4,
          border: '1px solid #e2e8f0'
        }}
      >
        <Stack spacing={3}>
          <Box sx={{ textAlign: 'center' }}>
            <BadgeOutlinedIcon
              sx={{ fontSize: 48, color: '#2563eb' }}
            />

            <Typography variant="h4" fontWeight={700}>
              StaffDesk
            </Typography>

            <Typography color="text.secondary">
              Employee Management System
            </Typography>
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={600}>
              Welcome back
            </Typography>

            <Typography color="text.secondary" variant="body2">
              Sign in to manage your employees.
            </Typography>
          </Box>

          {error && <Alert severity="error">{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2.5}>
              <TextField
                label="Username or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                required
                fullWidth
              />

              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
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
                  : 'Sign in'}
              </Button>
            </Stack>
          </Box>

          <Typography variant="body2" textAlign="center">
            Don't have an account?{' '}
            <Link to="/signup">Create an account</Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}

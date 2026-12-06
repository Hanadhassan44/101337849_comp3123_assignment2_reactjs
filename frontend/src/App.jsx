
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link
} from 'react-router-dom';

import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Typography,
  Button
} from '@mui/material';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Employees from './pages/Employees';
import AddEmployee from './pages/AddEmployee';
import EditEmployee from './pages/EditEmployee';
import EmployeeDetails from './pages/EmployeeDetails';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2563eb',
      dark: '#1d4ed8',
      light: '#60a5fa'
    },
    secondary: {
      main: '#7c3aed'
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff'
    },
    text: {
      primary: '#0f172a',
      secondary: '#64748b'
    },
    success: {
      main: '#16a34a'
    },
    error: {
      main: '#dc2626'
    }
  },

  typography: {
    fontFamily: '"Inter", "Segoe UI", Arial, sans-serif',
    h4: {
      fontWeight: 800,
      letterSpacing: '-1.2px'
    },
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.5px'
    },
    h6: {
      fontWeight: 700
    },
    button: {
      fontWeight: 600,
      textTransform: 'none'
    }
  },

  shape: {
    borderRadius: 10
  },

  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true
      },
      styleOverrides: {
        root: {
          borderRadius: 9,
          padding: '9px 18px',
          transition: 'all 0.2s ease'
        },
        containedPrimary: {
          '&:hover': {
            boxShadow: '0 4px 14px rgba(37,99,235,0.25)'
          }
        }
      }
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 9,
          backgroundColor: '#ffffff',
          '& fieldset': {
            borderColor: '#dbe2ea'
          },
          '&:hover fieldset': {
            borderColor: '#94a3b8'
          }
        }
      }
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid #f1f5f9',
          padding: '16px'
        }
      }
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none'
        }
      }
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16
        }
      }
    },

    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 10
        }
      }
    }
  }
});

function NotFound() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        p: 3
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: 90, md: 140 },
          fontWeight: 800,
          color: 'primary.main',
          lineHeight: 1
        }}
      >
        404
      </Typography>

      <Typography variant="h4" mt={2}>
        Page not found
      </Typography>

      <Typography color="text.secondary" mt={1}>
        The page you are looking for does not exist.
      </Typography>

      <Button
        component={Link}
        to="/employees"
        variant="contained"
        sx={{ mt: 4 }}
      >
        Back to workspace
      </Button>
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route
              path="/"
              element={<Navigate to="/employees" replace />}
            />

            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route
                  path="/employees"
                  element={<Employees />}
                />

                <Route
                  path="/employees/add"
                  element={<AddEmployee />}
                />

                <Route
                  path="/employees/:id"
                  element={<EmployeeDetails />}
                />

                <Route
                  path="/employees/:id/edit"
                  element={<EditEmployee />}
                />
              </Route>
            </Route>

            {/* Unknown routes */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

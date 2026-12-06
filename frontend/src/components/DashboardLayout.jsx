
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  Typography,
  Avatar,
  Stack,
  Divider,
  Button,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText
} from '@mui/material';

import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';

import { useAuth } from '../context/AuthContext';

const sidebarWidth = 264;

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);

  const username = user?.username || 'Account';

  const navigation = [
    {
      label: 'Employees',
      path: '/employees',
      icon: <PeopleAltOutlinedIcon />
    },
    {
      label: 'Add employee',
      path: '/employees/add',
      icon: <PersonAddOutlinedIcon />
    }
  ];

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const sidebar = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        p: 2.5
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box
          sx={{
            bgcolor: '#2563eb',
            color: '#fff',
            borderRadius: 2.5,
            p: 1.2,
            display: 'flex'
          }}
        >
          <BadgeOutlinedIcon />
        </Box>

        <Box>
          <Typography fontSize={21} fontWeight={800}>
            StaffDesk
          </Typography>
          <Typography variant="caption" color="text.secondary">
            People management
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ my: 3 }} />

      <Typography
        variant="caption"
        sx={{
          color: '#94a3b8',
          fontWeight: 700,
          letterSpacing: 1.5,
          px: 1.5
        }}
      >
        WORKSPACE
      </Typography>

      <List sx={{ mt: 1 }}>
        {navigation.map((item) => (
          <ListItemButton
            key={item.path}
            component={NavLink}
            to={item.path}
            end
            onClick={() => setMobileOpen(false)}
            sx={{
              borderRadius: 2,
              mb: 0.8,
              py: 1.3,
              color: '#64748b',
              '& .MuiListItemIcon-root': {
                minWidth: 38,
                color: 'inherit'
              },
              '&.active': {
                bgcolor: '#eff6ff',
                color: '#2563eb'
              },
              '&.active .MuiTypography-root': {
                fontWeight: 700
              },
              '&:hover': {
                bgcolor: '#f1f5f9'
              }
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Box
        sx={{
          bgcolor: '#f0fdf4',
          border: '1px solid #dcfce7',
          borderRadius: 3,
          p: 2,
          mb: 2
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <ShieldOutlinedIcon
            sx={{ color: '#16a34a', fontSize: 20 }}
          />
          <Typography
            variant="body2"
            fontWeight={700}
            color="#166534"
          >
            Private workspace
          </Typography>
        </Stack>

        <Typography
          variant="caption"
          color="#15803d"
          display="block"
          sx={{ mt: 1 }}
        >
          Employee records are restricted to your account.
        </Typography>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Avatar
          sx={{
            bgcolor: '#e0e7ff',
            color: '#4338ca',
            fontWeight: 700
          }}
        >
          {username.charAt(0).toUpperCase()}
        </Avatar>

        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={700} noWrap>
            {username}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Workspace account
          </Typography>
        </Box>
      </Stack>

      <Button
        fullWidth
        startIcon={<LogoutOutlinedIcon />}
        onClick={handleLogout}
        sx={{
          justifyContent: 'flex-start',
          color: '#dc2626',
          textTransform: 'none',
          borderRadius: 2,
          py: 1.2
        }}
      >
        Sign out
      </Button>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: '#f8fafc'
      }}
    >
      {/* Desktop sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: sidebarWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: sidebarWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid #e2e8f0'
          }
        }}
      >
        {sidebar}
      </Drawer>

      {/* Mobile sidebar */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: sidebarWidth
          }
        }}
      >
        {sidebar}
      </Drawer>

      {/* Main workspace */}
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            height: 72,
            bgcolor: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            px: { xs: 2, md: 4 }
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <IconButton
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: 'none' } }}
            >
              <MenuOutlinedIcon />
            </IconButton>

            <Typography fontWeight={600}>
              Employee workspace
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                width: 8,
                height: 8,
                bgcolor: '#22c55e',
                borderRadius: '50%'
              }}
            />

            <Typography variant="body2" color="text.secondary">
              Signed in
            </Typography>
          </Stack>
        </Stack>

        <Box
          component="main"
          sx={{
            p: { xs: 2, sm: 3, lg: 4 },
            maxWidth: 1600,
            mx: 'auto'
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

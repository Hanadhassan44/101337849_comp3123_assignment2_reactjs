
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Paper, Typography, Stack, TextField,
  Button, Avatar, Alert, Divider,
  CircularProgress, InputAdornment
} from '@mui/material';

import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import PersonOutlineIcon from '@mui/icons-material/Person';
import WorkOutlineIcon from '@mui/icons-material/Work';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';

import { getPictureUrl } from '../api/employees';

const emptyEmployee = {
  first_name: '',
  last_name: '',
  email: '',
  position: '',
  department: '',
  salary: '',
  date_of_joining: ''
};

export default function EmployeeForm({
  initialData,
  onSubmit,
  loading = false,
  serverError = '',
  submitLabel = 'Save employee'
}) {
  const [form, setForm] = useState(() => ({
    ...emptyEmployee,
    ...(initialData || {}),
    date_of_joining:
      initialData?.date_of_joining?.slice(0, 10) || ''
  }));

  const [picture, setPicture] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (!picture) {
      setPreview('');
      return;
    }

    const url = URL.createObjectURL(picture);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [picture]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: ''
    }));
  }

  function handlePicture(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    event.target.value = '';

    setFileError('');

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      setFileError(
        'Please select a JPEG, PNG or WebP image.'
      );
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFileError(
        'Profile picture must not exceed 2 MB.'
      );
      return;
    }

    setPicture(file);
  }

  function validate() {
    const nextErrors = {};

    const textFields = [
      ['first_name', 'First name', 50],
      ['last_name', 'Last name', 50],
      ['position', 'Position', 100],
      ['department', 'Department', 100]
    ];

    textFields.forEach(([field, label, max]) => {
      const length = form[field].trim().length;

      if (length < 2 || length > max) {
        nextErrors[field] =
          `${label} must contain 2–${max} characters.`;
      }
    });

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      form.email.trim()
    )) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (
      !form.salary ||
      !Number.isFinite(Number(form.salary)) ||
      Number(form.salary) <= 0
    ) {
      nextErrors.salary = 'Enter a salary greater than zero.';
    }

    if (!form.date_of_joining) {
      nextErrors.date_of_joining = 'Select a joining date.';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading || !validate() || fileError) return;

    await onSubmit({
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim().toLowerCase(),
      position: form.position.trim(),
      department: form.department.trim(),
      salary: Number(form.salary),
      date_of_joining: form.date_of_joining
    }, picture);
  }

  function renderField(name, label, options = {}) {
    return (
      <TextField
        name={name}
        label={label}
        value={form[name]}
        onChange={handleChange}
        error={Boolean(errors[name])}
        helperText={errors[name]}
        disabled={loading}
        required
        fullWidth
        {...options}
      />
    );
  }

  const sectionStyle = {
    p: { xs: 2.5, md: 4 },
    borderRadius: 3,
    border: '1px solid #e2e8f0'
  };

  const fieldsGrid = {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: '1fr 1fr'
    },
    gap: 2.5
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Stack spacing={3}>

        {serverError && (
          <Alert severity="error">{serverError}</Alert>
        )}

        {/* Profile picture */}
        <Paper elevation={0} sx={sectionStyle}>
          <Typography variant="h6" fontWeight={700}>
            Profile picture
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            mt={0.5}
          >
            Give this employee a recognizable profile.
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={3}
            alignItems="center"
            sx={{ mt: 3 }}
          >
            <Avatar
              src={
                preview ||
                getPictureUrl(initialData?.profile_picture)
              }
              alt="Employee profile preview"
              sx={{
                width: 110,
                height: 110,
                bgcolor: '#eff6ff',
                color: '#2563eb',
                border: '4px solid #ffffff',
                boxShadow: '0 0 0 1px #e2e8f0'
              }}
            >
              <PersonOutlineIcon sx={{ fontSize: 52 }} />
            </Avatar>

            <Stack spacing={1.5} alignItems="flex-start">
              <Button
                component="label"
                variant="outlined"
                startIcon={<CloudUploadOutlinedIcon />}
                disabled={loading}
                sx={{ textTransform: 'none' }}
              >
                Choose picture

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={handlePicture}
                />
              </Button>

              <Typography variant="caption" color="text.secondary">
                JPEG, PNG or WebP · Maximum 2 MB
              </Typography>

              {picture && (
                <>
                  <Typography
                    variant="caption"
                    color="success.main"
                  >
                    Selected: {picture.name}
                  </Typography>

                  <Button
                    size="small"
                    color="error"
                    disabled={loading}
                    onClick={() => {
                      setPicture(null);
                      setFileError('');
                    }}
                  >
                    Remove selection
                  </Button>
                </>
              )}
            </Stack>
          </Stack>

          {fileError && (
            <Alert
              severity="error"
              sx={{ mt: 2 }}
              onClose={() => setFileError('')}
            >
              {fileError}
            </Alert>
          )}
        </Paper>

        {/* Personal information */}
        <Paper elevation={0} sx={sectionStyle}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <PersonOutlineIcon color="primary" />
            <Typography variant="h6" fontWeight={700}>
              Personal information
            </Typography>
          </Stack>

          <Typography
            variant="body2"
            color="text.secondary"
            mt={0.5}
          >
            Basic identity and contact information.
          </Typography>

          <Divider sx={{ my: 3 }} />

          <Box sx={fieldsGrid}>
            {renderField('first_name', 'First name')}
            {renderField('last_name', 'Last name')}

            <Box sx={{ gridColumn: '1 / -1' }}>
              {renderField('email', 'Email address', {
                type: 'email',
                placeholder: 'employee@example.com'
              })}
            </Box>
          </Box>
        </Paper>

        {/* Employment information */}
        <Paper elevation={0} sx={sectionStyle}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <WorkOutlineIcon color="primary" />
            <Typography variant="h6" fontWeight={700}>
              Employment details
            </Typography>
          </Stack>

          <Typography
            variant="body2"
            color="text.secondary"
            mt={0.5}
          >
            Position, department, salary and joining date.
          </Typography>

          <Divider sx={{ my: 3 }} />

          <Box sx={fieldsGrid}>
            {renderField('position', 'Position', {
              placeholder: 'e.g. Software Developer'
            })}

            {renderField('department', 'Department', {
              placeholder: 'e.g. Engineering'
            })}

            {renderField('salary', 'Salary', {
              type: 'number',
              slotProps: {
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      CAD
                    </InputAdornment>
                  )
                },
                htmlInput: {
                  min: 0.01,
                  step: 0.01
                }
              }
            })}

            {renderField('date_of_joining', 'Joining date', {
              type: 'date',
              slotProps: {
                inputLabel: { shrink: true }
              }
            })}
          </Box>
        </Paper>

        {/* Form actions */}
        <Stack
          direction="row"
          justifyContent="flex-end"
          spacing={2}
          sx={{ pb: 3 }}
        >
          <Button
            component={Link}
            to="/employees"
            disabled={loading}
            variant="outlined"
            color="inherit"
            sx={{ textTransform: 'none', px: 3 }}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={
              loading
                ? <CircularProgress size={18} />
                : <SaveOutlinedIcon />
            }
            sx={{
              textTransform: 'none',
              px: 3,
              py: 1.3,
              borderRadius: 2,
              fontWeight: 600
            }}
          >
            {loading ? 'Saving...' : submitLabel}
          </Button>
        </Stack>

      </Stack>
    </Box>
  );
}

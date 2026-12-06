
import api from './axios';

export async function getEmployees() {
  const { data } = await api.get('/emp/employees');
  return data.employees;
}

export async function getEmployee(id) {
  const { data } = await api.get(`/emp/employees/${id}`);
  return data.employee;
}

export async function searchEmployees(filters) {
  const { data } = await api.get('/emp/employees/search', {
    params: filters
  });

  return data.employees;
}

function buildFormData(employee, picture) {
  const formData = new FormData();

  const fields = [
    'first_name',
    'last_name',
    'email',
    'position',
    'salary',
    'date_of_joining',
    'department'
  ];

  fields.forEach((field) => {
    formData.append(field, employee[field]);
  });

  if (picture) {
    formData.append('profile_picture', picture);
  }

  return formData;
}

export async function createEmployee(employee, picture) {
  const { data } = await api.post(
    '/emp/employees',
    buildFormData(employee, picture)
  );

  return data.employee;
}

export async function updateEmployee(id, employee, picture) {
  const { data } = await api.put(
    `/emp/employees/${id}`,
    buildFormData(employee, picture)
  );

  return data.employee;
}

export async function deleteEmployee(id) {
  await api.delete('/emp/employees', {
    params: { eid: id }
  });
}

export function getPictureUrl(picture) {
  if (!picture) return undefined;

  const serverUrl = new URL(
    import.meta.env.VITE_API_URL
  ).origin;

  return `${serverUrl}${picture}`;
}

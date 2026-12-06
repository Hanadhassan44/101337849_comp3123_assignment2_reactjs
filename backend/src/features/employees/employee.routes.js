
const express = require('express');

const requireAuth = require('../../middleware/requireAuth');

const {
  uploadPicture
} = require('../../middleware/uploadPicture');

const {
  listEmployees,
  addEmployee,
  findEmployee,
  editEmployee,
  removeEmployee,
  searchEmployees
} = require('./employee.controller');

const {
  validateEmployee,
  validateEmployeeId,
  validateSearch
} = require('./employee.validation');

const router = express.Router();

router.use(requireAuth);

router.get('/employees', listEmployees);

router.get(
  '/employees/search',
  validateSearch,
  searchEmployees
);

router.post(
  '/employees',
  uploadPicture,
  validateEmployee,
  addEmployee
);

router.get(
  '/employees/:eid',
  validateEmployeeId,
  findEmployee
);

router.put(
  '/employees/:eid',
  validateEmployeeId,
  uploadPicture,
  validateEmployee,
  editEmployee
);

router.delete(
  '/employees',
  validateEmployeeId,
  removeEmployee
);

module.exports = router;


const Employee = require('./employee.model');

const {
  savePicture,
  removePicture
} = require('../../middleware/uploadPicture');

// List authenticated user's employees
async function listEmployees(req, res, next) {
  try {
    const employees = await Employee.find({
      user: req.user._id
    }).sort({ created_at: -1 });

    return res.status(200).json({
      success: true,
      total: employees.length,
      employees
    });
  } catch (error) {
    next(error);
  }
}

// Create employee
async function addEmployee(req, res, next) {
  let picturePath = '';

  try {
    picturePath = await savePicture(req.file);

    const employee = await Employee.create({
      ...req.validatedEmployee,
      profile_picture: picturePath,
      user: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: 'Employee added successfully',
      employee
    });
  } catch (error) {
    await removePicture(picturePath);
    next(error);
  }
}

// Find employee by ID and owner
async function findEmployee(req, res, next) {
  try {
    const employee = await Employee.findOne({
      _id: req.employeeId,
      user: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee record not found'
      });
    }

    return res.status(200).json({
      success: true,
      employee
    });
  } catch (error) {
    next(error);
  }
}

// Update employee and optionally replace picture
async function editEmployee(req, res, next) {
  let newPicture = '';

  try {
    const filter = {
      _id: req.employeeId,
      user: req.user._id
    };

    const existingEmployee = await Employee.findOne(filter);

    if (!existingEmployee) {
      return res.status(404).json({
        success: false,
        message: 'Employee record not found'
      });
    }

    const updateData = {
      ...req.validatedEmployee
    };

    if (req.file) {
      newPicture = await savePicture(req.file);
      updateData.profile_picture = newPicture;
    }

    const previousEmployee = await Employee.findOneAndUpdate(
      filter,
      { $set: updateData },
      {
        new: false,
        runValidators: true
      }
    );

    if (!previousEmployee) {
      await removePicture(newPicture);

      return res.status(404).json({
        success: false,
        message: 'Employee record not found'
      });
    }

    // Only delete the previous picture after a successful update.
    if (newPicture) {
      await removePicture(
        previousEmployee.profile_picture
      );
    }

    const employee = {
      ...previousEmployee.toObject(),
      ...updateData
    };

    return res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      employee
    });
  } catch (error) {
    await removePicture(newPicture);
    next(error);
  }
}

// Delete employee and associated picture
async function removeEmployee(req, res, next) {
  try {
    const employee = await Employee.findOneAndDelete({
      _id: req.employeeId,
      user: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee record not found'
      });
    }

    await removePicture(employee.profile_picture);

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}

// Escape user-provided regular expression characters
function escapeRegex(value) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&'
  );
}

// Search authenticated user's employees
async function searchEmployees(req, res, next) {
  try {
    const {
      department,
      position
    } = req.validatedSearch;

    const filter = {
      user: req.user._id
    };

    if (department) {
      filter.department = {
        $regex: escapeRegex(department),
        $options: 'i'
      };
    }

    if (position) {
      filter.position = {
        $regex: escapeRegex(position),
        $options: 'i'
      };
    }

    const employees = await Employee.find(filter)
      .sort({ created_at: -1 });

    return res.status(200).json({
      success: true,
      total: employees.length,
      employees
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listEmployees,
  addEmployee,
  findEmployee,
  editEmployee,
  removeEmployee,
  searchEmployees
};

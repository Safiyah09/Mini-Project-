const ApiError = require('../../../../../shared/shared_utilities/ApiError');
const ApiResponse = require('../../../../../shared/shared_utilities/ApiResponse');

/**
 * Get all pharmacy staff users
 * GET /api/pharmacy/users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await req.models.User.find()
      .populate('role', 'role_id role_name')
      .sort({ name: 1 });

    return ApiResponse.success(res, users, 'Pharmacy users retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Update pharmacy user
 * PUT /api/pharmacy/users/:id
 */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, role_id, isActive } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (isActive !== undefined) updateData.isActive = isActive;

    if (role_id) {
      const role = await req.models.Role.findOne({ role_id: role_id.toUpperCase() });
      if (!role) throw ApiError.badRequest(`Role '${role_id}' does not exist.`);
      updateData.role = role._id;
    }

    const user = await req.models.User.findByIdAndUpdate(id, updateData, { new: true })
      .populate('role', 'role_id role_name');

    if (!user) {
      throw ApiError.notFound(`User not found with id: ${id}`);
    }

    return ApiResponse.success(res, user, 'User updated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllUsers,
  updateUser
};

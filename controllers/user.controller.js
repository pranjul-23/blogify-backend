const userRepository = require("../repositories/user.repository");

async function handleGetCurrentUser(req, res) {
  try {
    const user = await userRepository.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
        data: req.user,
      });
    }
    return res.status(200).json({
      success: true,
      message: "User fetched successfully.",
      data: user,
    });
  } catch (error) {
    console.error(error);
    return next(err);
  }
}

async function handleGetUserById(req, res, next) {
  try {
    const user = await userRepository.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const { email, ...publicProfile } = user;
    return res.status(200).json({
      success: true,
      user: publicProfile,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  handleGetCurrentUser,
  handleGetUserById
};

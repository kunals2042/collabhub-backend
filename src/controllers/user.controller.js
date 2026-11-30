export const getCurrentUser = (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'User fetched successfully',
    data: req.user,
  });
};
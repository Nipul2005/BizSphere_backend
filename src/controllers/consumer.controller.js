import asyncHandler from "../utils/AsyncHandler.utils.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import Service from "../models/services.model.js";
import User from "../models/user.model.js";

export const getSerices = asyncHandler(async (req, res) => {
  const serives = await Service.aggregate([
    {
      $project: {
        __v: 0,
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
    {
      $limit: 4,
    },
  ]);

  return res.status(200).json(new ApiResponse(200, "success", serives));
});

export const getProviderslist = asyncHandler(async (req, res) => {
  const providers = await User.find({ type: "provider" });

  return res.status(200).json(new ApiResponse(200, "success", providers));
});

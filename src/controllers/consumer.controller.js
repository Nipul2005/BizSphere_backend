import asyncHandler from "../utils/AsyncHandler.utils.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import Service from "../models/services.model.js";
import User from "../models/user.model.js";

export const getServices = asyncHandler(async (req, res) => {
  const services = await Service.aggregate([
    {
      $lookup: {
        from: "users",
        localField: "provider",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $unwind: "$user",
    },
    {
      $project: {
        serviceName: 1,
        serviceCategory: 1,
        sortDescription: 1,
        description: 1,
        price: 1,
        media: 1,
        features: 1,
        status: 1,
        ratings: 1,
        email: "$user.email",
        phone: "$user.phone",
        userName: "$user.userName",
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

  return res.status(200).json(new ApiResponse(200, "success", services));
});

export const getProviderslist = asyncHandler(async (req, res) => {
  const providers = await User.find({ type: "provider" });

  return res.status(200).json(new ApiResponse(200, "success", providers));
});

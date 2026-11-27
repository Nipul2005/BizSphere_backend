import User from "../models/user.model.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import ApiError from "../utils/ApiError.utils.js";
import { accessTokenOption, refreshTokenOption } from "../constants.js";
import { expireToken } from "../constants.js";
import { imageShaper } from "../utils/imageShaper.utils.js";
import { bizSphereFileUploader } from "../utils/cloudinary.utils.js";
import Service from "../models/services.model.js";

//signup
export const signUp = asyncHandler(async (req, res) => {
  const { name, email, password, type, userName } = req.body;

  const isUserNameExist = await User.findByUserNameOrEmail(userName);

  if (isUserNameExist) {
    throw new ApiError(
      "Username already taken",
      409,
      "USERNAME_ALREADY_EXISTS",
    );
  }

  const isExist = await User.findByUserNameOrEmail(email);

  if (isExist) {
    throw new ApiError("Email already exist", 409, "CONFLICT");
  }

  const user = await User.create({
    name,
    email,
    password,
    type,
    userName,
  });

  const accesstoken = await user.generateAccessToken();
  const refreshToken = await user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -__v -createdAt -updatedAt",
  );

  return res
    .status(201)
    .cookie("accessToken", accesstoken, accessTokenOption)
    .cookie("refreshToken", refreshToken, refreshTokenOption)
    .json(new ApiResponse(201, "User registered successfully", createdUser));
});

// login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findByUserNameOrEmail(email).select("+password");

  if (!user) {
    throw new ApiError(
      "Email or password is incorrect",
      404,
      "INVALID_CREDENTIAL",
    );
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw new ApiError(
      "Email or password is incorrect",
      404,
      "INVALID_CREDENTIAL",
    );
  }

  const accessToken = await user.generateAccessToken();
  const refreshToken = await user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  const userObject = user.toObject();

  delete userObject.password;
  delete userObject.refreshToken;
  return res
    .status(200)
    .cookie("accessToken", accessToken, accessTokenOption)
    .cookie("refreshToken", refreshToken, refreshTokenOption)
    .json(new ApiResponse(200, "success", userObject));
});

//logout
export const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    refreshToken: null,
  });

  return res
    .status(200)
    .clearCookie("accessToken", expireToken)
    .clearCookie("refreshToken", expireToken)
    .json(new ApiResponse(200, null, "User logged out successfully"));
});

//guess current user
export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, "loggedIn", req.user));
});

export const createService = asyncHandler(async (req, res) => {
  const {
    serviceName,
    serviceCategory,
    sortDescription,
    description,
    price,
    features,
  } = req.body;
  const serviceImages = req.files;

  // Validate required fields
  if (
    !serviceName?.trim() ||
    !serviceCategory?.trim() ||
    !sortDescription?.trim() ||
    !description?.trim() ||
    !price ||
    !features.length === 0
  ) {
    throw new ApiError("All fields are required", 400);
  }

  // Validate images
  if (!serviceImages || serviceImages.length === 0) {
    throw new ApiError(400, "Add at least one image of your service");
  }

  // Process images
  const shapedImages = await Promise.all(
    serviceImages.map((file) => imageShaper(file)),
  );

  // Upload to Cloudinary
  const uploads = await bizSphereFileUploader(shapedImages, req.user._id);

  const service = await Service.create({
    provider: req.user._id,
    serviceName: serviceName,
    serviceCategory,
    sortDescription,
    description,
    price,
    media: uploads.map(({ public_id, secure_url }) => ({
      public_id,
      secure_url,
    })),
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "Service created successfully"));
});

export const myServices = asyncHandler(async (req, res) => {
  const services = await Service.aggregate([
    {
      $match: {
        provider: req.user._id,
      },
    },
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
  ]);

  return res.status(200).json(new ApiResponse(201, "success", services));
});

export const updateProviderDetails = asyncHandler(async (req, res) => {
  const { type, name, userName, number, gender, location, bio } = req.body;
  console.log(type, name, userName, number, gender, location, bio);
  return res
    .status(200)
    .json({ type, name, userName, number, gender, location, bio });
});

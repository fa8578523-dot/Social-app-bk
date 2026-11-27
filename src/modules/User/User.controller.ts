import { Response } from "express";
import { AuthRequest } from "../../middlewares/auth.middleware";
import * as UserService from "./user.service";

// GET PROFILE
export const getProfile = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const userId = req.userId!;

        const result = await UserService.getProfile(userId);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error: any) {
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE PROFILE
export const updateProfile = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const userId = req.userId!;

        const result = await UserService.updateProfile(
            userId,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: result
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// FOLLOW USER
export const followUser = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const result = await UserService.followUser(
            req.userId!,
            req.params.userId
        );

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// UNFOLLOW USER
export const unfollowUser = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const result = await UserService.unfollowUser(
            req.userId!,
            req.params.userId
        );

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const searchUsers = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const keyword = String(req.query.keyword || "");

        const result = await UserService.searchUsers(
            keyword,
            req.userId!
        );

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getSuggestions = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const result = await UserService.getSuggestions(
            req.userId!
        );

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getUserProfile = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const result = await UserService.getUserProfile(
            req.params.userId,
            req.userId!
        );

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error: any) {
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
};
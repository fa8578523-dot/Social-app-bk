import { Router } from "express";
import * as UserController from "./user.controller";
import { authenticate } from "../../middlewares/auth.middleware";

const router = Router();

// All user routes require authentication
router.use(authenticate);

// Profile
router.get("/me", UserController.getProfile);
router.put("/me", UserController.updateProfile);

// Search and suggestions
router.get("/search", UserController.searchUsers);
router.get("/suggestions", UserController.getSuggestions);

// Follow / Unfollow
router.post("/:userId/follow", UserController.followUser);
router.delete("/:userId/follow", UserController.unfollowUser);

// View another user's profile
router.get("/:userId", UserController.getUserProfile);

export default router;
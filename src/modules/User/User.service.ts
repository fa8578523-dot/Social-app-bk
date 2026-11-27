import User from "../../models/User";

// GET USER PROFILE
export const getProfile = async (userId: string) => {
    const user = await User.findById(userId).select(
        "-password -verificationOTP -resetOTP -verificationOTPExpires -resetOTPExpires"
    );

    if (!user) {
        throw new Error("User not found");
    }

    return user;
};

// UPDATE USER PROFILE
export const updateProfile = async (
    userId: string,
    data: {
        name?: string;
        bio?: string;
        profilePicture?: string;
        isPrivate?: boolean;
    }
) => {
    const user = await User.findByIdAndUpdate(
        userId,
        { $set: data },
        {
            new: true,
            runValidators: true
        }
    ).select("-password -verificationOTP -resetOTP");

    if (!user) {
        throw new Error("User not found");
    }

    return user;
};

// FOLLOW USER
export const followUser = async (
    currentUserId: string,
    targetUserId: string
) => {
    if (currentUserId === targetUserId) {
        throw new Error("You cannot follow yourself");
    }

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
        throw new Error("User not found");
    }

    if (currentUser.following.some(
        id => id.toString() === targetUserId
    )) {
        throw new Error("Already following this user");
    }

    await User.findByIdAndUpdate(currentUserId, {
        $addToSet: { following: targetUserId }
    });

    await User.findByIdAndUpdate(targetUserId, {
        $addToSet: { followers: currentUserId }
    });

    return { message: "User followed successfully" };
};

// UNFOLLOW USER
export const unfollowUser = async (
    currentUserId: string,
    targetUserId: string
) => {
    await User.findByIdAndUpdate(currentUserId, {
        $pull: { following: targetUserId }
    });

    await User.findByIdAndUpdate(targetUserId, {
        $pull: { followers: currentUserId }
    });

    return { message: "User unfollowed successfully" };
};


export const searchUsers = async (
    keyword: string,
    currentUserId: string
) => {
    if (!keyword || keyword.trim().length < 2) {
        throw new Error("Search keyword must be at least 2 characters");
    }

    const users = await User.find({
        _id: { $ne: currentUserId },
        isVerified: true,
        $or: [
            { name: { $regex: keyword.trim(), $options: "i" } },
            { email: { $regex: keyword.trim(), $options: "i" } }
        ]
    })
        .select("name email bio profilePicture isPrivate")
        .limit(20);

    return users;
};

export const getSuggestions = async (
    currentUserId: string
) => {
    const currentUser = await User.findById(currentUserId);

    if (!currentUser) {
        throw new Error("User not found");
    }

    const excludedIds = [
        currentUser._id,
        ...currentUser.following
    ];

    const suggestions = await User.find({
        _id: { $nin: excludedIds },
        isVerified: true
    })
        .select("name email bio profilePicture")
        .limit(10);

    return suggestions;
};

export const getUserProfile = async (
    targetUserId: string,
    viewerId: string
) => {
    const user = await User.findById(targetUserId)
        .select("name email bio profilePicture isPrivate followers following");

    if (!user) {
        throw new Error("User not found");
    }

    const isOwner = targetUserId === viewerId;

    const isFollowing = user.followers.some(
        id => id.toString() === viewerId
    );

    if (!user.isPrivate || isOwner || isFollowing) {
        return user;
    }

    return {
        _id: user._id,
        name: user.name,
        profilePicture: user.profilePicture,
        isPrivate: true,
        followersCount: user.followers.length,
        followingCount: user.following.length,
        message: "Follow this account to see more details"
    };
};


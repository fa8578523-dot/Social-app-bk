import crypto from "crypto";
import User from "../../models/User";
import Session from "../../models/Session";

import {
    hashPassword,
    comparePassword
} from "../../utils/password";

import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} from "../../utils/jwt";

import { sendOTPEmail } from "../../utils/email";

const hashValue = (value: string): string =>
    crypto.createHash("sha256").update(value).digest("hex");

const generateOTP = (): string =>
    crypto.randomInt(100000, 1000000).toString();

const getRefreshExpiry = (): Date =>
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

// REGISTER
export const register = async (
    name: string,
    email: string,
    password: string
) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new Error("Email already exists");
    }

    const hashedPassword = await hashPassword(password);
    const otp = generateOTP();

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        verificationOTP: hashValue(otp),
        verificationOTPExpires: new Date(Date.now() + 10 * 60 * 1000)
    });

    await sendOTPEmail(
        email,
        otp,
        "Verify Your Social App Account"
    );

    return {
        message: "Registration successful. Check your email for OTP.",
        userId: user._id
    };
};

// EMAIL VERIFICATION
export const verifyEmail = async (
    email: string,
    otp: string
) => {
    const user = await User.findOne({ email });

    if (!user) {
        throw new Error("User not found");
    }

    if (user.isVerified) {
        throw new Error("Email already verified");
    }

    if (
        !user.verificationOTP ||
        !user.verificationOTPExpires ||
        user.verificationOTPExpires.getTime() < Date.now()
    ) {
        throw new Error("OTP expired");
    }

    if (hashValue(otp) !== user.verificationOTP) {
        throw new Error("Invalid OTP");
    }

    user.isVerified = true;
    user.verificationOTP = undefined;
    user.verificationOTPExpires = undefined;

    await user.save();

    return {
        message: "Email verified successfully"
    };
};

// LOGIN
export const login = async (
    email: string,
    password: string
) => {
    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.password) {
        throw new Error("Invalid email or password");
    }

    const isMatch = await comparePassword(
        password,
        user.password
    );

    if (!isMatch) {
        throw new Error("Invalid email or password");
    }

    if (!user.isVerified) {
        throw new Error("Please verify your email first");
    }

    const accessToken = generateAccessToken(
        user._id.toString()
    );

    const refreshToken = generateRefreshToken(
        user._id.toString()
    );

    await Session.create({
        userId: user._id,
        refreshToken: hashValue(refreshToken),
        expiresAt: getRefreshExpiry()
    });

    return {
        message: "Login successful",
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email
        }
    };
};

// REFRESH TOKEN
export const refreshTokens = async (
    oldRefreshToken: string
) => {
    let payload;

    try {
        payload = verifyRefreshToken(oldRefreshToken);
    } catch {
        throw new Error("Invalid or expired refresh token");
    }

    const oldHash = hashValue(oldRefreshToken);

    const session = await Session.findOne({
        userId: payload.userId,
        refreshToken: oldHash,
        revoked: false,
        expiresAt: { $gt: new Date() }
    });

    if (!session) {
        throw new Error("Session not found or revoked");
    }

    // Revoke old session before creating a new one
    session.revoked = true;
    await session.save();

    const newAccessToken = generateAccessToken(payload.userId);
    const newRefreshToken = generateRefreshToken(payload.userId);

    await Session.create({
        userId: payload.userId,
        refreshToken: hashValue(newRefreshToken),
        expiresAt: getRefreshExpiry()
    });

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
    };
};

// LOGOUT
export const logout = async (
    refreshToken: string
) => {
    const session = await Session.findOneAndUpdate(
        {
            refreshToken: hashValue(refreshToken),
            revoked: false
        },
        {
            revoked: true
        },
        { new: true }
    );

    if (!session) {
        throw new Error("Session not found");
    }

    return {
        message: "Logged out successfully"
    };
};

// FORGOT PASSWORD
export const forgotPassword = async (
    email: string
) => {
    const user = await User.findOne({ email });

    if (!user) {
        throw new Error("If the account exists, a reset code will be sent");
    }

    const otp = generateOTP();

    user.resetOTP = hashValue(otp);
    user.resetOTPExpires = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    await sendOTPEmail(
        email,
        otp,
        "Social App Password Reset"
    );

    return {
        message: "Password reset code sent"
    };
};

// RESET PASSWORD
export const resetPassword = async (
    email: string,
    otp: string,
    newPassword: string
) => {
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        throw new Error("Invalid reset request");
    }

    if (
        !user.resetOTP ||
        !user.resetOTPExpires ||
        user.resetOTPExpires.getTime() < Date.now()
    ) {
        throw new Error("OTP expired or invalid");
    }

    if (hashValue(otp) !== user.resetOTP) {
        throw new Error("Invalid OTP");
    }

    user.password = await hashPassword(newPassword);
    user.resetOTP = undefined;
    user.resetOTPExpires = undefined;

    await user.save();

    // Revoke all existing sessions after password reset
    await Session.updateMany(
        { userId: user._id, revoked: false },
        { revoked: true }
    );

    return {
        message: "Password reset successfully. Please login again."
    };
};
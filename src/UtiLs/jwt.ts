import jwt, { SignOptions } from "jsonwebtoken";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

export interface TokenPayload {
    userId: string;
}

export const generateAccessToken = (
    userId: string
): string => {
    return jwt.sign(
        { userId },
        ACCESS_SECRET,
        {
            expiresIn: (process.env.ACCESS_TOKEN_EXPIRES || "15m") as SignOptions["expiresIn"]
        }
    );
};

export const generateRefreshToken = (
    userId: string
): string => {
    return jwt.sign(
        { userId },
        REFRESH_SECRET,
        {
            expiresIn: (process.env.REFRESH_TOKEN_EXPIRES || "7d") as SignOptions["expiresIn"]
        }
    );
};

export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, ACCESS_SECRET) as TokenPayload;
};

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, REFRESH_SECRET) as TokenPayload;
};
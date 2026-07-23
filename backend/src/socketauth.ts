import jwt from "jsonwebtoken";

type JwtPayload = {
  participantId: string;
};

export function verifyJWT(token: string): JwtPayload {
  if (!token) {
    throw new Error("No token provided");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;

    return decoded;
  } catch (err) {
    throw new Error("Invalid or expired token");
  }
}

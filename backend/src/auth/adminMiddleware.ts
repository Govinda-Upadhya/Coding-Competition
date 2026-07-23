import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";

export const adminAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ msg: "Unauthorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      adminId: string;
    };

    req.Id = decoded.adminId;

    next();
  } catch (error) {
    return res.status(401).json({ msg: "Invalid token" });
  }
};

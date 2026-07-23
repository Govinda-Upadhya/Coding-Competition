import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { loginValidation, signupValidation } from '../../validations';
import { prisma } from '../../db';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';

export const adminSignUp = async (req: Request, res: Response) => {
  try {
    const { username, password, email } = req.body;

    const adminValidated = signupValidation.safeParse({
      username,
      password,
      email,
    });

    if (!adminValidated.success) {
      return res.status(400).json({
        msg: "Couldn't signup",
        errors: adminValidated.error.format(),
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create admin
    const admin = await prisma.admin.create({
      data: {
        username,
        email,
        password: hashedPassword,
      },
    });

    return res.status(201).json({
      msg: 'Admin created successfully',
      admin: {
        id: admin.id,
        name: admin.username,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      msg: 'Internal server error',
    });
  }
};

export const adminSignIn = async (req: Request, res: Response) => {
  try {
    const { password, email } = req.body;

    const adminValidated = loginValidation.safeParse({
      password,
      email,
    });

    if (!adminValidated.success) {
      return res.status(400).json({
        msg: "Couldn't sign in",
        errors: adminValidated.error.format(),
      });
    }

    // find admin
    const admin = await prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) {
      return res.status(401).json({
        msg: 'Invalid email',
      });
    }

    // compare password
    const isPasswordValid = await bcrypt.compare(password, admin.password!);

    if (!isPasswordValid) {
      return res.status(401).json({
        msg: 'Invalid password',
      });
    }

    // generate jwt
    const token = jwt.sign(
      { adminId: admin.id },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' },
    );

    // send cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: false, // true in production (https)
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      msg: 'Signed in successfully',
      admin: {
        id: admin.id,
        name: admin.username,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      msg: 'Internal server error',
    });
  }
};

export const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { credential } = req.body;

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) {
      return res.status(400).json({ msg: 'couldnt signin' });
    }
    const email = payload.email;
    const name = payload.name;
    if (!email || !name) {
      return res.status(400).json({ msg: 'couldnt signin' });
    }
    let admin = await prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) {
      admin = await prisma.admin.create({
        data: {
          email,
          username: name,
          password: '', // google users don't need password
          age: 18,
          profile: payload.picture!,
        },
      });
    }
    if (admin.password) {
      return res
        .status(400)
        .json({ msg: 'Please signin using email, cannot signin with google' });
    }

    const token = jwt.sign(
      { id: admin.id, role: 'admin' },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' },
    );

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
    });

    res.json({ msg: 'Google auth success' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: 'Google auth failed' });
  }
};

export const getAdmin = async (req: Request, res: Response) => {
  try {
    const adminId = req.Id;

    // 🔍 fetch admin
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        username: true,
        email: true,
        profile: true, // if you have it
      },
    });

    // ❌ not found
    if (!admin) {
      return res.status(404).json({ msg: 'Admin not found' });
    }

    // ✅ success
    return res.status(200).json({
      msg: 'Admin fetched successfully',
      admin,
    });
  } catch (error) {
    console.error('Error fetching admin:', error);
    return res.status(500).json({
      msg: 'Internal server error',
    });
  }
};
export const userProfile = async (req: Request, res: Response) => {
  try {
    const participant = await prisma.admin.findUnique({
      where: {
        id: req.Id,
      },
      select: {
        id: true,
        username: true,
        email: true,
        profile: true,
        created_at: true,
        googleId: true,
      },
    });

    return res.json({
      participant,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      msg: 'Internal server error',
    });
  }
};
export const logoutAdmin = async (req: Request, res: Response) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // true in prod (HTTPS)
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/', // IMPORTANT: must match how cookie was set
    });

    return res.status(200).json({
      success: true,
      msg: 'Logged out successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      msg: 'Logout failed',
    });
  }
};

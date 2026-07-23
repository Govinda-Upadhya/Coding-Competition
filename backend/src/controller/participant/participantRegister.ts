import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { loginValidation, signupValidation } from '../../validations';
import { prisma } from '../../db';
import jwt from 'jsonwebtoken';
import { client } from '../admin/adminRegister';

export const participantSignUp = async (req: Request, res: Response) => {
  try {
    const { username, password, email } = req.body;

    const participantValidated = signupValidation.safeParse({
      username,
      password,
      email,
    });

    if (!participantValidated.success) {
      return res.status(400).json({
        msg: "Couldn't signup",
        errors: participantValidated.error.format(),
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create participant
    const participant = await prisma.participant.create({
      data: {
        username,
        email,
        password: hashedPassword,
      },
    });

    return res.status(201).json({
      msg: 'participant created successfully',
      participant: {
        id: participant.id,
        name: participant.username,
        email: participant.email,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      msg: 'Internal server error',
    });
  }
};
export const getUser = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).Id; // or req.userId depending on your middleware

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const user = await prisma.participant.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        username: true,
        email: true,
        profile: true,
        created_at: true,
        // ❌ password excluded
        // ❌ googleId excluded
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({
      message: 'Internal server error',
    });
  }
};
export const participantSignIn = async (req: Request, res: Response) => {
  try {
    const { password, email } = req.body;

    const participantValidated = loginValidation.safeParse({
      password,
      email,
    });

    if (!participantValidated.success) {
      return res.status(400).json({
        msg: "Couldn't sign in",
        errors: participantValidated.error.format(),
      });
    }

    // find participant
    const participant = await prisma.participant.findUnique({
      where: { email },
    });

    if (!participant) {
      return res.status(401).json({
        msg: 'Invalid email',
      });
    }

    // compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      participant.password!,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        msg: 'Invalid password',
      });
    }

    // generate jwt
    const token = jwt.sign(
      { participantId: participant.id },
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
      participant: {
        id: participant.id,
        name: participant.username,
        email: participant.email,
      },
      jwt: token,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      msg: 'Internal server error',
    });
  }
};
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
    let pariticipant = await prisma.participant.findUnique({
      where: { email },
    });

    if (!pariticipant) {
      pariticipant = await prisma.participant.create({
        data: {
          email,
          username: name,
          password: '', // google users don't need password
          age: 18,
          profile: payload.picture!,
        },
      });
    }
    if (pariticipant.password) {
      return res
        .status(400)
        .json({ msg: 'Please signin using email, cannot signin with google' });
    }

    const token = jwt.sign(
      { id: pariticipant.id, role: 'admin' },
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

export const userProfile = async (req: Request, res: Response) => {
  try {
    const participant = await prisma.participant.findUnique({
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

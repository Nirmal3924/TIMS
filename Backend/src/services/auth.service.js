const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');
const { signAccessToken } = require('../helpers/token.helper');

// Helper to hash passwords
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// Helper to verify passwords
const verifyPassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// Helper to generate tokens
const generateTokens = (user) => {
  const payload = {
    sub: user.id, // Use 'sub' as subject for consistency
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = signAccessToken(payload);
  // For simplicity, we'll just use a second access token as refresh for now
  const refreshToken = signAccessToken(payload, '30d');

  return { accessToken, refreshToken };
};

// Register a new user
const register = async (data) => {
  const { email, password, name, phone, role } = data;
  const userRole = role?.toUpperCase() || 'STUDENT';

  // Check if user already exists
  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Determine default status based on role
  const needsApproval = userRole === 'TRAINER' || userRole === 'HR';
  const status = needsApproval ? 'PENDING' : 'APPROVED';
  const isApproved = !needsApproval;

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await userRepository.create({
    email,
    password: hashedPassword,
    name,
    phone,
    role: userRole,
    isActive: true,
    status,
    isApproved,
  });

  // Create Student profile immediately if role is STUDENT
  if (user.role === 'STUDENT') {
    const { getPrisma } = require('../config/db');
    const prisma = getPrisma();
    const studentCount = await prisma.student.count();
    const studentId = `STU${String(studentCount + 1).padStart(3, '0')}`;
    
    await prisma.student.create({
      data: {
        studentId,
        fullName: name || '',
        email,
        phone: phone || '',
        userId: user.id,
      }
    });
  }

  // Create HR profile mapping if role is HR
  if (user.role === 'HR') {
    // NOTE: Our Prisma schema doesn't have hrProfile yet, so we'll skip this for now
    // const { PrismaClient } = require('@prisma/client');
    // const prisma = new PrismaClient();
    // await prisma.hrProfile.create({
    //   data: {
    //     hrId: `HR-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
    //     fullName: name || 'HR Manager',
    //     email: email,
    //     phone: phone || '',
    //     department: 'Talent Operations',
    //     userId: user.id,
    //   }
    // });
  }

  // If user needs approval, don't generate tokens yet
  if (needsApproval) {
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        status: user.status,
        isApproved: user.isApproved,
        isActive: user.isActive,
      },
      pendingApproval: true,
      message: 'Your account has been submitted for approval. Please wait for administrator approval.',
    };
  }

  // Generate tokens for approved users
  const freshUser = await userRepository.findById(user.id);
  const tokens = generateTokens(freshUser);
  await userRepository.updateLastLogin(freshUser.id);

  return {
    user: {
      id: freshUser.id,
      email: freshUser.email,
      name: freshUser.name,
      phone: freshUser.phone,
      role: freshUser.role,
      status: freshUser.status,
      isApproved: freshUser.isApproved,
      isActive: freshUser.isActive,
      studentId: freshUser.student?.studentId || null,
      studentProfileId: freshUser.student?.id || null,
      trainerId: freshUser.trainer?.trainerId || null,
      trainerProfileId: freshUser.trainer?.id || null,
      hrId: freshUser.hrProfile?.hrId || null,
      hrProfileId: freshUser.hrProfile?.id || null,
    },
    tokens,
  };
};

// Login user
const login = async (email, password) => {
  // Find user by email
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new Error('Invalid credentials');
  }

  // Verify password
  const passwordMatch = await verifyPassword(password, user.password);
  if (!passwordMatch) {
    throw new Error('Invalid credentials');
  }

  // Check if user is active
  if (!user.isActive) {
    throw new Error('Account is disabled');
  }

  // Check approval status
  if (user.status === 'PENDING') {
    throw new Error('Your account is awaiting admin approval.');
  }

  if (user.status === 'REJECTED') {
    const msg = user.rejectionReason 
      ? `Your account has been rejected: ${user.rejectionReason}`
      : 'Your account has been rejected. Contact administrator.';
    throw new Error(msg);
  }

  // Generate tokens
  const tokens = generateTokens(user);
  await userRepository.updateLastLogin(user.id);

  let avatar = user.avatar;
  if (user.role === 'STUDENT') {
    const { getPrisma } = require('../config/db');
    const prisma = getPrisma();
    const student = await prisma.student.findUnique({
      where: { userId: user.id }
    });
    if (student) {
      avatar = student.photo;
    }
  } else if (user.role === 'TRAINER') {
    const { getPrisma } = require('../config/db');
    const prisma = getPrisma();
    const trainer = await prisma.trainer.findUnique({
      where: { userId: user.id }
    });
    if (trainer) {
      avatar = trainer.photo;
    }
  }

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
      status: user.status,
      isApproved: user.isApproved,
      isActive: user.isActive,
      avatar: avatar || "",
      studentId: user.student?.studentId || null,
      studentProfileId: user.student?.id || null,
      trainerId: user.trainer?.trainerId || null,
      trainerProfileId: user.trainer?.id || null,
      hrId: user.hrProfile?.hrId || null,
      hrProfileId: user.hrProfile?.id || null,
    },
    tokens,
  };
};

module.exports = {
  register,
  login,
};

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

  // Check if user already exists
  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await userRepository.create({
    email,
    password: hashedPassword,
    name,
    phone,
    role: role?.toUpperCase() || 'STUDENT',
    isActive: true,
  });

  // Create HR profile mapping if role is HR
  if (user.role === 'HR') {
    const prisma = require('../config/db').getPrisma();
    await prisma.hrProfile.create({
      data: {
        hrId: `HR-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        fullName: name || 'HR Manager',
        email: email,
        phone: phone || '',
        department: 'Talent Operations',
        userId: user.id,
      }
    });
  }

  // Generate tokens
  const tokens = generateTokens(user);

  // Update last login
  await userRepository.updateLastLogin(user.id);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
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

  // Generate tokens
  const tokens = generateTokens(user);

  // Update last login
  await userRepository.updateLastLogin(user.id);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
    },
    tokens,
  };
};

module.exports = {
  register,
  login,
};

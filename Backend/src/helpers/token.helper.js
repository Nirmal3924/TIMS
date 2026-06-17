const jwt = require('jsonwebtoken');

const JWT_SECRET =
  process.env.JWT_SECRET || process.env.JWT_ACCESS_SECRET || 'tims-dev-secret-change-in-production';

const JWT_ISSUER = process.env.JWT_ISSUER || 'tims-api';
const JWT_AUDIENCE = process.env.JWT_AUDIENCE || 'tims-clients';

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const signOptions = {
  issuer: JWT_ISSUER,
  audience: JWT_AUDIENCE,
  algorithm: 'HS256',
};

const verifyOptions = {
  issuer: JWT_ISSUER,
  audience: JWT_AUDIENCE,
  algorithms: ['HS256'],
};

const signAccessToken = (payload, expiresIn = JWT_EXPIRES_IN) =>
  jwt.sign(payload, JWT_SECRET, {
    ...signOptions,
    expiresIn,
  });

const verifyAccessToken = (token) => jwt.verify(token, JWT_SECRET, verifyOptions);

const decodeAccessToken = (token) => jwt.decode(token);

module.exports = {
  JWT_SECRET,
  JWT_ISSUER,
  JWT_AUDIENCE,
  JWT_EXPIRES_IN,
  signAccessToken,
  verifyAccessToken,
  decodeAccessToken,
};

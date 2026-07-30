function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePassword(password) {
  if (!password || password.length < 8 || password.length > 16) {
    return false;
  }
  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);
  return hasUppercase && hasSpecial;
}

function validateName(name) {
  return name && name.trim().length >= 20 && name.trim().length <= 60;
}

function validateAddress(address) {
  return address && address.trim().length > 0 && address.trim().length <= 400;
}

function validateFields(req, res, next) {
  const { name, email, password, address } = req.body;
  const errors = {};

  if (name !== undefined && !validateName(name)) {
    errors.name = 'Name must be between 20 and 60 characters.';
  }

  if (email !== undefined && !validateEmail(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (password !== undefined && !validatePassword(password)) {
    errors.password = 'Password must be 8-16 characters and contain at least one uppercase letter and one special character.';
  }

  if (address !== undefined && !validateAddress(address)) {
    errors.address = 'Address must not exceed 400 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  next();
}

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validateAddress,
  validateFields
};

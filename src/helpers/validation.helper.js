const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.min': 'Tên phải có ít nhất 2 ký tự',
    'string.max': 'Tên không được quá 50 ký tự',
    'any.required': 'Vui lòng nhập tên',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Vui lòng nhập email',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
    'any.required': 'Vui lòng nhập mật khẩu',
  }),
  confirmPassword: Joi.any().valid(Joi.ref('password')).required().messages({
    'any.only': 'Mật khẩu xác nhận không khớp',
    'any.required': 'Vui lòng xác nhận mật khẩu',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không hợp lệ',
    'any.required': 'Vui lòng nhập email',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Vui lòng nhập mật khẩu',
  }),
});

const expenseSchema = Joi.object({
  amount: Joi.number().min(1).required().messages({
    'number.min': 'Số tiền phải lớn hơn 0',
    'any.required': 'Vui lòng nhập số tiền',
    'number.base': 'Số tiền không hợp lệ',
  }),
  reason: Joi.string().min(2).max(200).required().messages({
    'string.min': 'Lý do phải có ít nhất 2 ký tự',
    'string.max': 'Lý do không được quá 200 ký tự',
    'any.required': 'Vui lòng nhập lý do chi tiêu',
  }),
  category: Joi.string().required().messages({
    'any.required': 'Vui lòng chọn danh mục',
  }),
  date: Joi.date().required().messages({
    'any.required': 'Vui lòng chọn ngày',
    'date.base': 'Ngày không hợp lệ',
  }),
  note: Joi.string().max(500).allow('').optional(),
});

module.exports = { registerSchema, loginSchema, expenseSchema };

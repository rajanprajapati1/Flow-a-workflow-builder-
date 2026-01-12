import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
 name: {
  type: String,
  required: [true, 'Name is required'],
  trim: true,
  maxlength: [100, 'Name cannot be more than 100 characters'],
 },
 email: {
  type: String,
  required: [true, 'Email is required'],
  unique: true,
  lowercase: true,
  trim: true,
  match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
 },
 password: {
  type: String,
  required: [true, 'Password is required'],
  minlength: [6, 'Password must be at least 6 characters'],
  select: false,
 },
 avatar: {
  type: String,
  default: null,
 },
 pushSubscription: {
  type: Object,
  default: null,
 },
 settings: {
  notifications: { type: Boolean, default: true },
  emailAlerts: { type: Boolean, default: true },
  theme: { type: String, default: 'dark' },
 },
 createdAt: {
  type: Date,
  default: Date.now,
 },
 updatedAt: {
  type: Date,
  default: Date.now,
 },
});

// Hash password before saving and update timestamp
UserSchema.pre('save', async function () {
 // Update timestamp
 this.updatedAt = Date.now();

 // Hash password if modified
 if (this.isModified('password')) {
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
 }
});

// Compare password method
UserSchema.methods.comparePassword = async function (enteredPassword) {
 return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.models.User || mongoose.model('User', UserSchema);

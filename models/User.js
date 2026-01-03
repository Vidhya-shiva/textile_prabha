// models/User.js - Updated with Recently Viewed
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    validate: {
      validator: function(v) {
        return /^[6-9]\d{9}$/.test(v);
      },
      message: 'Please enter a valid 10-digit Indian phone number'
    }
  },
  isPhoneVerified: {
    type: Boolean,
    default: false,
  },
  otp: {
    type: String,
    select: false
  },
  otpExpiry: {
    type: Date,
    select: false
  },
  // ✅ NEW FIELD - Recently Viewed Products
  recentlyViewed: [{
    productId: { 
      type: String, 
      required: true 
    },
    viewedAt: { 
      type: Date, 
      default: Date.now 
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update timestamp on save
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Check if OTP is valid
userSchema.methods.isOTPValid = function () {
  return this.otpExpiry && new Date() < this.otpExpiry;
};

// ✅ NEW METHOD - Add Recently Viewed Product
userSchema.methods.addRecentlyViewed = function(productId) {
  // Remove if already exists (to move to front)
  this.recentlyViewed = this.recentlyViewed.filter(
    item => item.productId !== productId
  );
  
  // Add to front of array
  this.recentlyViewed.unshift({ 
    productId, 
    viewedAt: new Date() 
  });
  
  // Keep only last 10 products
  this.recentlyViewed = this.recentlyViewed.slice(0, 10);
};

export default mongoose.model('User', userSchema);
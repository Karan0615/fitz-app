const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  gender: String,
  age: Number,
  weight: Number,
  height: Number,
  goal: String,
  workoutFrequency: String,
  workoutIntensity: String,
  diet: String,
});

const LogEntrySchema = new mongoose.Schema({
  done: Boolean,
  parts: [String],
}, { _id: false });

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  profile: ProfileSchema,  // embedded profile
  logs: {
    type: Map,
    of: LogEntrySchema,
    default: {}
  }
});

module.exports = mongoose.model('User', UserSchema);

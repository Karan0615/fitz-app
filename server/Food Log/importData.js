// server/Food Log/importData.js

const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// --- IMPORT THE FOOD MODEL ---
const Food = require(path.join(__dirname, '..', 'models', 'Food'));

// --- MongoDB Connection String ---
mongoose.connect('mongodb://localhost:27017/foodlog_db') // Or your MongoDB Atlas connection string
  .then(() => console.log('MongoDB connected for data import.'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// --- Path to your JSON data file ---
// This assumes 'foodlist.json' is in the same directory as 'importData.js'
const JSON_DATA_FILE = path.join(__dirname, 'foodlist.json');

// --- Define generic household measures with approximate weights ---
// These will be applied to ALL food items, as your current foodlist.json doesn't specify them per food.
// For more accuracy, you'd need a more detailed source file.
const GENERIC_MEASURES = [
    { unit_name: 'bowl', approx_weight_g: 200 }, // Average for a bowl of cooked food (rice, dal, sabzi)
    { unit_name: 'katori', approx_weight_g: 150 }, // Average for a katori of cooked food
    { unit_name: 'piece', approx_weight_g: 30 },  // Average for one roti, small samosa, or banana
    { unit_name: 'glass', approx_weight_g: 250 }, // Average for a glass of liquid (milk, lassi)
    { unit_name: 'tablespoon', approx_weight_g: 15 }, // Standard tablespoon
    { unit_name: 'teaspoon', approx_weight_g: 5 },   // Standard teaspoon
    { unit_name: 'cup', approx_weight_g: 240 }    // Standard measuring cup
];

// --- Import Function ---
const importFoods = async () => {
  try {
    console.log('Attempting to clear existing food data...');
    await Food.deleteMany({});
    console.log('Existing food data cleared successfully.');

    console.log(`Reading raw data from ${JSON_DATA_FILE}...`);
    const rawdata = fs.readFileSync(JSON_DATA_FILE, 'utf8');
    const rawFoods = JSON.parse(rawdata);
    console.log(`Found ${rawFoods.length} raw food items in JSON file.`);

    // --- Transform raw food data to match the Mongoose schema ---
    const transformedFoods = rawFoods.map(item => {
        // Extract calories from string, handling "XX cal" format
        const calsMatch = String(item.Cals_per100grams).match(/(\d+)/);
        const calories = calsMatch ? parseInt(calsMatch[1], 10) : 0; // Default to 0 if parsing fails

        return {
            name: item.FoodItem,
            calories_per_100g: calories,
            category: 'Uncategorized', // Default category, you can extend your JSON later if needed
            description: '', // Default description
            is_indian_food: true, // Assuming all your data is Indian food
            measures: GENERIC_MEASURES // Apply the generic measures
        };
    });

    // 3. Insert transformed data into MongoDB
    console.log('Inserting transformed food data into MongoDB...');
    await Food.insertMany(transformedFoods);
    console.log(`Successfully imported ${transformedFoods.length} transformed food items into the database!`);
    
    mongoose.connection.close();
    console.log('MongoDB connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Error during data import:', error);
    if (error.code === 11000) {
      console.error('Possible duplicate key error (food name already exists).');
    }
    mongoose.connection.close();
    process.exit(1);
  }
};

// --- Run the import function ---
importFoods();
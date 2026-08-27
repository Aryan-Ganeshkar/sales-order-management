/**
 * Seed script: populates the database with realistic sample data so that
 * search, filters, sorting and pagination can all be properly tested.
 *
 * Usage:
 *   npm run seed            -> seeds a default dataset (fast, ~50 orders)
 *   npm run seed -- --large -> seeds a larger dataset (~2000 orders) to
 *                              better demonstrate pagination/index behavior
 */
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");

const User = require("../models/User");
const Customer = require("../models/Customer");
const Product = require("../models/Product");
const Order = require("../models/Order");

const CITIES = ["Nagpur", "Pune", "Mumbai", "Bengaluru", "Delhi", "Hyderabad", "Chennai", "Ahmedabad"];
const STATUSES = ["Pending", "Processing", "Completed", "Cancelled"];
const CATEGORIES = ["Electronics", "Furniture", "Stationery", "Apparel", "Groceries"];

const FIRST_NAMES = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Ishaan", "Rohan", "Kabir", "Ananya", "Diya", "Isha", "Meera", "Priya", "Neha", "Riya", "Kavya", "Tara"];
const LAST_NAMES = ["Sharma", "Verma", "Gupta", "Patel", "Reddy", "Kulkarni", "Iyer", "Nair", "Singh", "Chatterjee", "Deshmukh", "Joshi"];

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomDate = (daysBack) => {
  const d = new Date();
  d.setDate(d.getDate() - randomInt(0, daysBack));
  return d;
};

const isLarge = process.argv.includes("--large");
const NUM_USERS = 6;
const NUM_CUSTOMERS = isLarge ? 300 : 40;
const NUM_PRODUCTS = 30;
const NUM_ORDERS = isLarge ? 2000 : 60;

const seed = async () => {
  await connectDB();

  console.log("Clearing existing data...");
  await Promise.all([
    User.deleteMany(),
    Customer.deleteMany(),
    Product.deleteMany(),
    Order.deleteMany(),
  ]);

  console.log("Seeding users...");
  const userDocs = [
    { name: "Admin User", email: "admin@example.com", password: "password123", role: "admin" },
    { name: "Rahul Mehta", email: "rahul@example.com", password: "password123", role: "manager" },
  ];
  for (let i = 0; i < NUM_USERS - userDocs.length; i++) {
    const name = `${randomItem(FIRST_NAMES)} ${randomItem(LAST_NAMES)}`;
    userDocs.push({
      name,
      email: `agent${i + 1}@example.com`,
      password: "password123",
      role: "sales_agent",
    });
  }
  // Use .create in a loop (not insertMany) so the pre-save hash hook runs for each
  const users = [];
  for (const u of userDocs) {
    users.push(await User.create(u));
  }
  const agents = users.filter((u) => u.role === "sales_agent");

  console.log("Seeding customers...");
  const customerDocs = Array.from({ length: NUM_CUSTOMERS }, (_, i) => {
    const name = `${randomItem(FIRST_NAMES)} ${randomItem(LAST_NAMES)}`;
    return {
      name,
      email: `customer${i + 1}@example.com`,
      phone: `9${randomInt(100000000, 999999999)}`,
      city: randomItem(CITIES),
      assignedTo: randomItem(agents)._id,
    };
  });
  const customers = await Customer.insertMany(customerDocs);

  console.log("Seeding products...");
  const productDocs = Array.from({ length: NUM_PRODUCTS }, (_, i) => ({
    name: `${randomItem(CATEGORIES)} Item ${i + 1}`,
    category: randomItem(CATEGORIES),
    price: randomInt(199, 49999),
    stock: randomInt(0, 500),
  }));
  const products = await Product.insertMany(productDocs);

  console.log("Seeding orders...");
  const orderDocs = [];
  for (let i = 0; i < NUM_ORDERS; i++) {
    const numItems = randomInt(1, 4);
    const chosenProducts = Array.from({ length: numItems }, () => randomItem(products));
    const items = chosenProducts.map((p) => {
      const quantity = randomInt(1, 5);
      return {
        product: p._id,
        productName: p.name,
        quantity,
        price: p.price, // snapshot price at time of order
      };
    });
    const totalAmount = items.reduce((sum, it) => sum + it.price * it.quantity, 0);

    orderDocs.push({
      customer: randomItem(customers)._id,
      createdBy: randomItem(agents)._id,
      status: randomItem(STATUSES),
      items,
      totalAmount,
      createdAt: randomDate(120),
    });
  }
  // insertMany with timestamps: pass createdAt explicitly per doc (Mongoose respects it)
  await Order.insertMany(orderDocs, { timestamps: true });

  console.log("Seed complete!");
  console.log(`Users: ${users.length}, Customers: ${customers.length}, Products: ${products.length}, Orders: ${orderDocs.length}`);
  console.log("Login with: admin@example.com / password123");

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

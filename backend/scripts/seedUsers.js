
const { Sequelize, DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

// Database connection
const sequelize = new Sequelize('insight_advantage', 'sa', 'YourStrong@Passw0rd', {
  host: 'localhost',
  dialect: 'mssql',
  port: 1433,
  dialectOptions: {
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  },
  logging: false,
});

// User model definition
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  user_type: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  first_name: DataTypes.STRING,
  last_name: DataTypes.STRING,
  onboarding_completed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  onboarding_step: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

async function seedUsers() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 12);
    console.log(`Hashed password for "password123": ${hashedPassword.substring(0, 30)}...`);

    const usersToCreate = [];

    // Generate 10 consultant users
    for (let i = 1; i <= 10; i++) {
      usersToCreate.push({
        email: `demo${i}@example.com`,
        password: hashedPassword,
        user_type: 'consultant',
        first_name: `Demo`,
        last_name: `User ${i}`,
      });
    }

    // Generate 10 organization users
    for (let i = 1; i <= 10; i++) {
      usersToCreate.push({
        email: `org${i}@example.com`,
        password: hashedPassword,
        user_type: 'organization',
        first_name: `Org`,
        last_name: `User ${i}`,
      });
    }

    console.log(`\nPreparing to create ${usersToCreate.length} users...`);

    let createdCount = 0;
    for (const userData of usersToCreate) {
      const [user, created] = await User.findOrCreate({
        where: { email: userData.email },
        defaults: userData,
      });

      if (created) {
        console.log(`✅ User created: ${user.email}`);
        createdCount++;
      } else {
        console.log(`⚪️ User already exists, skipping: ${user.email}`);
      }
    }
    
    console.log(`\nScript finished. ${createdCount} new users were created.`);

  } catch (error) {
    console.error('Error seeding users:', error);
  } finally {
    await sequelize.close();
    console.log('Database connection closed.');
  }
}

seedUsers();


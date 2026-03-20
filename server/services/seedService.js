const { User, Project, Department } = require('../models');

// Initialize admin user and sample data
const seedDatabase = async () => {
  try {
    // Check if admin exists
    const adminExists = await User.findOne({ email: 'admin@nextconstruction.com' });
    
    if (!adminExists) {
      console.log('Creating admin user...');
      
      // Create admin user
      const admin = await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@nextconstruction.com',
        passwordHash: 'Admin@123',
        phone: '+91 9876543210',
        role: 'ADMIN',
        status: 'Active',
        employeeId: await User.generateEmployeeId(),
        permissions: ['DASHBOARD', 'PROJECT MANAGEMENT', 'USER MANAGEMENT', 'INVENTORY', 'REPORTS', 'SETTINGS', 'HR', 'FINANCE']
      });
      
      console.log('Admin user created:', admin.email);
      
      // Create sample project
      const project = await Project.create({
        name: 'Metro Rail Extension',
        description: 'Extension of metro rail line to northern suburbs',
        clientName: 'Metro Rail Corporation',
        location: 'Mumbai, Maharashtra',
        startDate: new Date('2024-01-15'),
        endDate: new Date('2025-06-30'),
        budget: 15000000,
        status: 'On Track',
        progress: 25,
        managerId: admin._id,
        createdBy: admin._id
      });
      
      console.log('Sample project created:', project.name);
      
      // Create sample department
      const department = await Department.create({
        projectId: project._id,
        name: 'Construction',
        description: 'Main construction team',
        code: 'CONST'
      });
      
      console.log('Sample department created:', department.name);
      
      // Update admin with project
      admin.projectId = project._id;
      admin.departmentId = department._id;
      await admin.save();
      
      console.log('Database seeded successfully!');
    } else {
      console.log('Admin user already exists, skipping seed.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

module.exports = { seedDatabase };

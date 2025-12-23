// utils/seedAdmin.js
const Admin = require('../models/Admin');

exports.createDefaultAdmin = async () => {
    try {
        const adminExists = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
        
        if (!adminExists) {
            const admin = new Admin({
                name: 'Admin',
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD
            });
            
            await admin.save();
            console.log('Default admin created successfully');
            console.log(`Email: ${process.env.ADMIN_EMAIL}`);
            console.log(`Password: ${process.env.ADMIN_PASSWORD}`);
        }
    } catch (error) {
        console.error('Error creating default admin:', error.message);
    }
};
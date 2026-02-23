const User = require('../models/User');
const Employee = require('../models/Employee');
const { GraphQLError } = require('graphql');

// helper method to throw consistent GraphQL errors
const throwError = (message, code = 'BAD_USER_INPUT') => {
    throw new GraphQLError(message, { extensions: { code } });
};

const resolvers = {
  
    // queries
    Query: {
        
        // login - acceepts username or email combined with pw
        login: async (_, { usernameOrEmail, password }) => {
            if (!usernameOrEmail || !password) {
                throwError('Username/email and password are required.');
            }

            // find by username or email
            const user = await User.findOne({
                $or: [{ username: usernameOrEmail }, { email: usernameOrEmail }],
            });

            if (!user) throwError('Invalid credentials. User not found.', 'UNAUTHENTICATED');

            const isMatch = await user.matchPassword(password);
            if (!isMatch) throwError('Invalid credentials. Wrong password.', 'UNAUTHENTICATED');

            return {
                message: 'Login successful!',
                user,
            };
        },

        // get all employees
        getAllEmployees: async () => {
            const employees = await Employee.find();
            return employees;
        },

        // search employee by id
        searchEmployeeById: async (_, { eid }) => {
            if (!eid) throwError('Employee ID is required.');

            const employee = await Employee.findById(eid);
            if (!employee) throwError(`No employee found with id: ${eid}`, 'NOT_FOUND');

            return employee;
        },

        // search employee by designation or dept
        searchEmployeeByDesignationOrDepartment: async (_, { designation, department }) => {
            if (!designation && !department) {
                throwError('At least one of designation or department must be provided.');
            }

            const query = { $or: [] };
            if (designation) query.$or.push({ designation: { $regex: designation, $options: 'i' } });
            if (department)  query.$or.push({ department:   { $regex: department,   $options: 'i' } });

            const employees = await Employee.find(query);
            return employees;
        },
    },

    // mutations
    Mutation: {
      
        // signup
        signup: async (_, { username, email, password }) => {
            
            // validate inputs
            if (!username || !email || !password) {
                throwError('Username, email, and password are all required.');
            }
            if (!/^\S+@\S+\.\S+$/.test(email)) {
                throwError('Please provide a valid email address.');
            }
            if (password.length < 6) {
                throwError('Password must be at least 6 characters long.');
            }

            // check for duplicates
            const existingUser = await User.findOne({ $or: [{ username }, { email }] });
            if (existingUser) {
                if (existingUser.username === username) throwError('Username already taken.');
                throwError('Email already registered.');
            }

            const user = new User({ username, email, password });
            await user.save();

            return {
                message: 'User registered successfully!',
                user,
            };
        },

        // add new omplyee
        addEmployee: async (_, args) => {
            const {
                first_name, last_name, email, gender,
                designation, salary, date_of_joining, department, employee_photo,
            } = args;

            // validate required fields
            if (!first_name || !last_name || !email || !designation || !salary || !date_of_joining || !department) {
                throwError('first_name, last_name, email, designation, salary, date_of_joining, and department are required.');
            }
            if (!/^\S+@\S+\.\S+$/.test(email)) {
                throwError('Please provide a valid email address.');
            }
            if (salary < 1000) {
                throwError('Salary must be at least 1000.');
            }
            if (gender && !['Male', 'Female', 'Other'].includes(gender)) {
                throwError('Gender must be Male, Female, or Other.');
            }

            // check for duplicate emails
            const existing = await Employee.findOne({ email });
            if (existing) throwError('An employee with this email already exists.');

            const employee = new Employee({
                first_name, last_name, email, gender,
                designation, salary,
                date_of_joining: new Date(date_of_joining),
                department, employee_photo: employee_photo || null,
            });

            await employee.save();
            return employee;
        },

        // update employee by id
        updateEmployee: async (_, { eid, ...updates }) => {
            if (!eid) throwError('Employee ID is required.');

            const employee = await Employee.findById(eid);
            if (!employee) throwError(`No employee found with id: ${eid}`, 'NOT_FOUND');

            // validate updated fields if given
            if (updates.email && !/^\S+@\S+\.\S+$/.test(updates.email)) {
                throwError('Please provide a valid email address.');
            }
            if (updates.salary !== undefined && updates.salary < 1000) {
                throwError('Salary must be at least 1000.');
            }
            if (updates.gender && !['Male', 'Female', 'Other'].includes(updates.gender)) {
                throwError('Gender must be Male, Female, or Other.');
            }
            if (updates.email && updates.email !== employee.email) {
                const duplicate = await Employee.findOne({ email: updates.email });
                if (duplicate) throwError('Another employee with this email already exists.');
            }

            // convert date string if given
            if (updates.date_of_joining) {
                updates.date_of_joining = new Date(updates.date_of_joining);
            }

            const updatedEmployee = await Employee.findByIdAndUpdate(
                eid,
                { $set: updates },
                { new: true, runValidators: true }
            );

            return updatedEmployee;
        },

        // delete employee by id
        deleteEmployee: async (_, { eid }) => {
            if (!eid) throwError('Employee ID is required.');

            const employee = await Employee.findById(eid);
            if (!employee) throwError(`No employee found with id: ${eid}`, 'NOT_FOUND');

            await Employee.findByIdAndDelete(eid);
            return `Employee with id ${eid} has been deleted successfully.`;
        },
    },
};

module.exports = resolvers;

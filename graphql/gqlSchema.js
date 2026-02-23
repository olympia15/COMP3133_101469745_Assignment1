const { gql } = require('graphql-tag');

const gqlSchema = gql`
  
  # types
  type User {
    _id: ID!
    username: String!
    email: String!
    created_at: String
    updated_at: String
  }

  type Employee {
    _id: ID!
    first_name: String!
    last_name: String!
    email: String!
    gender: String
    designation: String!
    salary: Float!
    date_of_joining: String!
    department: String!
    employee_photo: String
    created_at: String
    updated_at: String
  }

  type AuthPayload {
    message: String!
    user: User!
  }

  # queries
  type Query {
    
    # login - accepts username or email + password
    login(usernameOrEmail: String!, password: String!): AuthPayload!

    # get all employees
    getAllEmployees: [Employee!]!

    # search employee by id
    searchEmployeeById(eid: ID!): Employee!

    # search employees by designation or dept
    searchEmployeeByDesignationOrDepartment(
      designation: String
      department: String
    ): [Employee!]!
  }

  # mutations
  type Mutation {
    
    # signup new user
    signup(username: String!, email: String!, password: String!): AuthPayload!

    # add new employee (employee_photo is the Cloudinary URL, uploaded via REST)
    addEmployee(
      first_name: String!
      last_name: String!
      email: String!
      gender: String
      designation: String!
      salary: Float!
      date_of_joining: String!
      department: String!
      employee_photo: String
    ): Employee!

    # update employee by id
    updateEmployee(
      eid: ID!
      first_name: String
      last_name: String
      email: String
      gender: String
      designation: String
      salary: Float
      date_of_joining: String
      department: String
      employee_photo: String
    ): Employee!

    # delete employee by id
    deleteEmployee(eid: ID!): String!
  }
`;

module.exports = gqlSchema;

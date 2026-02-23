require('dotenv').config();
const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express5');
const cors = require('cors');

const connectDB = require('./config/db');
const typeDefs = require('./graphql/gqlSchema');
const resolvers = require('./graphql/resolvers');
const { upload } = require('./config/cloudinary');

const PORT = process.env.PORT || 4000;

async function startServer() {
    
    // connect to MongoDB
    await connectDB();

    const app = express();

    // apollo server
    const server = new ApolloServer({
        typeDefs,
        resolvers,
        formatError: (formattedError) => {
            return {
                message: formattedError.message,
                code: formattedError.extensions?.code || 'INTERNAL_SERVER_ERROR',
            };
        },
    });

    await server.start();

    // middleware
    app.use(cors());
    app.use(express.json());

    // graphql endpoint
    app.use('/graphql', expressMiddleware(server));

    // REST endpoint: upload employee photo to cloudinary
    app.post('/api/upload', upload.single('photo'), (req, res) => {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded.' });
        }
        res.json({ url: req.file.path });
    });

    // health check
    app.get('/', (req, res) => {
        res.send('Employee Management System API is running. Navigate to /graphql for the playground.');
    });

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
        console.log(`GraphQL playground: http://localhost:${PORT}/graphql`);
        console.log(`Upload endpoint:    http://localhost:${PORT}/api/upload`);
    });
}

startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
});

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const axios = require('axios');

const app = express();
const port = 5000;

// Connect to MongoDB
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/todos';
mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Could not connect to MongoDB:', err));

// Define Todo Schema
const todoSchema = new mongoose.Schema({
  text: String,
  completed: { type: Boolean, default: false }
});
const Todo = mongoose.model('Todo', todoSchema);

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Backend is running!');
});

app.get('/api/todos', async (req, res) => {
  try {
    const todos = await Todo.find();
    res.json(todos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/todos', async (req, res) => {
  try {
    const newTodo = new Todo({ text: req.body.text });
    await newTodo.save();
    res.status(201).json(newTodo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI Generation Endpoint
app.post('/api/generate', async (req, res) => {
  const { goal } = req.body;
  if (!goal) return res.status(400).json({ error: 'Goal is required' });

  try {
    // Call the Python AI Service. 'ai-service' is the docker-compose service name.
    const response = await axios.post('http://ai-service:5001/generate', { goal });
    const todos = response.data.todos;
    console.log('Generated Todos from AI Service:', todos);
    // Save generated todos to DB
    const savedTodos = [];
    for (const text of todos) {
      const todo = new Todo({ text });
      await todo.save();
      savedTodos.push(todo);
    }
    
    res.json(savedTodos);
  } catch (error) {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('AI Service Error Response:', error.response.data);
      console.error('AI Service Status:', error.response.status);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('AI Service Error (No Response):', error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('AI Service Error (Setup):', error.message);
    }
    res.status(500).json({ error: 'Failed to generate todos from AI service' });
  }
});

app.put('/api/todos/:id', async (req, res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      { completed: req.body.completed },
      { new: true }
    );
    res.json(todo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/todos/:id', async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    res.json({ message: 'Todo deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend listening at http://localhost:${port}`);
});

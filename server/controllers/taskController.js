import Task from '../models/taskModel.js';

// In-memory mock DB fallback
let mockTasks = [
  {
    _id: "mock-1",
    title: "Configure App Environment",
    description: "Set up dotenv configurations, server port, and database uri fallback values.",
    priority: "High",
    status: "Completed",
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    _id: "mock-2",
    title: "Create Mock Backend Routing",
    description: "Write express routes, controllers, and error handling middleware.",
    priority: "Medium",
    status: "In Progress",
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    _id: "mock-3",
    title: "Design Elegant Client Layout",
    description: "Build clean light-theme UI cards, buttons, dashboard components, and responsive view layouts.",
    priority: "Low",
    status: "Pending",
    dueDate: new Date(Date.now() + 86400000 * 10).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const priorityWeight = { 'High': 3, 'Medium': 2, 'Low': 1 };

// Helper to sort array
const sortMockTasks = (tasks, sortBy) => {
  switch (sortBy) {
    case 'newest':
      return [...tasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case 'oldest':
      return [...tasks].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    case 'dueDate':
      return [...tasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    case 'alphabetical':
      return [...tasks].sort((a, b) => a.title.localeCompare(b.title));
    case 'priority':
      return [...tasks].sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
    default:
      return tasks;
  }
};

// GET all tasks
export const getTasks = async (req, res, next) => {
  try {
    const { search, filter, sort } = req.query;

    if (global.isMockDatabase) {
      let filtered = [...mockTasks];

      // Apply Search
      if (search) {
        filtered = filtered.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
      }

      // Apply Filter
      if (filter && filter !== 'All') {
        if (['Pending', 'In Progress', 'Completed'].includes(filter)) {
          filtered = filtered.filter(t => t.status === filter);
        } else if (['Low', 'Medium', 'High'].includes(filter)) {
          filtered = filtered.filter(t => t.priority === filter);
        }
      }

      // Apply Sort
      filtered = sortMockTasks(filtered, sort);

      return res.status(200).json({ success: true, count: filtered.length, data: filtered });
    }

    // MongoDB Mode
    let query = {};

    // Search
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Filter
    if (filter && filter !== 'All') {
      if (['Pending', 'In Progress', 'Completed'].includes(filter)) {
        query.status = filter;
      } else if (['Low', 'Medium', 'High'].includes(filter)) {
        query.priority = filter;
      }
    }

    let apiQuery = Task.find(query);

    // Sort
    if (sort) {
      if (sort === 'newest') apiQuery = apiQuery.sort('-createdAt');
      else if (sort === 'oldest') apiQuery = apiQuery.sort('createdAt');
      else if (sort === 'dueDate') apiQuery = apiQuery.sort('dueDate');
      else if (sort === 'alphabetical') apiQuery = apiQuery.sort('title');
      else if (sort === 'priority') {
        // Mongoose doesn't support easy enum weight sorting without aggregation,
        // so we retrieve and sort in memory, or use custom weight sorting.
        // For standard mongoose we retrieve all matches and sort them in JS.
        let results = await apiQuery;
        results = results.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
        return res.status(200).json({ success: true, count: results.length, data: results });
      }
    } else {
      apiQuery = apiQuery.sort('-createdAt'); // Default to newest
    }

    const tasks = await apiQuery;
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
};

// GET single task
export const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (global.isMockDatabase) {
      const task = mockTasks.find(t => t._id === id);
      if (!task) {
        return res.status(404).json({ success: false, message: `Task not found with id ${id}` });
      }
      return res.status(200).json({ success: true, data: task });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: `Task not found with id ${id}` });
    }
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// CREATE task
export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    // Direct Validation Check
    if (!title || title.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Title is required and must be at least 5 characters.' });
    }
    if (!description || description.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Description is required and must be at least 5 characters.' });
    }
    if (!dueDate) {
      return res.status(400).json({ success: false, message: 'Due date is required.' });
    }

    if (global.isMockDatabase) {
      const newTask = {
        _id: 'mock-' + Math.random().toString(36).substr(2, 9),
        title: title.trim(),
        description: description.trim(),
        priority: priority || 'Medium',
        status: status || 'Pending',
        dueDate: new Date(dueDate).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockTasks.push(newTask);
      return res.status(201).json({ success: true, data: newTask });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      status,
      dueDate
    });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// UPDATE task
export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, priority, status, dueDate } = req.body;

    // Direct Validation Check if fields are provided
    if (title !== undefined && title.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Title must be at least 5 characters.' });
    }
    if (description !== undefined && description.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Description must be at least 5 characters.' });
    }

    if (global.isMockDatabase) {
      const index = mockTasks.findIndex(t => t._id === id);
      if (index === -1) {
        return res.status(404).json({ success: false, message: `Task not found with id ${id}` });
      }

      const updated = {
        ...mockTasks[index],
        title: title !== undefined ? title.trim() : mockTasks[index].title,
        description: description !== undefined ? description.trim() : mockTasks[index].description,
        priority: priority || mockTasks[index].priority,
        status: status || mockTasks[index].status,
        dueDate: dueDate ? new Date(dueDate).toISOString() : mockTasks[index].dueDate,
        updatedAt: new Date().toISOString()
      };

      mockTasks[index] = updated;
      return res.status(200).json({ success: true, data: updated });
    }

    const task = await Task.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!task) {
      return res.status(404).json({ success: false, message: `Task not found with id ${id}` });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// DELETE task
export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (global.isMockDatabase) {
      const index = mockTasks.findIndex(t => t._id === id);
      if (index === -1) {
        return res.status(404).json({ success: false, message: `Task not found with id ${id}` });
      }
      const deleted = mockTasks.splice(index, 1);
      return res.status(200).json({ success: true, message: 'Task deleted successfully', data: deleted[0] });
    }

    const task = await Task.findByIdAndDelete(id);
    if (!task) {
      return res.status(404).json({ success: false, message: `Task not found with id ${id}` });
    }

    res.status(200).json({ success: true, message: 'Task deleted successfully', data: task });
  } catch (error) {
    next(error);
  }
};

import React, { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { 
  MdAssignment, 
  MdPendingActions, 
  MdTaskAlt, 
  MdPriorityHigh,
  MdSearch,
  MdAdd,
  MdRefresh,
  MdLightMode,
  MdDarkMode,
  MdHourglassEmpty
} from 'react-icons/md';

import { getTasks, createTask, updateTask, deleteTask } from './services/api';
import { useDebounce } from './hooks/useDebounce';

import Card from './components/Card';
import Input from './components/Input';
import Button from './components/Button';
import TaskCard from './components/TaskCard';
import Modal from './components/Modal';
import Spinner from './components/Spinner';
import Skeleton from './components/Skeleton';

export default function App() {
  // Theme state
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  // Task lists
  const [tasks, setTasks] = useState([]);
  const [statsTasks, setStatsTasks] = useState([]); // for calculating global stats
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Search/Filter/Sort states
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState('newest');

  // Debounced search term
  const debouncedSearch = useDebounce(search, 300);

  // Form states (Add Task)
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPriority, setFormPriority] = useState('Medium');
  const [formStatus, setFormStatus] = useState('Pending');
  const [formDueDate, setFormDueDate] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Edit Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState('Medium');
  const [editStatus, setEditStatus] = useState('Pending');
  const [editDueDate, setEditDueDate] = useState('');
  const [editErrors, setEditErrors] = useState({});

  // Delete Confirmation Modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDeleteId, setTaskToDeleteId] = useState(null);

  // Set Theme attribute on document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Fetch tasks data
  const fetchTasksData = async () => {
    try {
      setLoading(true);
      // Fetch statistics tasks (unfiltered)
      const allRes = await getTasks();
      if (allRes.success) {
        setStatsTasks(allRes.data);
      }

      // Fetch filtered tasks for display
      const filteredRes = await getTasks({
        search: debouncedSearch,
        filter,
        sort
      });
      if (filteredRes.success) {
        setTasks(filteredRes.data);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Server connection error.');
    } finally {
      setLoading(false);
    }
  };

  // Re-run fetch on search/filter/sort parameters update
  useEffect(() => {
    fetchTasksData();
  }, [debouncedSearch, filter, sort]);

  // Compute Stats
  const totalCount = statsTasks.length;
  const pendingCount = statsTasks.filter(t => t.status === 'Pending').length;
  const inProgressCount = statsTasks.filter(t => t.status === 'In Progress').length;
  const completedCount = statsTasks.filter(t => t.status === 'Completed').length;
  const highPriorityCount = statsTasks.filter(t => t.priority === 'High').length;

  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Toggle Theme
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Form Validation helper
  const validateForm = (title, description, dueDate) => {
    const errors = {};
    if (!title || title.trim().length < 5) {
      errors.title = 'Title is required and must be at least 5 characters.';
    }
    if (!description || description.trim().length < 5) {
      errors.description = 'Description is required and must be at least 5 characters.';
    }
    if (!dueDate) {
      errors.dueDate = 'Due date is required.';
    }
    return errors;
  };

  // Handle Add Task Submission
  const handleAddTask = async (e) => {
    e.preventDefault();
    const errors = validateForm(formTitle, formDesc, formDueDate);
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      toast.error('Validation failed. Please correct form fields.');
      return;
    }

    try {
      setSubmitLoading(true);
      const res = await createTask({
        title: formTitle,
        description: formDesc,
        priority: formPriority,
        status: formStatus,
        dueDate: formDueDate
      });

      if (res.success) {
        toast.success('Task Added Successfully');
        // Reset form
        handleResetForm();
        // Fetch new data
        fetchTasksData();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Server error adding task.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleResetForm = () => {
    setFormTitle('');
    setFormDesc('');
    setFormPriority('Medium');
    setFormStatus('Pending');
    setFormDueDate('');
    setFormErrors({});
  };

  // Handle Edit Action Click
  const handleEditClick = (task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDesc(task.description);
    setEditPriority(task.priority);
    setEditStatus(task.status);
    // Format date for html input yyyy-MM-dd
    const date = new Date(task.dueDate);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    setEditDueDate(`${yyyy}-${mm}-${dd}`);
    setEditErrors({});
    setIsEditModalOpen(true);
  };

  // Handle Update Task Submission
  const handleUpdateTask = async (e) => {
    e.preventDefault();
    const errors = validateForm(editTitle, editDesc, editDueDate);

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      toast.error('Validation failed. Please correct fields.');
      return;
    }

    try {
      setSubmitLoading(true);
      const res = await updateTask(editingTask._id, {
        title: editTitle,
        description: editDesc,
        priority: editPriority,
        status: editStatus,
        dueDate: editDueDate
      });

      if (res.success) {
        toast.success('Task Updated Successfully');
        setIsEditModalOpen(false);
        fetchTasksData();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Server error updating task.');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Handle Delete Action Click
  const handleDeleteClick = (id) => {
    setTaskToDeleteId(id);
    setIsDeleteModalOpen(true);
  };

  // Confirm Delete Task
  const handleConfirmDelete = async () => {
    try {
      setSubmitLoading(true);
      const res = await deleteTask(taskToDeleteId);
      if (res.success) {
        toast.success('Task Deleted Successfully');
        setIsDeleteModalOpen(false);
        fetchTasksData();
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Server error deleting task.');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar">
        <a href="/" className="nav-brand">
          <MdAssignment /> Task Tracker
        </a>
        <div className="nav-links">
          <a href="/" className="nav-link active">Home</a>
        </div>
        <div className="nav-right">
          <span className="current-date">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
          <button 
            className="theme-toggle-btn" 
            onClick={toggleTheme} 
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <MdDarkMode /> : <MdLightMode />}
          </button>
        </div>
      </nav>

      {/* Main Dashboard Dashboard */}
      <main className="main-content">
        
        {/* Statistics Cards Grid */}
        <section className="stats-grid" aria-label="Task statistics">
          <div className="stat-card">
            <div className="stat-icon total"><MdAssignment /></div>
            <div className="stat-info">
              <span className="stat-count">{totalCount}</span>
              <span className="stat-title">Total Tasks</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pending"><MdPendingActions /></div>
            <div className="stat-info">
              <span className="stat-count">{pendingCount}</span>
              <span className="stat-title">Pending Tasks</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon completed"><MdTaskAlt /></div>
            <div className="stat-info">
              <span className="stat-count">{completedCount}</span>
              <span className="stat-title">Completed Tasks</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon high"><MdPriorityHigh /></div>
            <div className="stat-info">
              <span className="stat-count">{highPriorityCount}</span>
              <span className="stat-title">High Priority Tasks</span>
            </div>
          </div>
        </section>

        {/* Task Completion Progress Bar */}
        <section className="progress-container" aria-label="Task completion progress">
          <div className="progress-header">
            <h3 className="progress-title">Task Completion Progress</h3>
            <span className="progress-percentage">{completionRate}%</span>
          </div>
          <div className="progress-bar-bg">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
        </section>

        {/* Search, Filter, Sort Controls */}
        <section className="controls-bar" aria-label="Task filters and search">
          <div className="search-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search tasks by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="select-wrapper">
            <select 
              className="select-control"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter tasks"
            >
              <option value="All">All Statuses & Priorities</option>
              <option value="Pending">Status: Pending</option>
              <option value="In Progress">Status: In Progress</option>
              <option value="Completed">Status: Completed</option>
              <option value="High">Priority: High</option>
              <option value="Medium">Priority: Medium</option>
              <option value="Low">Priority: Low</option>
            </select>
          </div>

          <div className="select-wrapper">
            <select 
              className="select-control"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort tasks"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="priority">Priority: High to Low</option>
              <option value="dueDate">Due Date: Soonest</option>
              <option value="alphabetical">Alphabetical: A-Z</option>
            </select>
          </div>

          <Button onClick={fetchTasksData} variant="secondary" style={{ flex: 'none' }} title="Refresh tasks list">
            <MdRefresh /> Refresh
          </Button>
        </section>

        {/* Dashboard Panels Layout */}
        <div className="dashboard-grid" style={{ marginTop: '2rem' }}>
          
          {/* Left Column Form */}
          <section className="form-panel">
            <Card title="Create New Task">
              <form onSubmit={handleAddTask} noValidate>
                <Input
                  label="Task Title"
                  name="title"
                  value={formTitle}
                  onChange={(e) => {
                    setFormTitle(e.target.value);
                    if (formErrors.title) setFormErrors(prev => ({ ...prev, title: null }));
                  }}
                  error={formErrors.title}
                  placeholder="E.g., Complete backend tests"
                  required
                />
                
                <Input
                  label="Description"
                  name="description"
                  type="textarea"
                  value={formDesc}
                  onChange={(e) => {
                    setFormDesc(e.target.value);
                    if (formErrors.description) setFormErrors(prev => ({ ...prev, description: null }));
                  }}
                  error={formErrors.description}
                  placeholder="Provide detailed description of the task..."
                  required
                />

                <Input
                  label="Priority"
                  name="priority"
                  type="select"
                  value={formPriority}
                  onChange={(e) => setFormPriority(e.target.value)}
                  options={[
                    { value: 'Low', label: 'Low (Green)' },
                    { value: 'Medium', label: 'Medium (Orange)' },
                    { value: 'High', label: 'High (Red)' }
                  ]}
                />

                <Input
                  label="Status"
                  name="status"
                  type="select"
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value)}
                  options={[
                    { value: 'Pending', label: 'Pending' },
                    { value: 'In Progress', label: 'In Progress' },
                    { value: 'Completed', label: 'Completed' }
                  ]}
                />

                <Input
                  label="Due Date"
                  name="dueDate"
                  type="date"
                  value={formDueDate}
                  onChange={(e) => {
                    setFormDueDate(e.target.value);
                    if (formErrors.dueDate) setFormErrors(prev => ({ ...prev, dueDate: null }));
                  }}
                  error={formErrors.dueDate}
                  required
                />

                <div className="form-actions">
                  <Button type="submit" variant="primary" loading={submitLoading}>
                    <MdAdd /> Add Task
                  </Button>
                  <Button onClick={handleResetForm} variant="secondary">
                    Reset
                  </Button>
                </div>
              </form>
            </Card>
          </section>

          {/* Right Column List */}
          <section className="list-panel">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Tasks List ({tasks.length})</span>
            </h3>

            {loading ? (
              <div className="task-list">
                <Skeleton count={3} />
              </div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <MdHourglassEmpty className="empty-icon" />
                <h4 className="empty-title">No Tasks Found</h4>
                <p className="empty-desc">Create your first task using the panel on the left.</p>
              </div>
            ) : (
              <div className="task-list">
                {tasks.map(task => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteClick}
                  />
                ))}
              </div>
            )}
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} Task Tracker Web Application. Designed for clean, elegant productivity.</p>
      </footer>

      {/* Edit Task Modal */}
      <Modal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        title="Update Task"
      >
        <form onSubmit={handleUpdateTask} noValidate>
          <Input
            label="Task Title"
            name="editTitle"
            value={editTitle}
            onChange={(e) => {
              setEditTitle(e.target.value);
              if (editErrors.title) setEditErrors(prev => ({ ...prev, title: null }));
            }}
            error={editErrors.title}
            required
          />

          <Input
            label="Description"
            name="editDescription"
            type="textarea"
            value={editDesc}
            onChange={(e) => {
              setEditDesc(e.target.value);
              if (editErrors.description) setEditErrors(prev => ({ ...prev, description: null }));
            }}
            error={editErrors.description}
            required
          />

          <Input
            label="Priority"
            name="editPriority"
            type="select"
            value={editPriority}
            onChange={(e) => setEditPriority(e.target.value)}
            options={[
              { value: 'Low', label: 'Low (Green)' },
              { value: 'Medium', label: 'Medium (Orange)' },
              { value: 'High', label: 'High (Red)' }
            ]}
          />

          <Input
            label="Status"
            name="editStatus"
            type="select"
            value={editStatus}
            onChange={(e) => setEditStatus(e.target.value)}
            options={[
              { value: 'Pending', label: 'Pending' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'Completed', label: 'Completed' }
            ]}
          />

          <Input
            label="Due Date"
            name="editDueDate"
            type="date"
            value={editDueDate}
            onChange={(e) => {
              setEditDueDate(e.target.value);
              if (editErrors.dueDate) setEditErrors(prev => ({ ...prev, dueDate: null }));
            }}
            error={editErrors.dueDate}
            required
          />

          <div className="modal-footer" style={{ border: 'none', padding: 0 }}>
            <Button onClick={() => setIsEditModalOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitLoading}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
      >
        <p style={{ margin: '1rem 0 1.5rem 0', color: 'var(--text-main)' }}>
          Are you sure you want to delete this task? This action cannot be undone.
        </p>
        <div className="modal-footer" style={{ border: 'none', padding: 0 }}>
          <Button onClick={() => setIsDeleteModalOpen(false)} variant="secondary">
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} variant="danger" loading={submitLoading}>
            Delete Task
          </Button>
        </div>
      </Modal>

      {/* Toast Notification Provider */}
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme}
      />
    </div>
  );
}

import React, { useState, useEffect } from 'react';

const BootstrapInjector = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css";
    link.rel = "stylesheet";
    link.integrity = "sha384-9ndCyUaIbzAi2FUVXJi0CjmCapSmO7SnpJef0486qhLnuZ2cdeRhO02iuK6FUUVM";
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, []);
  return null;
};

// --- REAL API SERVICE ---
const API_URL = "http://localhost:8100/api/students";

const api = {
  getStudents: async () => {
    try {
      const response = await fetch(API_URL, {
        headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to fetch');
      return await response.json();
    } catch (error) {
      throw error;
    }
  },
  
  createStudent: async (data) => {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json' 
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const errorData = await response.json();
      // Throw object with status and errors to match component logic
      throw { status: response.status, errors: errorData.errors || {} };
    }
    
    return await response.json();
  },

  updateStudent: async (id, data) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT', // or PATCH depending on your route definition
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw { status: response.status, errors: errorData.errors || {} };
    }

    return await response.json();
  },

  deleteStudent: async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: { 'Accept': 'application/json' }
    });

    if (!response.ok) {
      throw { status: response.status };
    }
    
    return true;
  }
};

export default function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [formData, setFormData] = useState({ id: null, studentNo: '', firstname: '', lastname: '', email: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const data = await api.getStudents();
      // Laravel returns the array directly or wrapped. 
      // Adjust if your API returns { data: [...] }
      setStudents(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error(err);
      showAlert('Failed to load students. Is the backend running on port 8100?', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    
    try {
      if (formData.id) {
        await api.updateStudent(formData.id, formData);
        showAlert('Student updated successfully!', 'success');
      } else {
        await api.createStudent(formData);
        showAlert('Student created successfully!', 'success');
      }
      
      await loadStudents();
      setView('list');
      setFormData({ id: null, studentNo: '', firstname: '', lastname: '', email: '' });
      
    } catch (err) {
      if (err.status === 422) {
        setErrors(err.errors);
        if (err.errors.general) showAlert(err.errors.general, 'danger');
      } else {
        console.error(err);
        showAlert('Something went wrong. Check console.', 'danger');
      }
    }
  };

  const handleEdit = (student) => {
    setFormData(student);
    setErrors({});
    setView('form');
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        await api.deleteStudent(id);
        showAlert('Student record deleted.', 'warning');
        loadStudents();
      } catch (err) {
        showAlert('Failed to delete.', 'danger');
      }
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 4000);
  };

  const openCreateForm = () => {
    setFormData({ id: null, studentNo: '', firstname: '', lastname: '', email: '' });
    setErrors({});
    setView('form');
  };

  return (
    <div className="container-fluid bg-light min-vh-100 p-0">
      <BootstrapInjector />
      
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary mb-4 shadow-sm">
        <div className="container">
          <a className="navbar-brand fw-bold" href="#">
            Student Management System
          </a>
          <span className="navbar-text text-white-50">
            CCS112 Final Project
          </span>
        </div>
      </nav>

      <div className="container">
        
        {alert.show && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
            {alert.message}
            <button type="button" className="btn-close" onClick={() => setAlert({ ...alert, show: false })}></button>
          </div>
        )}

        <div className="card shadow-sm border-0">
          <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h5 className="mb-0 text-primary fw-bold">
              {view === 'list' ? 'Student Records' : (formData.id ? 'Edit Student' : 'Add New Student')}
            </h5>
            {view === 'list' && (
              <button className="btn btn-success btn-sm" onClick={openCreateForm}>
                + Add Student
              </button>
            )}
            {view === 'form' && (
               <button className="btn btn-secondary btn-sm" onClick={() => setView('list')}>
                 Back to List
               </button>
            )}
          </div>
          
          <div className="card-body">
            
            {view === 'list' && (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th scope="col">ID</th>
                      <th scope="col">Student No</th>
                      <th scope="col">Full Name</th>
                      <th scope="col">Email</th>
                      <th scope="col" className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="5" className="text-center py-4">Loading data from backend...</td>
                      </tr>
                    ) : students.length > 0 ? (
                      students.map((student) => (
                        <tr key={student.id}>
                          <td>{student.id}</td>
                          <td><span className="badge bg-secondary text-light">{student.studentNo}</span></td>
                          <td>{student.lastname}, {student.firstname}</td>
                          <td>{student.email}</td>
                          <td className="text-end">
                            <button 
                              className="btn btn-primary btn-sm me-2"
                              onClick={() => handleEdit(student)}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(student.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="text-center py-4 text-muted">
                          No student records found. Click "Add Student" to create one.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {view === 'form' && (
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  
                  <div className="col-md-12">
                    <label className="form-label fw-bold">Student No</label>
                    <input 
                      type="text" 
                      className={`form-control ${errors.studentNo ? 'is-invalid' : ''}`}
                      name="studentNo"
                      value={formData.studentNo}
                      onChange={handleInputChange}
                      placeholder="e.g. 2023-0001"
                    />
                    {errors.studentNo && <div className="invalid-feedback">{errors.studentNo}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-bold">First Name</label>
                    <input 
                      type="text" 
                      className={`form-control ${errors.firstname ? 'is-invalid' : ''}`}
                      name="firstname"
                      value={formData.firstname}
                      onChange={handleInputChange}
                      placeholder="Enter first name"
                    />
                     {errors.firstname && <div className="invalid-feedback">{errors.firstname}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-bold">Last Name</label>
                    <input 
                      type="text" 
                      className={`form-control ${errors.lastname ? 'is-invalid' : ''}`}
                      name="lastname"
                      value={formData.lastname}
                      onChange={handleInputChange}
                      placeholder="Enter last name"
                    />
                     {errors.lastname && <div className="invalid-feedback">{errors.lastname}</div>}
                  </div>

                  <div className="col-md-12">
                    <label className="form-label fw-bold">Email Address</label>
                    <input 
                      type="email" 
                      className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="student@university.edu"
                    />
                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                  </div>

                  <div className="col-12 mt-4 d-flex justify-content-end gap-2">
                    <button type="button" className="btn btn-light text-secondary" onClick={() => setView('list')}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary px-4">
                      {formData.id ? 'Update Record' : 'Save Record'}
                    </button>
                  </div>
                </div>
              </form>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
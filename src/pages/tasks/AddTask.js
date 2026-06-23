import React, { useState, useEffect } from 'react';
import Header from '../../components/header/Header';
import { Formik, Form, Field, ErrorMessage, useFormikContext } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { IoChevronBack } from 'react-icons/io5';
import Swal from 'sweetalert2';


function AutoCalculatePlannedHours() {
    const { values, setFieldValue } = useFormikContext();

    useEffect(() => {
        if (values.start_time && values.due_time) {
            const start = new Date(values.start_time);
            const due = new Date(values.due_time);

            if (due > start) {
                const diffInMs = due - start;
                const diffInHours = diffInMs / (1000 * 60 * 60);
                setFieldValue("planned_hours", diffInHours.toFixed(2)); // 2 decimal places
            } else {
                setFieldValue("planned_hours", 0);
            }
        }
    }, [values.start_time, values.due_time, setFieldValue]);

    return null;
}


function AddTask() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/auth/login');
                    return;
                }
                const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/employees/get-all`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setUsers(response.data);
            } catch (err) {
                console.error('Error fetching users:', err);
            }
        };
        fetchUsers();
    }, [navigate]);

    const initialValues = {
        task_name: '',
        assigned_to: '',
        start_time: '',
        due_time: '',
        task_description: '',
        planned_hours: '',
        final_work_status: '',
        delayed_hours: '',
        task_status: '' || 'NOT DONE',
        task_attachments: [],
        final_remarks: '',
    };

    const validationSchema = Yup.object({
        task_name: Yup.string().required('Task Name is required'),
        assigned_to: Yup.string().required('Assigned To is required'),
        due_time: Yup.string().required('Due Time is required'),
        task_description: Yup.string().nullable(),
        planned_hours: Yup.number().typeError('Planned Hours must be a number').nullable(),
    });

    const handleSubmit = async (values, { setSubmitting, resetForm, setStatus }) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setStatus('Please log in to create a task');
                navigate('/auth/login');
                return;
            }

            const response = await axios.post(
                `${process.env.REACT_APP_API_URL}/api/tasks/`,
                values,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log('Success:', response.data);
            alert('Task created successfully!');
            resetForm();
            navigate('/task/all-tasks');
        } catch (error) {
            console.error('Error:', error);
            if (error.response) {
                if (error.response.status === 401) {
                    setStatus('Session expired. Please log in again.');
                    localStorage.removeItem('token');
                    navigate('/login');
                } else if (error.response.status === 400) {
                    setStatus(error.response.data.message || 'Invalid input. Please check your data.');
                } else {
                    setStatus('Something went wrong! Please try again.');
                }
            } else {
                setStatus('Network error. Please check your connection.');
            }
        } finally {
            setSubmitting(false);
        }
    };


    return (
        <>
            <Header />
            <div className="add-asset-sec mt-5 mb-5">
                <div className="container">
                    <div className="row">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div className="add-asset-btn mb-3">
                                <button
                                    type="button"
                                    className="add-btn"
                                    onClick={() => navigate('/task/all-tasks')}
                                    style={{ backgroundColor: '#333', color: '#fff', padding: '8px 16px' }}
                                >
                                    <IoChevronBack className="me-1" />
                                    Back
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="row add-form-inside-box">
                        <div className="form-inside-form">
                            <Formik
                                initialValues={initialValues}
                                validationSchema={validationSchema}
                                onSubmit={handleSubmit}
                            >
                                {({ isSubmitting, status }) => (
                                    <Form>
                                        {status && <div className="text-danger mb-3">{status}</div>}
                                        <div className="row add-task-form">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Task Name</label>
                                                <Field name="task_name" type="text" className="form-control" />
                                                <ErrorMessage name="task_name" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Assigned To</label>
                                                <Field name="assigned_to" as="select" className="form-select">
                                                    <option value="">Select User</option>
                                                    {users.map(user => (
                                                        <option key={user.id} value={user.username}>{user.username}</option>
                                                    ))}
                                                </Field>
                                                <ErrorMessage name="assigned_to" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-4 mb-3">
                                                <label className="form-label">Start Date & Time</label>
                                                <Field name="start_time" type="datetime-local" className="form-control" />
                                                <ErrorMessage name="start_time" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-4 mb-3">
                                                <label className="form-label">End Date & Time</label>
                                                <Field name="due_time" type="datetime-local" className="form-control" />
                                                <ErrorMessage name="due_time" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-4 mb-3">
                                                <label className="form-label">Planned Hours</label>
                                                <Field
                                                    name="planned_hours"
                                                    type="number"
                                                    className="form-control"
                                                    readOnly
                                                />
                                                <ErrorMessage name="planned_hours" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-12 mb-3">
                                                <label className="form-label">Task Description</label>
                                                <Field name="task_description" as="textarea" className="form-control" rows={4} />
                                                <ErrorMessage name="task_description" component="div" className="text-danger" />
                                            </div>

                                            <div className="form-group text-center mt-4">
                                                <button
                                                    type="submit"
                                                    disabled={isSubmitting}
                                                    className="btn btn-danger submit_button"
                                                    style={{
                                                        width: '30%',
                                                        boxShadow: 'rgba(0, 0, 0, 0.24) 0px 3px 8px',
                                                        backgroundColor: '#da291c',
                                                        color: 'white',
                                                    }}
                                                >
                                                    {isSubmitting ? 'Submitting...' : 'Submit'}
                                                </button>
                                            </div>
                                        </div>
                                        {/* Auto calculation component */}
                                        <AutoCalculatePlannedHours />
                                    </Form>
                                )}
                            </Formik>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default AddTask;

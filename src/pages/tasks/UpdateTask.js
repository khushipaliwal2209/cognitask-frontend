import React, { useState, useEffect, useCallback } from 'react';
import Header from '../../components/header/Header';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { IoChevronBack } from 'react-icons/io5';

function UpdateTask() {
    const { task_id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const fetchTask = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/auth/login');
                    return;
                }

                const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/tasks/${task_id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setTask(response.data);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching task:', err);
                setError('Failed to load task. Please try again.');
                setLoading(false);
                if (err.response && err.response.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/auth/login');
                } else if (err.response && err.response.status === 403) {
                    setError("Access denied. You don't have permission to view this task.");
                } else if (err.response && err.response.status === 404) {
                    setError('Task not found.');
                }
            }
        };

        fetchTask();
    }, [task_id, navigate]);

    // Update currentTime every second for delayed_hours calculation
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Calculate delayed_hours
    const calculateDelay = (dueTimeString) => {
        if (!dueTimeString) return { display: "N/A", isOverdue: false };

        // Parse due time
        let dueTime;
        try {
            if (dueTimeString.includes('T')) {
                dueTime = new Date(dueTimeString);
            } else {
                // Assuming dueTimeString is in format "YYYY-MM-DD HH:mm:ss"
                dueTime = new Date(dueTimeString.replace(' ', 'T') + 'Z');
            }
        } catch (error) {
            return { display: "Invalid Date", isOverdue: false };
        }

        if (isNaN(dueTime.getTime())) {
            return { display: "Invalid Date", isOverdue: false };
        }

        // Calculate time difference (positive if overdue, negative if remaining)
        const timeDiffMs = dueTime - currentTime;
        const isOverdue = timeDiffMs < 0;

        // Convert to absolute values for display
        const absTimeDiffMs = Math.abs(timeDiffMs);
        const hours = Math.floor(absTimeDiffMs / (1000 * 60 * 60));
        const minutes = Math.floor((absTimeDiffMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((absTimeDiffMs % (1000 * 60)) / 1000);

        // Format display with leading zeros
        let display = "";
        if (hours > 0) display += `${hours}h `;
        display += `${minutes.toString().padStart(2, '0')}m `;
        display += `${seconds.toString().padStart(2, '0')}s`;

        // Add context to display
        // display = isOverdue ? `${display} overdue` : `${display} remaining`;
        display = isOverdue ? `${display}` : `${display}`;

        return { display: display.trim(), isOverdue };
    };

    const initialValues = {
        task_name: task?.task_name || '',
        assigned_to: task?.assigned_to || '',
        due_time: task?.due_time || '',
        task_description: task?.task_description || '',
        planned_hours: task?.planned_hours || '',
        final_work_status: task?.final_work_status || 'NOT DONE',
        task_status: task?.task_status || 'NOT DONE',
        final_remarks: task?.final_remarks || '',
        task_attachments: null // Initialize as null for file input
    };

    const validationSchema = Yup.object({
        task_name: Yup.string().required('Task name is required'),
        assigned_to: Yup.string().required('Assigned to is required'),
        due_time: Yup.date().required('Due time is required').typeError('Invalid date format'),
        task_description: Yup.string(),
        planned_hours: Yup.number().min(0, 'Planned hours must be non-negative').typeError('Planned hours must be a number'),
        final_work_status: Yup.string().required('Final work status is required'),
        task_status: Yup.string().required('Task status is required'),
        final_remarks: Yup.string(),
        task_attachments: Yup.mixed().nullable().test('fileSize', 'File size must be less than 5MB', (value) => {
            if (!value || value.length === 0) return true; // Allow no files
            const maxSize = 5 * 1024 * 1024; // 5MB
            for (let i = 0; i < value.length; i++) {
                if (value[i].size > maxSize) {
                    return false;
                }
            }
            return true;
        })
    });

    const handleSubmit = async (values, { setSubmitting }) => {
        try {
            const token = localStorage.getItem('token');
            // Calculate delayed_hours before submission

            const formData = new FormData();
            const delayInfo = calculateDelay(values.due_time);
            const submitValues = {
                ...values,
                delayed_hours: delayInfo.display, // Store as string, e.g., "2h 30m 15s overdue"
            };


            if (values.task_attachments) {
                Array.from(values.task_attachments).forEach(file => {
                    formData.append('task_attachments', file);
                });
            }

            await axios.patch(`${process.env.REACT_APP_API_URL}/api/tasks/${task_id}`, submitValues, {
                headers: { Authorization: `Bearer ${token}` },
            });
            alert('Task updated successfully!');
            navigate('/task/all-tasks');
        } catch (err) {
            console.error('Error updating task:', err);
            setError('Failed to update task. Please try again.');
            if (err.response && err.response.status === 401) {
                localStorage.removeItem('token');
                navigate('/auth/login');
            } else if (err.response && err.response.status === 403) {
                setError("Access denied. You don't have permission to edit this task.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div className="text-danger">{error}</div>;
    if (!task) return <div>No task data available.</div>;

    return (
        <>
            <Header />
            <div className="add-asset-sec mt-5 mb-5">
                <div className="container">
                    {/* <div className="row">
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
                    </div> */}
                    <div className="row add-form-inside-box">
                        <div className="form-inside-form">
                            <Formik
                                initialValues={initialValues}
                                validationSchema={validationSchema}
                                onSubmit={handleSubmit}
                                enableReinitialize // Allow form to update when task data loads
                            >
                                {({ isSubmitting, values }) => (
                                    <Form>
                                        <div className="row add-task-form">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Task Name</label>
                                                <Field name="task_name" type="text" className="form-control" />
                                                <ErrorMessage name="task_name" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Assigned To</label>
                                                <Field name="assigned_to" type="text" className="form-control" />
                                                <ErrorMessage name="assigned_to" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Due Date & Time</label>
                                                <Field name="due_time" type="datetime-local" className="form-control" />
                                                <ErrorMessage name="due_time" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Planned Hours</label>
                                                <Field
                                                    name="planned_hours"
                                                    type="number"
                                                    className="form-control"
                                                    step="0.1" // Allow decimal values
                                                />
                                                <ErrorMessage name="planned_hours" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-12 mb-3">
                                                <label className="form-label">Task Description</label>
                                                <Field name="task_description" as="textarea" className="form-control" rows={4} />
                                                <ErrorMessage name="task_description" component="div" className="text-danger" />
                                            </div>
                                            <hr />
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Delayed Hours</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={calculateDelay(values.due_time).display}
                                                    readOnly
                                                    style={{
                                                        color: calculateDelay(values.due_time).isOverdue ? 'red' : 'green',
                                                        fontWeight: calculateDelay(values.due_time).isOverdue ? 'bold' : 'normal',
                                                    }}
                                                />
                                            </div>
                                            {/* <div className="col-md-6 mb-3">
                                                <label className="form-label">Final Work Status</label>
                                                <Field name="final_work_status" as="select" className="form-select">
                                                    <option value="NOT DONE">NOT DONE</option>
                                                    <option value="DONE WITH IN TIME">DONE WITH IN TIME</option>
                                                    <option value="DONE WITH DELAY">DONE WITH DELAY</option>
                                                </Field>
                                                <ErrorMessage name="final_work_status" component="div" className="text-danger" />
                                            </div> */}
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Task Status</label>
                                                <Field name="task_status" as="select" className="form-select">
                                                    <option value="NOT DONE">NOT DONE</option>
                                                    <option value="DONE">DONE</option>
                                                </Field>
                                                <ErrorMessage name="task_status" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Task Attachments</label>
                                                <Field name="task_attachments" type="file" multiple className="form-control" />
                                                <ErrorMessage name="task_attachments" component="div" className="text-danger" />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Final Remarks</label>
                                                <Field name="final_remarks" type="text" className="form-control" />
                                                <ErrorMessage name="final_remarks" component="div" className="text-danger" />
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
                                    </Form>
                                )}
                            </Formik>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default UpdateTask;
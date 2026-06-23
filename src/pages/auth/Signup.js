import React, { useState } from 'react'
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useNavigate, useParams } from "react-router-dom";
import axios from 'axios';
import { MdAddTask } from "react-icons/md";



function Signup() {
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const initialValues = {
        username: '',
        email: '',
        password: '',
        role: 'user',
    };

    const validationSchema = Yup.object({
        username: Yup.string().required('Username is required'),
        email: Yup.string().email('Invalid email address').required('Email is required'),
        password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
        role: Yup.string().oneOf(['user', 'manager', 'super_admin'], 'Invalid role').required('Role is required'),
    });

    const handleSubmit = async (values, { setSubmitting, resetForm }) => {
        try {
            const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/register`, values);
            localStorage.setItem('token', response.data.token);
            resetForm();
            {
                response && response.user === 'super_admin' ? navigate('/dashboard/super-admin') : navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
            setSubmitting(false);
        }
    };


    return (
        <div className="signup">
            <div className="container">
                {/* <div className="row">
                    <div className="col-md-4 mx-auto text-center">
                        <div className="header-logo">
                            <div
                                className="header-logo-text"
                            >
                                <p> <MdAddTask />DME System</p>
                            </div>
                        </div>
                    </div>
                </div> */}
                <div className="row">
                    <div className="col-md-5 mx-auto">
                        <div className="auth-sec-inside-box ">
                            <div className="auth-sec-form">
                                <Formik
                                    initialValues={initialValues}
                                    validationSchema={validationSchema}
                                    onSubmit={handleSubmit}
                                >
                                    {({ isSubmitting }) => (
                                        <Form>
                                            <div className="row add-task-form mt-5">
                                                <div className="col-md-12">

                                                    <div className="auth-form-title text-dark">
                                                        <h3>Signup</h3>
                                                    </div>
                                                </div>
                                                {error && <div className="col-md-12 mb-3 text-danger">{error}</div>}
                                                <div className="col-md-12 mb-3">
                                                    <label className="form-label">Username</label>
                                                    <Field
                                                        placeholder="Ex. Ramesh Bajaj"
                                                        name="username"
                                                        type="text"
                                                        className="form-control"
                                                    />
                                                    <ErrorMessage name="username" component="div" className="text-danger" />
                                                </div>
                                                <div className="col-md-12 mb-3">
                                                    <label className="form-label">Email</label>
                                                    <Field
                                                        placeholder="Ex. ramesh@amrit.co.in"
                                                        name="email"
                                                        type="email"
                                                        className="form-control"
                                                    />
                                                    <ErrorMessage name="email" component="div" className="text-danger" />
                                                </div>
                                                <div className="col-md-12 mb-3">
                                                    <label className="form-label">Password</label>
                                                    <Field
                                                        placeholder="Ex. 12#k$&"
                                                        name="password"
                                                        type="password"
                                                        className="form-control"
                                                    />
                                                    <ErrorMessage name="password" component="div" className="text-danger" />
                                                </div>
                                                <div className="col-md-12 mb-3">
                                                    <label className="form-label">Role</label>
                                                    <Field as="select" name="role" className="form-control">
                                                        <option value="user">User</option>
                                                        <option value="manager">Manager</option>
                                                        <option value="super_admin">Super Admin</option>
                                                    </Field>
                                                    <ErrorMessage name="role" component="div" className="text-danger" />
                                                </div>
                                                <div className='form-group text-center mt-4'>
                                                    <button
                                                        type="submit"
                                                        disabled={isSubmitting}
                                                        className="btn btn-danger submit_button"
                                                        style={{
                                                            width: "30%",
                                                            boxShadow: "rgba(0, 0, 0, 0.24) 0px 3px 8px",
                                                            backgroundColor: "red",
                                                            color: "white"
                                                        }}
                                                    >
                                                        {isSubmitting ? "Submitting..." : "Signup"}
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
            </div>
        </div>
    )
}

export default Signup
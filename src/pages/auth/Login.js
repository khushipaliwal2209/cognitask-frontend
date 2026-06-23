import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MdAddTask } from "react-icons/md";


function Login() {
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const initialValues = {
        email: '',
        password: '',
    };

    const validationSchema = Yup.object({
        email: Yup.string().email('Invalid email address').required('Email is required'),
        password: Yup.string().required('Password is required'),
    });

    const handleSubmit = async (values, { setSubmitting }) => {
        try {
            const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/login`, values);
            localStorage.setItem('token', response.data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
            setSubmitting(false);
        }
    };
    return (
        <section className="login-page">
            <div className="container">
                <div className="row align-items-center mt-4rem">
                    <div className="col-md-8 mx-auto">
                        <div className='auth-sec auth-sec-shadow'>
                            <div className="row">
                                <div className="col-md-6 p-2rem">
                                    <div className="auth-sec-inside-box">
                                        <div className="auth-sec-form">
                                            <Formik
                                                initialValues={initialValues}
                                                validationSchema={validationSchema}
                                                onSubmit={handleSubmit}
                                            >
                                                {({ isSubmitting }) => (
                                                    <Form>
                                                        <div className='mt-5'>

                                                            <div className="header-logo">
                                                                <div
                                                                    className="header-main-logo"
                                                                >
                                                                    <img src="/assets/media/auth/download.png" alt="" />
                                                                </div>
                                                            </div>
                                                            <div className="row">
                                                                <div className="col-md-12">
                                                                    <div className="auth-form-title m-3">
                                                                        <h3>LOG IN</h3>
                                                                    </div>
                                                                </div>
                                                                {/* {error && <div className="col-md-12 mb-3 text-danger">{error}</div>} */}
                                                                <div className="col-md-12 mb-3">
                                                                    <label className="form-label">Email</label>
                                                                    <Field
                                                                        placeholder="Enter Email"
                                                                        name="email"
                                                                        type="email"
                                                                        className="form-control"
                                                                    />
                                                                    <ErrorMessage name="email" component="div" className="text-danger" />
                                                                </div>
                                                                <div className="col-md-12 mb-3">
                                                                    <label className="form-label">Password</label>
                                                                    <Field
                                                                        placeholder="Enter Password"
                                                                        name="password"
                                                                        type="password"
                                                                        className="form-control"
                                                                    />
                                                                    <ErrorMessage name="password" component="div" className="text-danger" />
                                                                </div>

                                                                <div className="form-group text-center mt-5 login-submit-btn">
                                                                    <button
                                                                        type="submit"
                                                                        disabled={isSubmitting}
                                                                        className="btn btn-danger submit_button"
                                                                    >
                                                                        {isSubmitting ? 'Submitting...' : 'Login'}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </Form>
                                                )}
                                            </Formik>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6 br-rd-1rem-right bg-red-gradient">
                                    <div className="login-img">
                                        <img src="/assets/media/auth/login4.78a96d9b3d36bc41e08c.png" alt="" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Login
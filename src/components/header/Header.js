import React, { useState, useEffect } from 'react'
import { IoIosLogOut } from "react-icons/io";
import { IoHomeOutline } from "react-icons/io5";
import { IoLogoBuffer } from "react-icons/io";
import { MdAddTask } from "react-icons/md";
import { useNavigate, useLocation } from "react-router-dom";
import axios from 'axios';

function Header() {
    const [user, setUser] = useState(null);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();


    useEffect(() => {
        window.scrollTo(0, 0);
    }, [location.pathname]);

    useEffect(() => {
        const token = localStorage.getItem('token');

        // Define routes where login is mandatory
        const protectedRoutes = [
            "/dashboard",
            "/task",
        ];

        const currentPath = location.pathname;

        const isProtectedRoute = protectedRoutes.some(route =>
            currentPath.startsWith(route)
        );

        if (!token && isProtectedRoute) {
            setError('Please log in to view this page');
            navigate('/auth/login');
            return;
        }

        if (token) {
            // Fetch user data
            axios
                .get(`${process.env.REACT_APP_API_URL}/api/auth/dashboard`, {
                    headers: { Authorization: `Bearer ${token}` },
                })
                .then((response) => {
                    setUser(response.data);
                    setError('');
                })
                .catch((err) => {
                    setError('Failed to fetch user data. Please log in again.');
                    localStorage.removeItem('token');
                    navigate('/auth/login');
                });
        }
    }, [navigate, location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/auth/login');
    };
    return (
        <header className="header-main">
            <div className="container-fluid">
                <div className="row border-btm-gray">
                    <div className="col-md-12">
                        <div className='header-inside-box d-flex justify-content-between align-items-center p-3'>
                            <div className="header-logo">
                                <div
                                    className="header-logo-text"
                                // onClick={() => { user ? navigate('/dashboard') : navigate('/') }}
                                >
                                    {/* <p> <MdAddTask />DME System</p> */}
                                    <h3>Amrit Management System</h3>
                                </div>
                            </div>
                            <div className="header-nav">
                                <nav className="header-nav-list">
                                    <ul>
                                        <li><a href="/about-us">Welcome, <strong>{user && user.username}</strong></a></li>
                                        <li><button onClick={() => { navigate("/dashboard") }} className='btn btn-sm bg-danger text-white'><IoHomeOutline /> Home</button></li>
                                        <li onClick={handleLogout} ><button className='btn btn-sm bg-danger text-white'><IoIosLogOut /> Logout</button></li>
                                    </ul>
                                </nav>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="row border-btm-gray">
                    <div className="col-md-12">
                        <div className="header-nav m-2">
                            <nav className="header-nav-list">
                                <ul>
                                    {
                                        user && user.role === 'super_admin' && (
                                            <>
                                                <li><a href="/super-admin/dashboard">SuperAdmin Dashboard</a></li>
                                                {/* <li><a href="/task/all-tasks">Tasks</a></li> */}
                                            </>

                                        )
                                    }
                                    <li><a href="/dashboard">Dashboard</a></li>
                                    <li><a href="/task/all-tasks">Tasks</a></li>
                                    <li><a href="/my-performance">My Performance</a></li>
                                </ul>
                            </nav>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    )
}

export default Header
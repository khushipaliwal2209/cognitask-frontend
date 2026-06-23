import React, { useEffect, useState, useCallback } from 'react';
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { TiExportOutline } from "react-icons/ti";
import NotFound from '../../components/not-found/NotFound';
import MainDataTable from "../../components/main-data-table/MainDataTable";
import Header from '../../components/header/Header';
import FilterTableDatabyDate from '../filter/FilterTableDataByDate';
import { exportToExcel } from "../../utils/exportToExcel"


function MyPerformance() {
    const [dashboardData, setDashboardData] = useState([]);
    const [user, setUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [userRecordData, setUserRecordData] = useState(null);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [dateFilterType, setDateFilterType] = useState('ALL');
    const [isLoading, setIsLoading] = useState(true);


    useEffect(() => {
        const token = localStorage.getItem('token');

        const protectedRoutes = ["/dashboard", "/task"];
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
            axios
                .get(`${process.env.REACT_APP_API_URL}/api/auth/dashboard`, {
                    headers: { Authorization: `Bearer ${token}` },
                })
                .then((response) => {
                    setUser(response.data);
                    setError('');
                })
                .catch(() => {
                    setError('Failed to fetch user data. Please log in again.');
                    localStorage.removeItem('token');
                    navigate('/auth/login');
                });
        }
    }, [navigate, location.pathname]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/auth/login');
                    return;
                }

                const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/tasks/dashboard`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                console.log('Dashboard API success:', response.data);
                setDashboardData(response.data ? [response.data] : []);
            } catch (err) {
                console.error("Error fetching tasks:", err);
                if (err.response && err.response.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/auth/login');
                }
            }
        };

        fetchData();
    }, [navigate]);

    const handleReset = () => {
        setFromDate('');
        setToDate('');
        setDateFilterType('ALL');
        fetchData(); // Refresh with default data
    };

    const getDateRange = (type) => {
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay() + 1)); // Monday
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);

        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        switch (type) {
            case 'TODAY':
                return [new Date(now.setHours(0, 0, 0, 0)), new Date(now.setHours(23, 59, 59, 999))];
            case 'THIS_WEEK':
                return [startOfWeek, endOfWeek];
            case 'LAST_WEEK':
                return [new Date(startOfWeek.setDate(startOfWeek.getDate() - 7)), new Date(endOfWeek.setDate(endOfWeek.getDate() - 7))];
            case 'THIS_MONTH':
                return [firstDayOfMonth, lastDayOfMonth];
            case 'LAST_MONTH':
                return [new Date(now.getFullYear(), now.getMonth() - 1, 1), new Date(now.getFullYear(), now.getMonth(), 0)];
            default:
                return [null, null];
        }
    };

    const handleExport = () => {
        exportToExcel({
            data: filterProcessesByDate(fromDate, toDate),
            fileName: 'process_tasks_all_time_data.xlsx',
            sheetName: 'inspection_data',
        });
    };

    const fetchData = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth/login');
            return;
        }

        setIsLoading(true);
        try {
            // Fetch task data for users
            const taskResponse = await axios.get(`${process.env.REACT_APP_API_URL}/api/auth/super-admin-dashboard`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            console.log('API Response (Tasks):', taskResponse.data);
            setUsers(taskResponse.data);



            // Fetch user dashboard data
            const dashboardResponse = await axios.get(`${process.env.REACT_APP_API_URL}/api/auth/dashboard`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            console.log('API Response (Dashboard):', dashboardResponse.data);
            setUserRecordData(dashboardResponse.data.user || dashboardResponse.data);
            setError('');
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError('Failed to fetch dashboard data. Please try again or log in.');
            if (err.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/auth/login');
            }
        } finally {
            setIsLoading(false);
        }
    }, [navigate, fromDate, toDate, dateFilterType]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const filterProcessesByDate = (processes, fromDate, toDate) => {
        if (!fromDate && !toDate && dateFilterType === 'ALL') return processes;

        const from = fromDate ? new Date(fromDate) : null;
        const to = toDate ? new Date(toDate) : null;

        return processes.map(user => ({
            ...user,
            processStats: {
                ...user.processStats,
                processes: user.processStats.processes.filter(process => {
                    const processDate = new Date(process.createdAt);
                    if (from && to) {
                        return processDate >= from && processDate <= to;
                    } else if (from) {
                        return processDate >= from;
                    } else if (to) {
                        return processDate <= to;
                    }
                    return true;
                }),
            },
        })).filter(user => user.processStats.processes.length > 0);
    };

    const applyDateFilter = () => {
        const [filterFrom, filterTo] = getDateRange(dateFilterType);
        setFromDate(filterFrom ? filterFrom.toISOString().slice(0, 10) : '');
        setToDate(filterTo ? filterTo.toISOString().slice(0, 10) : '');
    };

    const columns = [
        {
            name: "Serial No.",
            cell: (row, index) => `${index + 1}.`,
            sortable: true,
            wrap: true,
        },
        {
            name: "Doer Name",
            selector: () => (user ? user.username : "N/A"),
            sortable: true,
            wrap: true,
        },
        {
            name: "Planned No. of Tasks",
            selector: (row) => row.totalTasks || "N/A",
            sortable: true,
            wrap: true,
        },
        {
            name: "Tasks Completed",
            selector: (row) => row.completeTasks || "N/A",
            sortable: true,
            wrap: true,
        },
        {
            name: "Tasks Due",
            selector: (row) => row.dueTasks ?? "N/A",
            sortable: true,
            wrap: true,
        },
        {
            name: "% Task Done",
            selector: (row) => row.completionPercentage || "N/A",
            sortable: true,
            wrap: true,
        },
        {
            name: "% Task Done on Time",
            selector: (row) => row.completeOnTimeTasks || "N/A",
            sortable: true,
            wrap: true,
        },
        // {
        //     name: "User Ranking",
        //     selector: (row) => row.userRanking || "N/A",
        //     sortable: true,
        //     wrap: true,
        // },
    ];

    return (
        <>
            <Header />
            <div className="data-table-sec mt-3 mb-3">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-md-12">
                            <div className="all-task-inside-box text-center">
                                <div className="header-content">
                                    <div className="header-title">
                                        <h2>DME Performance</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-md-12">
                            <FilterTableDatabyDate
                                fromDate={fromDate}
                                setFromDate={setFromDate}
                                toDate={toDate}
                                setToDate={setToDate}
                                handleReset={handleReset}
                                handleExport={handleExport}
                                dateFilterType={dateFilterType}
                                setDateFilterType={setDateFilterType}
                                applyDateFilter={applyDateFilter}
                            />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-md-12">
                            {dashboardData.length > 0 ? (
                                <MainDataTable
                                    columns={columns}
                                    data={dashboardData}
                                />
                            ) : (
                                <NotFound />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default MyPerformance;

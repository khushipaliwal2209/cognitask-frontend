import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../../components/header/Header';
import MainDataTable from '../../components/main-data-table/MainDataTable';
import NotFound from '../../components/not-found/NotFound';
import FilterTableDatabyDate from '../filter/FilterTableDataByDate';
import { exportToExcel } from "../../utils/exportToExcel"

function SuperAdminDashboard() {
    const [users, setUsers] = useState([]);
    const [processes, setProcesses] = useState([]);
    const [userRecordData, setUserRecordData] = useState(null);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [dateFilterType, setDateFilterType] = useState('ALL');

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

    // const columns = [
    //     {
    //         name: "Serial No.",
    //         cell: (row, index) => index + 1 + ".", // 1-based serial number
    //         sortable: true,
    //         wrap: true,
    //     },
    //     { name: 'ID', selector: (row) => row.id || 'N/A', sortable: true, wrap: true },
    //     { name: 'Username', selector: (row) => row.username || 'N/A', sortable: true, wrap: true },
    //     { name: 'Email', selector: (row) => row.email || 'N/A', sortable: true, wrap: true },
    //     { name: 'Role', selector: (row) => row.role || 'N/A', sortable: true, wrap: true },
    //     { name: 'Total Tasks', selector: (row) => row.totalTasks || 0, sortable: true, wrap: true },
    //     { name: 'Due Tasks', selector: (row) => row.dueTasks || 0, sortable: true, wrap: true },
    //     { name: 'Completed Tasks', selector: (row) => row.completeTasks || 0, sortable: true, wrap: true },
    //     { name: 'Completed On Time', selector: (row) => row.completeOnTimeTasks || 0, sortable: true, wrap: true },
    //     // { name: 'Completion %', selector: (row) => row.completionPercentage || 0, sortable: true, wrap: true },
    //     // { name: 'Ranking', selector: (row) => row.userRanking || 0, sortable: true, wrap: true },
    //     {
    //         name: "Completion %",
    //         selector: (row) => row.completionPercentage || 0,
    //         sortable: true,
    //         wrap: true,
    //         cell: (row) => {
    //             const value = row.completionPercentage || 0;
    //             let color = "red";

    //             if (value >= 90) {
    //                 color = "green";
    //             } else if (value >= 75) {
    //                 color = "orange";
    //             }

    //             return (
    //                 <span style={{ backgroundColor: color, fontWeight: "bold", padding: "5px 10px", borderRadius: "5px", color: "white" }}>
    //                     {value}%
    //                 </span>
    //             );
    //         },
    //     }

    // ];


    const columns = [
        {
            name: "Sr. No.",
            cell: (row, index) => index + 1 + ".", // 1-based serial number
            sortable: true,
            wrap: true,
        },
        // { name: 'ID', selector: (row) => row.id || 'N/A', sortable: true, wrap: true },
        { name: 'Username', selector: (row) => row.username || 'N/A', sortable: true, wrap: true },
        // { name: 'Email', selector: (row) => row.email || 'N/A', sortable: true, wrap: true },
        // { name: 'Role', selector: (row) => row.role || 'N/A', sortable: true, wrap: true },
        {
            name: "Total Tasks",
            selector: (row) => row.totalTasks || 0,
            sortable: true,
            wrap: true,
            cell: (row) => (
                <span style={{ fontWeight: 700 }}>{row.totalTasks || 0}</span>
            ),
        },
        {
            name: "Due Tasks",
            selector: (row) => row.dueTasks || 0,
            sortable: true,
            wrap: true,
            cell: (row) => (
                <span style={{ fontWeight: 700 }}>{row.dueTasks || 0}</span>
            ),
        },
        {
            // name: "Completed Tasks",
            name: "Done Tasks",
            selector: (row) => row.completeTasks || 0,
            sortable: true,
            wrap: true,
            cell: (row) => (
                <span style={{ fontWeight: 700 }}>{row.completeTasks || 0}</span>
            ),
        },
        {
            // name: "Completed On Time",
            name: "Done On Time",
            selector: (row) => row.completeOnTimeTasks || 0,
            sortable: true,
            wrap: true,
            cell: (row) => (
                <span style={{ fontWeight: 700 }}>{row.completeOnTimeTasks || 0}</span>
            ),
        },
        // Completion %
        {
            // name: "Completion %",
            name: "Done %",
            selector: (row) => row.completionPercentage || 0,
            sortable: true,
            wrap: true,
            cell: (row) => {
                const value = row.completionPercentage || 0;
                let color = "red";

                if (value >= 90) {
                    color = "green";
                } else if (value >= 75) {
                    color = "orange";
                }

                return (
                    <span
                        style={{
                            backgroundColor: color,
                            fontWeight: "bold",
                            padding: "5px 10px",
                            borderRadius: "5px",
                            color: "white",
                        }}
                    >
                        {value}%
                    </span>
                );
            },
        },

        // Completion On Time %
        {
            // name: "Completion On Time %",
            name: "Done On Time %",
            sortable: true,
            wrap: true,
            cell: (row) => {
                const total = row.totalTasks || 0;
                const completedOnTime = row.completeOnTimeTasks || 0;
                const value = total > 0 ? Math.round((completedOnTime / total) * 100) : 0;

                let color = "red";
                if (value >= 90) {
                    color = "green";
                } else if (value >= 75) {
                    color = "orange";
                }

                return (
                    <span
                        style={{
                            backgroundColor: color,
                            fontWeight: "bold",
                            padding: "5px 10px",
                            borderRadius: "5px",
                            color: "white",
                        }}
                    >
                        {value}%
                    </span>
                );
            },
        },
    ];


    return (
        <>
            <Header />
            <section className="super-admin-dashboard mt-5 mb-3">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-md-12">
                            <div className="all-task-inside-box text-center">
                                <div className="header-content">
                                    <div className="header-title">
                                        <h2>All DME's Stats</h2>
                                        {/* <p>Only tasks that are assigned to you will appear here.</p> */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="row mt-3 mb-3">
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
                    <div className="row mt-3">
                        <div className="col-md-12">
                            {isLoading ? (
                                <div className="text-center py-5">Loading task data...</div>
                            ) : error ? (
                                <div className="text-red-500 text-center py-5">{error}</div>
                            ) : users.length !== 0 ? (
                                <MainDataTable
                                    columns={columns}
                                    data={users}
                                    pagination
                                    responsive
                                />
                            ) : (
                                <NotFound message="No task data available." />
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default SuperAdminDashboard
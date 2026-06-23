import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../../components/header/Header';
import NotFound from '../../components/not-found/NotFound';
import FilterTableDatabyDate from '../filter/FilterTableDataByDate';
import { exportToExcel } from "../../utils/exportToExcel";
import { AgGridReact } from 'ag-grid-react';

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

function SuperAdminDashboard() {
    const [users, setUsers] = useState([]);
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
        fetchData();
    };

    const getDateRange = (type) => {
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay() + 1));
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);

        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        switch (type) {
            case 'TODAY':
                return [new Date().setHours(0, 0, 0, 0), new Date().setHours(23, 59, 59, 999)];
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
            data: filterProcessesByDate(users, fromDate, toDate),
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
            const taskResponse = await axios.get(`${process.env.REACT_APP_API_URL}/api/auth/super-admin-dashboard`, {
                headers: { Authorization: `Bearer ${token}` },
            });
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

        return processes.filter(user => {
            if (!user.processStats || !user.processStats.processes) return false;

            const filtered = user.processStats.processes.filter(process => {
                const processDate = new Date(process.createdAt);
                if (from && to) return processDate >= from && processDate <= to;
                if (from) return processDate >= from;
                if (to) return processDate <= to;
                return true;
            });

            return filtered.length > 0;
        });
    };

    const applyDateFilter = () => {
        const [filterFrom, filterTo] = getDateRange(dateFilterType);
        setFromDate(filterFrom ? new Date(filterFrom).toISOString().slice(0, 10) : '');
        setToDate(filterTo ? new Date(filterTo).toISOString().slice(0, 10) : '');
    };

    const columnDefs = [
        { headerName: "Serial No.", valueGetter: "node.rowIndex + 1", sortable: true, flex: 1 },
        { headerName: "ID", field: "id", sortable: true, flex: 1 },
        { headerName: "Username", field: "username", sortable: true, flex: 1 },
        { headerName: "Email", field: "email", sortable: true, flex: 2 },
        { headerName: "Role", field: "role", sortable: true, flex: 1 },
        { headerName: "Total Tasks", field: "totalTasks", sortable: true, flex: 1 },
        { headerName: "Due Tasks", field: "dueTasks", sortable: true, flex: 1 },
        { headerName: "Completed Tasks", field: "completeTasks", sortable: true, flex: 1 },
        { headerName: "Completed On Time", field: "completeOnTimeTasks", sortable: true, flex: 1 },
        { headerName: "Completion %", field: "completionPercentage", sortable: true, flex: 1 },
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
                                <div className="ag-theme-alpine" style={{ height: 500, width: "100%" }}>
                                    <AgGridReact
                                        rowData={users}
                                        columnDefs={columnDefs}
                                        pagination={true}
                                        paginationPageSize={10}
                                    />
                                </div>
                            ) : (
                                <NotFound message="No task data available." />
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

export default SuperAdminDashboard;

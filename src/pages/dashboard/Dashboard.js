import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { IoTicket } from "react-icons/io5";
import { TbDirectionSignFilled } from "react-icons/tb";
import MainDataTable from '../../components/main-data-table/MainDataTable';
import NotFound from '../../components/not-found/NotFound';
import { BiSolidShow } from "react-icons/bi";
import { AiFillEdit } from "react-icons/ai";
import { MdDelete } from "react-icons/md";
import { TiExportOutline } from "react-icons/ti";
import Header from '../../components/header/Header';
import DashboardCard from '../../components/dashboard/DashboardCard';

function Dashboard() {
    const [dashboardData, setDashboardData] = useState(null);
    // const [userRecordData, setUserRecordData] = useState([]);
    const [recordsData, setRecords] = useState([]);
    const [filterRecordData, setFilterRecordsData] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const token = localStorage.getItem('token');
        console.log('Fetching dashboard data... [Mount Check:', isMounted, ']');

        if (!token) {
            if (isMounted) {
                setError('Please log in to access the dashboard');
                setIsLoading(false);
                navigate('/auth/login'); // Consistent with previous paths
            }
            return;
        }

        const fetchData = async () => {
            try {
                setIsLoading(true);
                const [dashboardRes, tasksRes] = await Promise.all([
                    axios.get(`${process.env.REACT_APP_API_URL}/api/tasks/dashboard`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    axios.get(`${process.env.REACT_APP_API_URL}/api/tasks/get-own`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);
                if (isMounted) {
                    console.log('Dashboard API success:', dashboardRes.data);
                    setDashboardData(dashboardRes.data);
                    console.log('Tasks API success:', tasksRes.data);
                    setRecords(tasksRes.data);
                    setFilterRecordsData(tasksRes.data);
                    setError('');
                }
            } catch (err) {
                if (isMounted) {
                    console.error('API error:', err.response?.status, err.message);
                    setError('Failed to fetch data. Please log in again.');
                    if (err.response?.status === 401) {
                        localStorage.removeItem('token');
                        navigate('/auth/login');
                    }
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        fetchData();

        return () => {
            isMounted = false;
        };
    }, [navigate]);

    const NavigateUser = (task_id) => navigate(`/task/view/${task_id}`);
    const NavigateUserToEdit = (task_id) => navigate(`/task/update/${task_id}`);

    const calculateDelay = (dueTimeString, completionTime = null) => {
        if (!dueTimeString) return { display: 'N/A', isOverdue: false, isEarly: false };

        let dueTime;
        try {
            dueTime = new Date(dueTimeString);
        } catch (error) {
            return { display: 'Invalid Date', isOverdue: false, isEarly: false };
        }

        if (isNaN(dueTime.getTime())) {
            return { display: 'Invalid Date', isOverdue: false, isEarly: false };
        }

        const currentTime = new Date(); // 03:42 PM IST, August 26, 2025
        const completionTimeDate = completionTime ? new Date(completionTime) : null;

        let timeDiffMs;
        let isOverdue = false;
        let isEarly = false;

        if (completionTimeDate && !isNaN(completionTimeDate.getTime())) {
            // For completed tasks, use completionTime (e.g., updatedAt)
            timeDiffMs = completionTimeDate - dueTime;
            isEarly = timeDiffMs < 0; // Completed before due time
        } else {
            // For pending tasks, use current time
            timeDiffMs = currentTime - dueTime;
            isOverdue = timeDiffMs > 0; // Past due time
        }

        const absTimeDiffMs = Math.abs(timeDiffMs);
        const minutes = Math.floor(absTimeDiffMs / (1000 * 60));
        const seconds = Math.floor((absTimeDiffMs % (1000 * 60)) / 1000);

        let display = '';
        if (minutes > 0) display += `${minutes}m `;
        display += `${seconds.toString().padStart(2, '0')}s`;

        // Conditional display based on task status
        if (completionTimeDate && !isNaN(completionTimeDate.getTime())) {
            // For completed tasks, show signed delay
            display = (isEarly ? '+' : '-') + display;
        } else {
            // For pending tasks, show remaining/overdue
            display = isOverdue ? display + ' overdue' : display + ' remaining';
        }

        return { display: display.trim(), isOverdue, isEarly };
    };

    const columns = [
        // {
        //     name: "Serial No.",
        //     cell: (row, index) => index + 1 + ".", // 1-based serial number
        //     sortable: true,
        //     wrap: true,
        // },
        {
            name: "Actions",
            cell: (row) => (
                <div className='action-container'>
                    <button className='action-btn'>
                        <TiExportOutline className="icon" /> Action
                    </button>
                    <div className='dropdown-content'>
                        <div className='d-flex justify-space-between'>
                            {/* <div>
                                <a onClick={() => NavigateUser(row.task_id)}>
                                    <BiSolidShow className="action-icon" /> View
                                </a>
                            </div> */}
                            <div>
                                <a onClick={() => NavigateUserToEdit(row.task_id)}>
                                    <AiFillEdit className="action-icon" /> Update
                                </a>
                            </div>
                            {/* <div>
                                <a onClick={() => DeleteTask(row.task_id)}>
                                    <MdDelete className="action-icon delete-icon" /> Delete
                                </a>
                            </div> */}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            name: "Task ID",
            selector: (row) => row.task_id,
            sortable: true,
            wrap: true,
        },
        {
            name: "Task Name",
            selector: (row) => row.task_name,
            sortable: true,
            wrap: true,
        },
        {
            name: "Assigned To",
            selector: (row) => row.assigned_to || "N/A",
            sortable: true,
            wrap: true,
        },
        {
            name: "Due Time",
            selector: (row) => {
                if (!row.due_time) return "N/A";

                let dueDate;
                if (row.due_time.includes('T')) {
                    dueDate = new Date(row.due_time);
                } else {
                    dueDate = new Date(row.due_time.replace(' ', 'T'));
                }

                if (isNaN(dueDate.getTime())) {
                    return "Invalid Date";
                }

                return dueDate.toLocaleString('en-GB', {
                    timeZone: 'Asia/Kolkata',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            },
            sortable: true,
            wrap: true,
        },
        {
            name: "Planned Hours",
            selector: (row) => row.planned_hours || "N/A",
            sortable: true,
            wrap: true,
        },
        {
            name: "Final Work Status",
            cell: (row) => {
                const delayInfo = calculateDelay(row.due_time, row.updatedAt);
                let status;
                if (row.task_status === 'DONE') {
                    status = delayInfo.isEarly ? 'DONE WITH IN TIME' : 'DONE WITH DELAY';
                } else {
                    status = 'NOT DONE';
                }
                if (status === 'DONE WITH IN TIME') {
                    return <div className="wo-column-done">{status}</div>;
                } else if (status === 'DONE WITH DELAY') {
                    return <div className="wo-column-notdone">{status}</div>;
                } else {
                    return <div className="wo-column">{status}</div>;
                }
            },
            sortable: true,
            wrap: true,
        },
        {
            name: "Delayed Hours",
            cell: (row) => {
                const delayInfo = calculateDelay(row.due_time, row.task_status === 'DONE' ? row.updatedAt : null);
                if (row.task_status === 'DONE') {
                    return (
                        <span
                            style={{
                                color: delayInfo.isEarly ? 'green' : 'red',
                                fontWeight: 'bold',
                            }}
                        >
                            {delayInfo.display}
                        </span>
                    );
                } else {
                    return (
                        <span
                            style={{
                                color: delayInfo.isOverdue ? 'red' : 'green',
                                fontWeight: 'bold'
                            }}
                        >
                            {delayInfo.display}
                        </span>
                    );
                }
            },
            sortable: false,
            wrap: true,
        },
        {
            name: "Task Status",
            cell: (row) => {
                return row.task_status === 'DONE' ? (
                    <div className="wo-column-done">{row.task_status}</div>
                ) : (
                    <div className="wo-column-notdone">{row.task_status || "NOT DONE"}</div>
                );
            },
            sortable: true,
            wrap: true,
        },
        {
            name: "Final Remarks",
            selector: (row) => row.final_remarks || "N/A",
            sortable: true,
            wrap: true,
        },
        {
            name: "Created At",
            selector: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString('en-GB', {
                timeZone: 'Asia/Kolkata'
            }) : "N/A",
            sortable: true,
            wrap: true,
        },
        // {
        //     name: "Actions",
        //     cell: (row) => (
        //         <div className='action-container'>
        //             <button className='action-btn'>
        //                 <TiExportOutline className="icon" /> Action
        //             </button>
        //             <div className='dropdown-content'>
        //                 <div className='d-flex justify-space-between'>
        //                     {/* <div>
        //                         <a onClick={() => NavigateUser(row.task_id)}>
        //                             <BiSolidShow className="action-icon" /> View
        //                         </a>
        //                     </div> */}
        //                     <div>
        //                         <a onClick={() => NavigateUserToEdit(row.task_id)}>
        //                             <AiFillEdit className="action-icon" /> Update
        //                         </a>
        //                     </div>
        //                     {/* <div>
        //                         <a onClick={() => DeleteTask(row.task_id)}>
        //                             <MdDelete className="action-icon delete-icon" /> Delete
        //                         </a>
        //                     </div> */}
        //                 </div>
        //             </div>
        //         </div>
        //     ),
        // },
    ];

    return (
        <>
            <Header />
            {!isLoading && dashboardData && (
                <section className="dashboard-stats-sec mt-3 mb-5">
                    <div className="container-fluid">
                        <div className="row">
                            <DashboardCard
                                card_title="Total Tasks"
                                card_stat={dashboardData?.totalTasks || 0}
                                className="text-blue"
                            />
                            <DashboardCard
                                card_title="Pending Tasks"
                                card_stat={dashboardData?.dueTasks || 0}
                                className="text-brown"
                            />
                            <DashboardCard
                                card_title="Completed Tasks"
                                card_stat={dashboardData?.completeTasks || 0}
                                className="text-green"
                            />
                            {/* <DashboardCard
                                card_title="Completion %"
                                card_stat={`${dashboardData?.completionPercentage || 0}%`}
                                className="text-green-dark"
                            /> */}
                            <DashboardCard
                                card_title="Done on Time %"
                                card_stat={`${dashboardData?.completeOnTimeTasksPercentage || 0}%`}
                                className={
                                    dashboardData?.completeOnTimeTasksPercentage >= 90
                                        ? "text-success fw-bold"
                                        : dashboardData?.completeOnTimeTasksPercentage >= 75
                                            ? "text-warning fw-bold"
                                            : "text-danger fw-bold"
                                }
                            />
                        </div>
                    </div>
                </section>
            )}
            <section className="dashboard-own-task-sec mt-5 mb-3">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-md-12">
                            <div className="all-task-inside-box text-center">
                                <div className="header-content">
                                    <div className="header-title">
                                        <h2>Manage your Tasks</h2>
                                        {/* <p>Only tasks that are assigned to you will appear here.</p> */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-md-12">
                            {isLoading ? (
                                <div className="text-center">Loading...</div>
                            ) : error ? (
                                <div className="text-danger text-center">{error}</div>
                            ) : filterRecordData && filterRecordData.length !== 0 ? (
                                <MainDataTable
                                    columns={columns}
                                    data={filterRecordData}
                                />
                            ) : (
                                <>
                                    <NotFound message="No tasks assigned to you yet." />
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

export default Dashboard;
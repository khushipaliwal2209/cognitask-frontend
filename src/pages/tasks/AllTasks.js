import React, { useState, useEffect } from 'react'
import Header from '../../components/header/Header'
import { useNavigate } from "react-router-dom";
import { IoMdAdd } from "react-icons/io";
import axios from 'axios';
import { BiSolidShow } from "react-icons/bi";
import { AiFillEdit } from "react-icons/ai";
import { MdDelete } from "react-icons/md";
import { TiExportOutline } from "react-icons/ti";
import MainDataTable from '../../components/main-data-table/MainDataTable';
import NotFound from '../../components/not-found/NotFound';
import ExportReportButton from '../../components/export-report-btn/ExportReportButton';
import { exportToExcel } from "../../utils/exportToExcel"

function AllTasks() {
    const [recordsData, setRecords] = useState([]);
    const [filterRecordData, setFilterRecordsData] = useState([]);
    const [currentTime, setCurrentTime] = useState(new Date()); // Single timer for all rows
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/login');
                    return;
                }

                const response = await axios.get(`${process.env.REACT_APP_API_URL}/api/tasks/get-all`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                console.log("API Response:", response.data);
                setRecords(response.data);
                setFilterRecordsData(response.data);
            } catch (err) {
                console.error("Error fetching tasks:", err);
                if (err.response && err.response.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                }
            }
        };

        fetchData();
    }, [navigate]);

    // Single timer for the entire component
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleSearch = (e) => {
        const value = e.target.value.toLowerCase();
        setSearchTerm(value);

        const filtered = recordsData.filter((item) => {
            const taskName = item.task_name ? item.task_name.toLowerCase() : '';
            const taskId = item.task_id ? item.task_id.toLowerCase() : '';
            return taskName.includes(value) || taskId.includes(value);
        });
        setFilterRecordsData(filtered);
    };

    const NavigateUser = (task_id) => {
        navigate(`/task/view/${task_id}`);
    };

    const NavigateUserToEdit = (task_id) => {
        navigate(`/task/update/${task_id}`);
    }

    const DeleteTask = async (task_id) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this task?");
        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${process.env.REACT_APP_API_URL}/api/tasks/${task_id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const updatedRecords = recordsData.filter(task => task.task_id !== task_id);
            setRecords(updatedRecords);
            setFilterRecordsData(updatedRecords);

            alert("Task deleted successfully!");
        } catch (error) {
            console.error("Error deleting task:", error);
            alert("Failed to delete the task.");
        }
    };

    // Helper function to calculate delay
    // const calculateDelay = (dueTimeString) => {
    //     if (!dueTimeString) return { display: "N/A", isOverdue: false };

    //     // Parse due time
    //     let dueTime;
    //     try {
    //         if (dueTimeString.includes('T')) {
    //             dueTime = new Date(dueTimeString);
    //         } else {
    //             // Assuming dueTimeString is in format "YYYY-MM-DD HH:mm:ss"
    //             dueTime = new Date(dueTimeString.replace(' ', 'T') + 'Z');
    //         }
    //     } catch (error) {
    //         return { display: "Invalid Date", isOverdue: false };
    //     }

    //     if (isNaN(dueTime.getTime())) {
    //         return { display: "Invalid Date", isOverdue: false };
    //     }

    //     // Calculate time difference (positive if overdue, negative if remaining)
    //     const timeDiffMs = dueTime - currentTime;
    //     const isOverdue = timeDiffMs < 0;

    //     // Convert to absolute values for display
    //     const absTimeDiffMs = Math.abs(timeDiffMs);
    //     const hours = Math.floor(absTimeDiffMs / (1000 * 60 * 60));
    //     const minutes = Math.floor((absTimeDiffMs % (1000 * 60 * 60)) / (1000 * 60));
    //     const seconds = Math.floor((absTimeDiffMs % (1000 * 60)) / 1000);

    //     // Format display with leading zeros
    //     let display = "";
    //     if (hours > 0) display += `${hours}h `;
    //     display += `${minutes.toString().paddue(2, '0')}m `;
    //     display += `${seconds.toString().padStart(2, '0')}s`;

    //     // Add context to display
    //     // display = isOverdue ? `${display} overdue` : `${display} remaining`;
    //     display = isOverdue ? `${display}` : `${display}`;

    //     return { display: display.trim(), isOverdue };
    // };

    // const columns = [
    //     {
    //         name: "Task ID",
    //         selector: (row) => row.task_id,
    //         sortable: true,
    //         wrap: true,
    //     },
    //     {
    //         name: "Task Name",
    //         selector: (row) => row.task_name,
    //         sortable: true,
    //         wrap: true,
    //     },
    //     {
    //         name: "Assigned To",
    //         selector: (row) => row.assigned_to || "N/A",
    //         sortable: true,
    //         wrap: true,
    //     },
    //     {
    //         name: "Due Time",
    //         selector: (row) => {
    //             if (!row.due_time) return "N/A";

    //             let dueDate;
    //             if (row.due_time.includes('T')) {
    //                 dueDate = new Date(row.due_time);
    //             } else {
    //                 dueDate = new Date(row.due_time.replace(' ', 'T'));
    //             }

    //             if (isNaN(dueDate.getTime())) {
    //                 return "Invalid Date";
    //             }

    //             return dueDate.toLocaleString('en-GB', {
    //                 timeZone: 'Asia/Kolkata',
    //                 day: '2-digit',
    //                 month: '2-digit',
    //                 year: 'numeric',
    //                 hour: '2-digit',
    //                 minute: '2-digit'
    //             });
    //         },
    //         sortable: true,
    //         wrap: true,
    //     },
    //     {
    //         name: "Planned Hours",
    //         selector: (row) => row.planned_hours || "N/A",
    //         sortable: true,
    //         wrap: true,
    //     },
    //     {
    //         name: "Final Work Status",
    //         cell: (row) => {
    //             const delayInfo = calculateDelay(row.due_time);
    //             const status = row.final_work_status;
    //             if (status === 'DONE WITH IN TIME') {
    //                 return <div className="wo-column-done">{status}</div>;
    //             } else if (status === 'DONE WITH DELAY') {
    //                 return <div className="wo-column-warning">{status}</div>;
    //             } else {
    //                 return <div className="wo-column">{status || "NOT DONE"}</div>;
    //             }
    //         },
    //         sortable: true,
    //         wrap: true,
    //     },
    //     {
    //         name: "Delayed Hours",
    //         cell: (row) => {
    //             const delayInfo = calculateDelay(row.due_time);
    //             if (row && row.task_status === 'DONE' && row.updatedAt < row.due_time) {
    //                 return <div className="wo-column-done">{row.delayed_hours}</div>;
    //             } else if (row && row.task_status === 'DONE' && row.updatedAt > row.due_time) {
    //                 return <div className="wo-column-notdone">{row.delayed_hours}</div>;
    //             } else {
    //                 return (
    //                     <span style={{
    //                         color: delayInfo.isOverdue ? 'red' : 'green',
    //                         fontWeight: delayInfo.isOverdue ? 'bold' : 'bold'
    //                     }}>
    //                         {delayInfo.display}
    //                     </span>
    //                 );
    //             }

    //         },
    //         sortable: false,
    //         wrap: true,
    //     },
    //     {
    //         name: "Task Status",
    //         cell: (row) => {
    //             return row.task_status === 'DONE' ? (
    //                 <div className="wo-column-done">{row.task_status}</div>
    //             ) : (
    //                 <div className="wo-column-notdone">{row.task_status || "NOT DONE"}</div>
    //             );
    //         },
    //         sortable: true,
    //         wrap: true,
    //     },
    //     {
    //         name: "Final Remarks",
    //         selector: (row) => row.final_remarks || "N/A",
    //         sortable: true,
    //         wrap: true,
    //     },
    //     {
    //         name: "Created At",
    //         selector: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString('en-GB', {
    //             timeZone: 'Asia/Kolkata'
    //         }) : "N/A",
    //         sortable: true,
    //         wrap: true,
    //     },
    //     {
    //         name: "Actions",
    //         cell: (row) => (
    //             <div className='action-container'>
    //                 <button className='action-btn'>
    //                     <TiExportOutline className="icon" /> Action
    //                 </button>
    //                 <div className='dropdown-content'>
    //                     <div className='d-flex justify-space-between'>
    //                         {/* <div>
    //                             <a onClick={() => NavigateUser(row.task_id)}>
    //                                 <BiSolidShow className="action-icon" /> View
    //                             </a>
    //                         </div> */}
    //                         <div>
    //                             <a onClick={() => NavigateUserToEdit(row.task_id)}>
    //                                 <AiFillEdit className="action-icon" /> Update
    //                             </a>
    //                         </div>
    //                         {/* <div>
    //                             <a onClick={() => DeleteTask(row.task_id)}>
    //                                 <MdDelete className="action-icon delete-icon" /> Delete
    //                             </a>
    //                         </div> */}
    //                     </div>
    //                 </div>
    //             </div>
    //         ),
    //     },
    // ];

    //working version of calculateDelay with completionTime parameter   
    // const calculateDelay = (dueTimeString, completionTime = null) => {
    //     if (!dueTimeString) return { display: 'N/A', isOverdue: false, isEarly: false };

    //     let dueTime;
    //     try {
    //         dueTime = new Date(dueTimeString);
    //     } catch (error) {
    //         return { display: 'Invalid Date', isOverdue: false, isEarly: false };
    //     }

    //     if (isNaN(dueTime.getTime())) {
    //         return { display: 'Invalid Date', isOverdue: false, isEarly: false };
    //     }

    //     const currentTime = new Date(); // Current time for pending tasks
    //     const completionTimeDate = completionTime ? new Date(completionTime) : null;

    //     let timeDiffMs;
    //     let isOverdue = false;
    //     let isEarly = false;

    //     if (completionTimeDate && !isNaN(completionTimeDate.getTime())) {
    //         // For completed tasks, use completionTime (e.g., updatedAt)
    //         timeDiffMs = completionTimeDate - dueTime;
    //         isEarly = timeDiffMs < 0; // Completed before due time
    //     } else {
    //         // For pending tasks, use current time
    //         timeDiffMs = currentTime - dueTime;
    //         isOverdue = timeDiffMs > 0; // Past due time
    //     }

    //     const absTimeDiffMs = Math.abs(timeDiffMs);
    //     const minutes = Math.floor(absTimeDiffMs / (1000 * 60));
    //     const seconds = Math.floor((absTimeDiffMs % (1000 * 60)) / 1000);

    //     let display = '';
    //     if (minutes > 0) display += `${minutes}m `;
    //     display += `${seconds.toString().padStart(2, '0')}s`;

    //     // For completed tasks, show signed delay
    //     if (completionTimeDate && !isNaN(completionTimeDate.getTime())) {
    //         display = (isEarly ? '+' : '-') + display;
    //     } else {
    //         display = isOverdue ? display + ' overdue' : display + ' remaining';
    //     }

    //     return { display: display.trim(), isOverdue, isEarly };
    // };

    //working version of calculateDelay with completionTime parameter and updated display logic
    // const calculateDelay = (dueTimeString, completionTime = null) => {
    //     if (!dueTimeString) return { display: 'N/A', isOverdue: false, isEarly: false };

    //     let dueTime;
    //     try {
    //         dueTime = new Date(dueTimeString);
    //     } catch (error) {
    //         return { display: 'Invalid Date', isOverdue: false, isEarly: false };
    //     }

    //     if (isNaN(dueTime.getTime())) {
    //         return { display: 'Invalid Date', isOverdue: false, isEarly: false };
    //     }

    //     const currentTime = new Date(); // 03:35 PM IST, August 26, 2025
    //     const completionTimeDate = completionTime ? new Date(completionTime) : null;

    //     let timeDiffMs;
    //     let isOverdue = false;
    //     let isEarly = false;

    //     if (completionTimeDate && !isNaN(completionTimeDate.getTime())) {
    //         // For completed tasks, use completionTime (e.g., updatedAt)
    //         timeDiffMs = completionTimeDate - dueTime;
    //         isEarly = timeDiffMs < 0; // Completed before due time
    //     } else {
    //         // For pending tasks, use current time
    //         timeDiffMs = currentTime - dueTime;
    //         isOverdue = timeDiffMs > 0; // Past due time
    //     }

    //     const absTimeDiffMs = Math.abs(timeDiffMs);
    //     const minutes = Math.floor(absTimeDiffMs / (1000 * 60));
    //     const seconds = Math.floor((absTimeDiffMs % (1000 * 60)) / 1000);

    //     let display = '';
    //     if (minutes > 0) display += `${minutes}m `;
    //     display += `${seconds.toString().padStart(2, '0')}s`;

    //     // For completed tasks, show signed delay
    //     if (completionTimeDate && !isNaN(completionTimeDate.getTime())) {
    //         display = (isEarly ? '+' : '-') + display;
    //     } else {
    //         display = isOverdue ? display + ' overdue' : display + ' remaining';
    //     }

    //     return { display: display.trim(), isOverdue, isEarly };
    // };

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

    const handleExport = () => {
        exportToExcel({
            data: filterRecordData,
            fileName: "task_data.xlsx",
            sheetName: "task_data"
        })
    }

    const columns = [
        // {
        //     name: "Serial No.",
        //     cell: (row, index) => index + 1 + ".", // 1-based serial number
        //     sortable: true,
        //     wrap: true,
        // },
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
            name: "start Time",
            selector: (row) => {
                if (!row.start_time) return "N/A";

                let dueDate;
                if (row.start_time.includes('T')) {
                    dueDate = new Date(row.start_time);
                } else {
                    dueDate = new Date(row.start_time.replace(' ', 'T'));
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
            name: "End Time",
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
    ];
    return (
        <>
            <Header />
            <section className="all-data-table-sec mt-5 mb-3">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-md-3">
                            <div className="d-flex justify-content-between align-items-center">
                                <div className="add-asset-btn">
                                    <button
                                        type="button"
                                        className="add-btn"
                                        onClick={() => navigate("/task/add-task")}
                                        style={{ backgroundColor: "#333", color: "#fff" }}
                                    >
                                        <IoMdAdd className="me-1" />
                                        Add Task
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6"></div>
                        <div className="col-md-3">
                            <input
                                type="text"
                                placeholder="Search by Task ID or Name"
                                value={searchTerm}
                                onChange={handleSearch}
                                className="form-control"
                            />
                        </div>
                    </div>
                </div>
            </section>
            <div className="data-table-sec mt-3 mb-3">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-md-12 d-flex justify-content-end">
                            <ExportReportButton
                                handleExport={handleExport}
                            />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-md-12">
                            {filterRecordData.length !== 0 ? (
                                <MainDataTable
                                    columns={columns}
                                    data={filterRecordData}
                                />
                            ) : (
                                <NotFound />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default AllTasks
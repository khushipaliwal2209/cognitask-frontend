import React from 'react'
import ExportReportButton from '../../components/export-report-btn/ExportReportButton';


function FilterTableDatabyDate({
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    handleReset,
    handleExport,
    dateFilterType,
    setDateFilterType
}) {
    return (
        <>
            <div className='date-filter-sec mt-3 mb-3 bg-white p-3 rounded shadow-sm'>
                <div className='container-fluid'>
                    <div className="row mt-3 mb-3">
                        <div className="d-flex justify-content-between align-items-center flex-sm-row flex-md-row">
                            <div className="date-filter-sec">
                                <div className="d-flex mb-6px gap-3 flex-wrap">
                                    <div className="date-content">
                                        <label>From Date:</label>
                                        <input
                                            type="date"
                                            value={fromDate}
                                            onChange={(e) => setFromDate(e.target.value)}
                                            className="form-control"
                                        />
                                    </div>
                                    <div className="date-content">
                                        <label>To Date:</label>
                                        <input
                                            type="date"
                                            value={toDate}
                                            onChange={(e) => setToDate(e.target.value)}
                                            className="form-control"
                                        />
                                    </div>
                                    <div className="data-filter-btn">
                                        <button with={20} onClick={handleReset}>
                                            Reset Filters
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <ExportReportButton
                                handleExport={handleExport}
                            />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-md-12">
                            <div className="d-flex gap-2 flex-sm-row flex-md-row flex-column">
                                {[
                                    { label: "All", type: "ALL" },
                                    { label: "Today", type: "TODAY" },
                                    { label: "This Week", type: "THIS_WEEK" },
                                    { label: "Last Week", type: "LAST_WEEK" },
                                    { label: "This Month", type: "THIS_MONTH" },
                                    { label: "Last Month", type: "LAST_MONTH" },
                                ].map((filter) => (
                                    <button
                                        key={filter.type}
                                        className={`btn ${dateFilterType === filter.type ? "btn btn-danger btn-sm w-50" : "btn btn-secondary btn-sm w-50"}`}
                                        onClick={() => setDateFilterType(filter.type)}
                                    >
                                        {filter.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="row align-items-center">
                    </div>
                </div>
            </div>

        </>
    )
}

export default FilterTableDatabyDate
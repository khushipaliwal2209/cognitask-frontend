import React from 'react'
import { FaFileExport } from "react-icons/fa";


function ExportReportButton({ handleExport }) {
    return (
        <>
            <div className="header-sec-btn">
                <button
                    type="button"
                    onClick={handleExport}
                    style={{ backgroundColor: "#16a34a", color: "#fff", border: "none", padding: "8px 12px", borderRadius: "4px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
                >
                    <FaFileExport className="icon" /> Export Table
                </button>
            </div>
        </>
    )
}

export default ExportReportButton;
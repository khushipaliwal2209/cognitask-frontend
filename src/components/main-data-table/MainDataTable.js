import React from 'react'
import DataTable from "react-data-table-component";


function MainDataTable({ key, columns, data }) {
    return (
        <>
            <div className="data-table-sec mt-3 mb-5">
                <div className="container-fluid">
                    <div className="data-table">
                        <DataTable
                            key={key}
                            columns={columns}
                            data={data}
                            pagination
                            fixedHeader
                            fixedHeaderScrollHeight="460px"
                            responsive
                            highlightOnHover
                            customStyles={{
                                rows: {
                                    style: {
                                        minHeight: "90px",
                                    },
                                },
                                cells: {
                                    style: {
                                        paddingLeft: "16px",
                                        paddingRight: "16px",
                                        wordBreak: "break-word",
                                        minWidth: "50px",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                        wordWrap: "break-word",
                                    },
                                },
                            }}
                        />
                    </div>
                </div>
            </div>
        </>
    )
}

export default MainDataTable;
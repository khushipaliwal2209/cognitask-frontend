import React from 'react'


function DashboardCard({ card_title, card_stat, className }) {
    return (
        <>
            <div className="col-md-3 col-6">
                <div className="dashboard-stat-card mt-2 mb-2">
                    <div className="dashboard-card-title">
                        <h4>{card_title}</h4>
                    </div>
                    <div className={`dashboard-card-stat ${className}`}>
                        <p>{card_stat}</p>
                    </div>
                </div>
            </div>
        </>
    )
}

export default DashboardCard;
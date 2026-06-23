import React from 'react'

function NotFound({ message }) {
    return (
        <>
            <section className="not-found-sec">
                <div className="container">
                    <div className="row">
                        <div className="col-md-5 mx-auto">
                            <div className="no-data-content text-center text-secondary">
                                <h2>{message}</h2>
                            </div>
                            <div className="not-found-img">
                                <img src="/assets/media/no_data_2_amico.svg" alt="Not Found" />

                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default NotFound

import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { getStatsThunk } from "../features/adminSlice.jsx"

import AdminNav from "./AdminNav"
import AdminStats from "./AdminStats"

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts"

const COLORS = ["#6552e5", "#e8b44f", "#b3412f"]

export default function AdminDashboard() {

    const dispatch = useDispatch()
    const stats = useSelector((state) => state.admin.stats)

    useEffect(() => {
        dispatch(getStatsThunk())
    }, [dispatch])

    const activityData = [
        { name: "Users", total: stats.totalUsers },
        { name: "Quests", total: stats.quests },
        { name: "Completed", total: stats.completed },
        { name: "Pending", total: stats.pending }
    ]

    const submissionData = [
        { name: "Approved", value: stats.approved },
        { name: "Pending", value: stats.pending },
        { name: "Rejected", value: stats.rejected }
    ].filter((item) => Number(item.value) > 0)

    return (
        <>
            <AdminNav />

            <main className="dq-admin-page">

                <h1 className="dq-page-title dq-title-xl">
                    Admin dashboard
                </h1>

                <p className="dq-muted mb-4">
                    An overview of your DareQuest community and activity.
                </p>

                {/* Statistics Cards */}
                <AdminStats />

                {/* Community Overview Chart */}
                <div className="dq-card dq-chart-card mt-4">

                    <h3>Community Overview</h3>

                    <p className="dq-muted">
                        Statistics of DareQuest activity.
                    </p>

                    <div className="dq-chart">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={activityData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />

                                <Bar
                                    dataKey="total"
                                    fill="#6552e5"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                </div>

                {/* Submission Status Chart */}
                <div className="dq-card dq-chart-card mt-4">

                    <h3>Submission Status</h3>

                    <p className="dq-muted">
                        Overview of submission results.
                    </p>

                    <div className="dq-chart">

                        {submissionData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={submissionData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={105}
                                        label
                                    >
                                        {submissionData.map((entry) => (
                                            <Cell
                                                key={entry.name}
                                                fill={COLORS[
                                                    ["Approved", "Pending", "Rejected"]
                                                        .indexOf(entry.name)
                                                ]}
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="dq-muted">
                                No submission data available.
                            </p>
                        )}

                    </div>

                </div>

                {/* Admin Management Links */}
                <div className="dq-card dq-admin-links mt-3">

                    <div className="dq-admin-link-row">
                        <div>
                            <strong>Manage quests</strong>
                            <small>
                                Create and update challenges around Muscat.
                            </small>
                        </div>

                        <Link to="/admin/quests" className="dq-btn dq-btn-soft dq-btn-sm">
                            Open quests
                        </Link>
                    </div>

                    <div className="dq-admin-link-row">
                        <div>
                            <strong>Review submissions</strong>
                            <small>
                                Check player proof and verify completed quests.
                            </small>
                        </div>

                        <Link to="/admin/submissions" className="dq-btn dq-btn-soft dq-btn-sm">
                            Open submissions
                        </Link>
                    </div>

                    <div className="dq-admin-link-row">
                        <div>
                            <strong>Manage users</strong>
                            <small>
                                View registered players and account statuses.
                            </small>
                        </div>

                        <Link to="/admin/users" className="dq-btn dq-btn-soft dq-btn-sm">
                            Open users
                        </Link>
                    </div>

                </div>

            </main>
        </>
    )
}

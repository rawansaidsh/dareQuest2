import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { Spinner } from "reactstrap"
import "chart.js/auto"
import { Bar, Doughnut, Line } from "react-chartjs-2"
import { getStatsThunk } from "../features/adminSlice.jsx"

// DareQuest colours (same as dareQuestStyles.css)
const purple = "#6552e5"
const green = "#2f7a4f"
const orange = "#c27c1a"
const lightPurple = "#c9c2f7"
const textColor = "#676474"
const lineColor = "#e5e4ea"

const font = { family: "'DM Sans', system-ui, sans-serif", size: 12 }

const legend = {
    position: "bottom",
    labels: { color: textColor, font: font, usePointStyle: true, boxHeight: 7, padding: 14 }
}

// Axis that shows counts (whole numbers only)
const countAxis = (title) => ({
    beginAtZero: true,
    ticks: { precision: 0, color: textColor, font: font },
    grid: { color: lineColor },
    border: { display: false },
    title: { display: true, text: title, color: textColor, font: font }
})

// Axis that shows names or dates
const nameAxis = (title) => ({
    ticks: { color: textColor, font: font, maxRotation: 0, autoSkipPadding: 16 },
    grid: { display: false },
    border: { color: lineColor },
    title: { display: true, text: title, color: textColor, font: font }
})

// "2026-12-22" -> "22 Dec"
const showDay = (day) => {
    return new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
}

// Long quest names are cut on the axis. The tooltip shows the full name
const shortName = (name) => {
    return name.length > 18 ? name.slice(0, 17) + "…" : name
}

// White card with a title, and a message when there is no data
function ChartCard({ title, text, isEmpty, emptyText, children }) {
    return (
        <section className="dq-card dq-chart-card">
            <h3>{title}</h3>
            <p>{text}</p>
            {isEmpty ? <div className="dq-chart-message">{emptyText}</div> : <div className="dq-chart-box">{children}</div>}
        </section>
    )
}

// The 4 charts under the number cards on the admin dashboard
export default function AdminCharts() {
    const dispatch = useDispatch()
    const charts = useSelector((state) => state.admin.charts)
    const chartsLoading = useSelector((state) => state.admin.chartsLoading)
    const chartsError = useSelector((state) => state.admin.chartsError)

    if (chartsError) {
        return (
            <div className="dq-card dq-chart-card mt-3">
                <div className="dq-chart-message" role="alert">
                    <span>The charts could not be loaded. {chartsError}</span>
                    <button className="dq-btn dq-btn-soft dq-btn-sm" onClick={() => dispatch(getStatsThunk())} disabled={chartsLoading}>Try again</button>
                </div>
            </div>
        )
    }

    if (!charts) {
        return (
            <div className="dq-card dq-chart-card mt-3">
                <div className="dq-chart-message" role="status">
                    <Spinner size="sm" />
                    <span>Loading charts...</span>
                </div>
            </div>
        )
    }

    const { usersByDay, questsByCategory, pendingByQuest, attempts } = charts
    const totalQuests = questsByCategory.reduce((sum, item) => sum + item.count, 0)
    const totalAttempts = attempts.completed + attempts.incomplete

    const usersData = {
        labels: usersByDay.map((item) => showDay(item.day)),
        datasets: [
            {
                label: "Total users",
                data: usersByDay.map((item) => item.totalUsers),
                borderColor: purple,
                backgroundColor: purple,
                borderWidth: 2,
                pointRadius: usersByDay.length > 14 ? 0 : 4,
                pointHoverRadius: 6,
                clip: 8
            },
            {
                label: "New registrations",
                data: usersByDay.map((item) => item.newUsers),
                borderColor: green,
                backgroundColor: green,
                borderWidth: 2,
                pointRadius: usersByDay.length > 14 ? 0 : 4,
                pointHoverRadius: 6,
                clip: 8
            }
        ]
    }

    const questsData = {
        labels: questsByCategory.map((item) => item.category),
        datasets: [
            {
                label: "Active quests",
                data: questsByCategory.map((item) => item.count),
                backgroundColor: purple,
                borderRadius: 4,
                maxBarThickness: 44
            }
        ]
    }

    const pendingData = {
        labels: pendingByQuest.map((item) => item.title),
        datasets: [
            {
                label: "Pending submissions",
                data: pendingByQuest.map((item) => item.count),
                backgroundColor: orange,
                borderRadius: 4,
                maxBarThickness: 28
            }
        ]
    }

    const attemptsData = {
        labels: [`Completed (${attempts.completed})`, `Incomplete (${attempts.incomplete})`],
        datasets: [
            {
                data: [attempts.completed, attempts.incomplete],
                backgroundColor: [purple, lightPurple],
                borderColor: "#ffffff",
                borderWidth: 2
            }
        ]
    }

    const pendingNames = nameAxis("Quest")
    pendingNames.ticks = { ...pendingNames.ticks, callback: (value, index) => shortName(pendingByQuest[index].title) }

    return (
        <div className="dq-chart-grid">
            <ChartCard
                title="User registrations over time"
                text="New players each day and the running total."
                isEmpty={usersByDay.length == 0}
                emptyText="No players have registered yet."
            >
                <Line
                    data={usersData}
                    role="img"
                    aria-label={`Line chart of user registrations. Total users now: ${usersByDay.at(-1)?.totalUsers}`}
                    options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { mode: "index", intersect: false },
                        plugins: { legend: legend },
                        scales: { x: nameAxis("Date"), y: countAxis("Users") }
                    }}
                />
            </ChartCard>

            <ChartCard
                title="Quests by category"
                text="Active quests in each category."
                isEmpty={totalQuests == 0}
                emptyText="There are no active quests yet."
            >
                <Bar
                    data={questsData}
                    role="img"
                    aria-label={"Bar chart of active quests. " + questsByCategory.map((item) => `${item.category}: ${item.count}`).join(", ")}
                    options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: legend },
                        scales: { x: nameAxis("Category"), y: countAxis("Quests") }
                    }}
                />
            </ChartCard>

            <ChartCard
                title="Pending submissions by quest"
                text="Proofs that are waiting for your review."
                isEmpty={pendingByQuest.length == 0}
                emptyText="No submissions are waiting for review."
            >
                <Bar
                    data={pendingData}
                    role="img"
                    aria-label={"Bar chart of pending submissions. " + pendingByQuest.map((item) => `${item.title}: ${item.count}`).join(", ")}
                    options={{
                        indexAxis: "y",
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: legend },
                        scales: { x: countAxis("Submissions"), y: pendingNames }
                    }}
                />
            </ChartCard>

            <ChartCard
                title="Completed quests"
                text="Joined quests that are completed or still incomplete."
                isEmpty={totalAttempts == 0}
                emptyText="No player has joined a quest yet."
            >
                <Doughnut
                    data={attemptsData}
                    role="img"
                    aria-label={`Doughnut chart. Completed: ${attempts.completed}, incomplete: ${attempts.incomplete}`}
                    options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: "65%",
                        plugins: {
                            legend: legend,
                            tooltip: {
                                callbacks: {
                                    label: (item) => ` ${item.parsed} of ${totalAttempts} (${Math.round(item.parsed / totalAttempts * 100)}%)`
                                }
                            }
                        }
                    }}
                />
            </ChartCard>
        </div>
    )
}

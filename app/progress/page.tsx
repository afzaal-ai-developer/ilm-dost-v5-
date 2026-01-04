import { Sidebar } from "@/components/sidebar"
import { ProgressDashboard } from "@/components/progress-dashboard"

export default function ProgressPage() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <ProgressDashboard />
      </main>
    </div>
  )
}

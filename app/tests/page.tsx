import { Sidebar } from "@/components/sidebar"
import { TestsContent } from "@/components/tests-content"

export default function TestsPage() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <TestsContent />
      </main>
    </div>
  )
}

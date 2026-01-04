import { AppHeader } from "@/components/app-header"

export default function AdminSettingsPage() {
  return (
    <div className="p-4 sm:p-6 space-y-6">
      <AppHeader title="Admin Settings" subtitle="Configure administrator preferences." />
      <div className="text-center py-12 space-y-4 border-2 border-dashed rounded-lg text-muted-foreground">
        <h3 className="text-xl font-semibold">Page Under Construction</h3>
        <p>This feature is currently being built. Please check back later!</p>
      </div>
    </div>
  )
}

import { AppHeader } from "@/components/app-header"

export default function AdminUsersPage() {
  return (
    <div className="p-4 sm:p-6 space-y-6">
      <AppHeader title="User Management" subtitle="Manage registered users." />
      <div className="text-center py-12 space-y-4 border-2 border-dashed rounded-lg text-muted-foreground">
        <h3 className="text-xl font-semibold">Page Under Construction</h3>
        <p>This feature is currently being built. Please check back later!</p>
      </div>
    </div>
  )
}

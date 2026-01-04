import { Sidebar } from "@/components/sidebar"
import { DashboardContent } from "@/components/dashboard-content"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import StudySession from "@/models/StudySession"
import Course from "@/models/Course" // Import Course model
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  const subjects = await Subject.find({ userId: user.id }).lean()

  let overallProgress = 0
  if (subjects.length > 0) {
    const totalProgressSum = subjects.reduce((sum, sub) => sum + sub.progress, 0)
    overallProgress = Math.round(totalProgressSum / subjects.length)
  }

  let totalChaptersDone = 0
  let totalChaptersAllSubjects = 0

  for (const sub of subjects) {
    totalChaptersDone += sub.completedChapters || 0
    
    // Fetch the associated course to get its current totalChapters
    const associatedCourse = await Course.findOne({ title: sub.name }).lean()
    if (associatedCourse) {
      totalChaptersAllSubjects += associatedCourse.totalChapters || 0
    }
  }

  // Calculate study hours this week
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const studySessionsThisWeek = await StudySession.find({
    userId: user.id,
    startTime: { $gte: sevenDaysAgo },
  }).lean()

  const studyMinutesThisWeek = studySessionsThisWeek.reduce((sum, session) => sum + session.durationMinutes, 0)
  const studyHoursThisWeek = Math.round(studyMinutesThisWeek / 60)

  const userName = user.user_metadata?.full_name?.split(" ")[0] || "Student"

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <DashboardContent 
          userName={userName}
          overallProgress={overallProgress}
          totalChaptersDone={totalChaptersDone}
          totalChaptersAllSubjects={totalChaptersAllSubjects}
          studyHoursThisWeek={studyHoursThisWeek}
        />
      </main>
    </div>
  )
}

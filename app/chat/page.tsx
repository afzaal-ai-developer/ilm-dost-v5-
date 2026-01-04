import { Sidebar } from "@/components/sidebar"
import { ChatInterface } from "@/components/chat-interface"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"

export default async function ChatPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // Fetch enrolled subjects with all fields needed
  const subjects = await Subject.find({ userId: user.id }).lean()
  const subjectNames = subjects.map(s => s.name)

  // Fetch related courses and chapters to determine next topics
  const courses = await Course.find({ title: { $in: subjectNames } }).lean()
  const courseIds = courses.map(c => c._id)
  const allChapters = await Chapter.find({ courseId: { $in: courseIds } }).sort({ order: 1 }).lean()

  const subjectTopics: Record<string, { title: string, content: string }> = {}

  for (const subject of subjects) {
    const course = courses.find(c => c.title === subject.name)
    if (!course) continue

    const courseChapters = allChapters.filter(ch => ch.courseId.toString() === course._id.toString())
    
    // Flatten topics
    const allTopics = courseChapters.flatMap(ch => ch.topics.map(t => ({
      _id: t._id ? t._id.toString() : t.title,
      title: t.title,
      content: t.content
    })))

    const completedSet = new Set(subject.completedTopics || [])
    
    // Find first uncompleted
    const nextTopic = allTopics.find(t => !completedSet.has(t._id))
    
    if (nextTopic) {
      subjectTopics[subject.name] = {
        title: nextTopic.title,
        content: nextTopic.content || ""
      }
    }
  }

  const userName = user.user_metadata?.full_name?.split(" ")[0] || "Student"

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <ChatInterface 
          userName={userName} 
          enrolledSubjects={subjectNames} 
          subjectTopics={subjectTopics}
        />
      </main>
    </div>
  )
}

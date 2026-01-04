"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"
import { createClient } from "@/lib/supabase/server"

export async function completeTopic(subjectId: string, chapterId: string, topicId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // 1. Find the student's subject enrollment
  const subject = await Subject.findById(subjectId)
  if (!subject || subject.userId !== user.id) {
    throw new Error("Subject not found or unauthorized")
  }

  // Get the associated course to find all its chapters and topics
  const course = await Course.findOne({ title: subject.name })
  if (!course) {
    throw new Error("Associated course content not found.")
  }

  // 2. Check if topic is already completed
  if (subject.completedTopics.includes(topicId)) {
    // Optionally, handle uncompletion here later, or just return
    return
  }


  // 3. Add topic to completed list
  subject.completedTopics.push(topicId)

  // 4. Recalculate progress
  const allCourseChapters = await Chapter.find({ courseId: course._id }).lean()
  
  let totalCourseTopics = 0
  let completedChaptersCount = 0

  allCourseChapters.forEach(ch => {
    totalCourseTopics += ch.topics.length
    const chapterTopicsIds = ch.topics.map(t => t._id!.toString())
    
    // Check if all topics in this chapter are completed by the student
    const allChapterTopicsCompleted = chapterTopicsIds.every(topicId => subject.completedTopics.includes(topicId))
    if (allChapterTopicsCompleted && chapterTopicsIds.length > 0) { // Ensure chapter has topics
      completedChaptersCount++
    }
  })

  // Update subject's progress
  subject.completedChapters = completedChaptersCount
  subject.progress = Math.round((subject.completedTopics.length / totalCourseTopics) * 100) || 0

  await subject.save()

  revalidatePath(`/subjects/${subjectId}`)
  revalidatePath(`/subjects`) // To update the main subjects list
}

// Add other subject-related actions here later if needed (e.g., set chapter progress)
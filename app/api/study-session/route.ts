import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import connectDB from "@/lib/mongodb"
import StudySession from "@/models/StudySession"

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()

  console.log("Study Session API: User Check:", { user: user?.id, userError });

  if (userError || !user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
  }

  await connectDB()
  console.log("Study Session API: MongoDB Connected.");

  const { action, sessionId, durationIncrement } = await req.json()
  console.log("Study Session API: Request Body Parsed:", { action, sessionId, durationIncrement });
  console.log("Study Session API: Received Payload:", { action, sessionId, durationIncrement });

  try {
    switch (action) {
      case "start": {
        // Find if there's an existing ongoing session for this user (e.g., if tab was refreshed)
        let session = await StudySession.findOne({ userId: user.id, isOngoing: true })
        if (session) {
          // If already ongoing, treat as a ping or just return existing session
          // For simplicity, let's update its timestamp and duration
          session.durationMinutes += 1; // Add one minute for the "start" ping
          session.endTime = new Date();
          await session.save();
          return NextResponse.json({ success: true, sessionId: session._id, message: "Resumed ongoing session" });
        } else {
          // Create a new session
          session = await StudySession.create({
            userId: user.id,
            startTime: new Date(),
            durationMinutes: 1, // Start with 1 minute
            isOngoing: true,
          })
          return NextResponse.json({ success: true, sessionId: session._id, message: "Session started" })
        }
      }

      case "ping": {
        if (!sessionId) {
          return NextResponse.json({ success: false, message: "Session ID required for ping" }, { status: 400 })
        }
        const session = await StudySession.findById(sessionId)
        if (!session || session.userId !== user.id || !session.isOngoing) {
          return NextResponse.json({ success: false, message: "Invalid or inactive session" }, { status: 404 })
        }
        session.durationMinutes += (durationIncrement || 1) // Increment by 1 minute by default
        session.endTime = new Date() // Update last active time
        await session.save()
        return NextResponse.json({ success: true, sessionId: session._id, message: "Session pinged" })
      }

      case "end": {
        if (!sessionId) {
          return NextResponse.json({ success: false, message: "Session ID required to end session" }, { status: 400 })
        }
        const session = await StudySession.findById(sessionId)
        if (!session || session.userId !== user.id || !session.isOngoing) {
          return NextResponse.json({ success: false, message: "Invalid or inactive session" }, { status: 404 })
        }
        session.isOngoing = false
        session.endTime = new Date()
        await session.save()
        return NextResponse.json({ success: true, sessionId: session._id, message: "Session ended" })
      }

      default:
        return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 })
    }
  } catch (error: any) {
    console.error("Study session API error caught:", error)
    return NextResponse.json({ success: false, message: error.message || "Internal server error" }, { status: 500 })
  }
}

"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Clock, BookOpen, FileText, Video, ChevronLeft, ChevronRight, Plus, Bell } from "lucide-react"
import { AppHeader } from "@/components/app-header"

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const currentDate = new Date()

const scheduleData = [
  {
    id: 1,
    title: "Physics - Wave Motion",
    type: "class",
    time: "09:00 AM - 10:00 AM",
    date: "Today",
    subject: "Physics",
    instructor: "Sir Imran",
  },
  {
    id: 2,
    title: "Chemistry Quiz",
    type: "test",
    time: "11:00 AM - 11:30 AM",
    date: "Today",
    subject: "Chemistry",
    chapters: "Ch 5-6",
  },
  {
    id: 3,
    title: "Math Problem Solving",
    type: "study",
    time: "02:00 PM - 04:00 PM",
    date: "Today",
    subject: "Mathematics",
    topic: "Integration",
  },
  {
    id: 4,
    title: "Biology - Cell Division",
    type: "class",
    time: "09:00 AM - 10:00 AM",
    date: "Tomorrow",
    subject: "Biology",
    instructor: "Ma'am Sadia",
  },
  {
    id: 5,
    title: "English Essay Writing",
    type: "study",
    time: "11:00 AM - 12:30 PM",
    date: "Tomorrow",
    subject: "English",
    topic: "Argumentative Essays",
  },
  {
    id: 6,
    title: "Physics Mock Test",
    type: "test",
    time: "10:00 AM - 12:00 PM",
    date: "Dec 12",
    subject: "Physics",
    chapters: "Full Syllabus",
  },
]

const upcomingExams = [
  { subject: "Physics", date: "Dec 15", type: "Board Prep" },
  { subject: "Chemistry", date: "Dec 18", type: "Chapter Test" },
  { subject: "Mathematics", date: "Dec 20", type: "Board Prep" },
  { subject: "Biology", date: "Dec 22", type: "Chapter Test" },
]

export default function SchedulePage() {
  const [selectedDate, setSelectedDate] = useState(currentDate.getDate())

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "class":
        return <Video className="h-4 w-4" />
      case "test":
        return <FileText className="h-4 w-4" />
      case "study":
        return <BookOpen className="h-4 w-4" />
      default:
        return <Calendar className="h-4 w-4" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "class":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20"
      case "test":
        return "bg-red-500/10 text-red-600 border-red-500/20"
      case "study":
        return "bg-green-500/10 text-green-600 border-green-500/20"
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-500/20"
    }
  }

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    return { firstDay, daysInMonth }
  }

  const { firstDay, daysInMonth } = getDaysInMonth()

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <AppHeader title="Schedule" subtitle="Manage your study timetable" showSearch={false} />
            <Button className="gap-2 w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              Add Event
            </Button>
          </div>

          <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
            {/* Calendar */}
            <Card className="lg:col-span-1">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm sm:text-base">
                    {currentDate.toLocaleString("default", { month: "long", year: "numeric" })}
                  </CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                      <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                      <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] sm:text-xs">
                  {weekDays.map((day) => (
                    <div key={day} className="py-1.5 sm:py-2 font-medium text-muted-foreground">
                      {day}
                    </div>
                  ))}
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} className="py-1.5 sm:py-2" />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1
                    const isToday = day === currentDate.getDate()
                    const isSelected = day === selectedDate
                    const hasEvent = [9, 12, 15, 18, 20, 22].includes(day)
                    return (
                      <button
                        key={day}
                        onClick={() => setSelectedDate(day)}
                        className={`relative py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm transition-colors ${
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : isToday
                              ? "bg-primary/10 text-primary font-semibold"
                              : "hover:bg-accent"
                        }`}
                      >
                        {day}
                        {hasEvent && !isSelected && (
                          <span className="absolute bottom-0.5 sm:bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Schedule List */}
            <Card className="lg:col-span-2">
              <CardHeader className="p-3 sm:p-6">
                <Tabs defaultValue="today" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="today" className="text-xs sm:text-sm">
                      Today
                    </TabsTrigger>
                    <TabsTrigger value="tomorrow" className="text-xs sm:text-sm">
                      Tomorrow
                    </TabsTrigger>
                    <TabsTrigger value="week" className="text-xs sm:text-sm">
                      Week
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="today" className="mt-3 sm:mt-4 space-y-2 sm:space-y-3">
                    {scheduleData
                      .filter((item) => item.date === "Today")
                      .map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-2 sm:gap-4 rounded-lg border border-border p-2.5 sm:p-4 transition-colors hover:bg-accent/50"
                        >
                          <div className={`rounded-lg p-1.5 sm:p-2 ${getTypeColor(item.type)} shrink-0`}>
                            {getTypeIcon(item.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-medium text-foreground text-xs sm:text-sm">{item.title}</h4>
                                <p className="text-[10px] sm:text-sm text-muted-foreground">{item.subject}</p>
                              </div>
                              <Badge variant="outline" className="shrink-0 capitalize text-[10px] sm:text-xs">
                                {item.type}
                              </Badge>
                            </div>
                            <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-sm text-muted-foreground">
                              <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                              {item.time}
                            </div>
                          </div>
                        </div>
                      ))}
                  </TabsContent>

                  <TabsContent value="tomorrow" className="mt-3 sm:mt-4 space-y-2 sm:space-y-3">
                    {scheduleData
                      .filter((item) => item.date === "Tomorrow")
                      .map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-2 sm:gap-4 rounded-lg border border-border p-2.5 sm:p-4 transition-colors hover:bg-accent/50"
                        >
                          <div className={`rounded-lg p-1.5 sm:p-2 ${getTypeColor(item.type)} shrink-0`}>
                            {getTypeIcon(item.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-medium text-foreground text-xs sm:text-sm">{item.title}</h4>
                                <p className="text-[10px] sm:text-sm text-muted-foreground">{item.subject}</p>
                              </div>
                              <Badge variant="outline" className="shrink-0 capitalize text-[10px] sm:text-xs">
                                {item.type}
                              </Badge>
                            </div>
                            <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-sm text-muted-foreground">
                              <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                              {item.time}
                            </div>
                          </div>
                        </div>
                      ))}
                  </TabsContent>

                  <TabsContent value="week" className="mt-3 sm:mt-4 space-y-2 sm:space-y-3">
                    {scheduleData.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-2 sm:gap-4 rounded-lg border border-border p-2.5 sm:p-4 transition-colors hover:bg-accent/50"
                      >
                        <div className={`rounded-lg p-1.5 sm:p-2 ${getTypeColor(item.type)} shrink-0`}>
                          {getTypeIcon(item.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="font-medium text-foreground text-xs sm:text-sm">{item.title}</h4>
                              <p className="text-[10px] sm:text-sm text-muted-foreground">{item.subject}</p>
                            </div>
                            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                              <span className="text-[10px] sm:text-xs text-muted-foreground">{item.date}</span>
                              <Badge
                                variant="outline"
                                className="capitalize text-[10px] sm:text-xs hidden sm:inline-flex"
                              >
                                {item.type}
                              </Badge>
                            </div>
                          </div>
                          <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-sm text-muted-foreground">
                            <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            {item.time}
                          </div>
                        </div>
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </CardHeader>
            </Card>
          </div>

          {/* Upcoming Exams */}
          <Card className="mt-4 sm:mt-6">
            <CardHeader className="pb-2 sm:pb-4">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                <CardTitle className="text-sm sm:text-base">Upcoming Exams</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
                {upcomingExams.map((exam, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 sm:gap-4 rounded-lg border border-border p-2.5 sm:p-4"
                  >
                    <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                      <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-medium text-foreground text-xs sm:text-sm">{exam.subject}</h4>
                      <p className="text-[10px] sm:text-sm text-muted-foreground">{exam.date}</p>
                      <Badge variant="secondary" className="mt-1 text-[10px] sm:text-xs">
                        {exam.type}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
